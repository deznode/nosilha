package com.nosilha.core.shared

import com.nosilha.core.shared.service.FrontendRevalidationService
import com.sun.net.httpserver.HttpServer
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import org.springframework.transaction.TransactionDefinition
import org.springframework.transaction.support.AbstractPlatformTransactionManager
import org.springframework.transaction.support.DefaultTransactionStatus
import org.springframework.transaction.support.TransactionTemplate
import java.net.InetAddress
import java.net.InetSocketAddress
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit

/**
 * What the frontend is told, and when (#244).
 *
 * A local HTTP server stands in for the frontend's /api/revalidate endpoint.
 */
@DisplayName("FrontendRevalidationService")
class FrontendRevalidationServiceTest {
    private val received = LinkedBlockingQueue<String>()
    private lateinit var frontend: HttpServer
    private lateinit var service: FrontendRevalidationService

    private val transactions =
        TransactionTemplate(
            object : AbstractPlatformTransactionManager() {
                override fun doGetTransaction(): Any = Any()

                override fun doBegin(
                    transaction: Any,
                    definition: TransactionDefinition,
                ) = Unit

                override fun doCommit(status: DefaultTransactionStatus) = Unit

                override fun doRollback(status: DefaultTransactionStatus) = Unit
            },
        )

    @BeforeEach
    fun startFrontend() {
        frontend = HttpServer.create(InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0)
        frontend.createContext("/api/revalidate") { exchange ->
            received += exchange.requestBody.readAllBytes().decodeToString()
            exchange.sendResponseHeaders(200, -1)
            exchange.close()
        }
        frontend.start()
        service = FrontendRevalidationService("http://${frontend.address.hostString}:${frontend.address.port}", "secret")
    }

    @AfterEach
    fun stopFrontend() = frontend.stop(0)

    private fun receivedTags(count: Int): Set<String> =
        List(count) { received.poll(5, TimeUnit.SECONDS) }
            .map { body -> body?.let { Regex(""""tag":\s*"([^"]+)"""").find(it)?.groupValues?.get(1) } ?: "nothing received" }
            .toSet()

    private fun assertNothingReceived() = assertThat(received.poll(QUIET_MS, TimeUnit.MILLISECONDS)).isNull()

    // Settlement status is counted from entries and photographs, so both kinds of write change it.

    @Test
    fun `a directory change refreshes entries and settlements`() {
        service.revalidateDirectoryEntries()

        assertThat(receivedTags(2)).containsExactlyInAnyOrder("directory", "towns")
    }

    @Test
    fun `a gallery change refreshes media and settlements`() {
        service.revalidateGallery()

        assertThat(receivedTags(2)).containsExactlyInAnyOrder("gallery", "towns")
    }

    @Test
    fun `a settlement change refreshes settlements`() {
        service.revalidateTowns()

        assertThat(receivedTags(1)).containsExactly("towns")
    }

    @Test
    fun `inside a transaction the frontend is told only after commit`() {
        transactions.executeWithoutResult {
            service.revalidateDirectoryEntries()
            assertNothingReceived()
        }

        assertThat(receivedTags(2)).containsExactlyInAnyOrder("directory", "towns")
    }

    @Test
    fun `a rolled-back transaction tells the frontend nothing`() {
        transactions.executeWithoutResult {
            service.revalidateDirectoryEntries()
            it.setRollbackOnly()
        }

        assertNothingReceived()
    }

    private companion object {
        const val QUIET_MS = 300L
    }
}
