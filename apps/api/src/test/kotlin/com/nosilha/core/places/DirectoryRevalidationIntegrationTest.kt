package com.nosilha.core.places

import com.nosilha.core.shared.service.FrontendRevalidationService
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import org.mockito.Mockito.never
import org.mockito.Mockito.reset
import org.mockito.Mockito.times
import org.mockito.Mockito.verify
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.http.MediaType
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication
import org.springframework.test.context.ActiveProfiles
import org.springframework.test.context.bean.override.mockito.MockitoBean
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import java.util.UUID

/**
 * Admin writes to directory entries and settlements revalidate the frontend (#244).
 *
 * Both tables hold shared seed rows, so this class deletes only the rows it created.
 */
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
@DisplayName("Directory and settlement edits revalidate the frontend")
class DirectoryRevalidationIntegrationTest {
    @Autowired
    private lateinit var mockMvc: MockMvc

    @Autowired
    private lateinit var jdbcTemplate: JdbcTemplate

    @MockitoBean
    private lateinit var revalidationService: FrontendRevalidationService

    private val adminId = UUID.fromString("00000000-0000-0000-0000-000000000244")

    @BeforeEach
    fun setup() {
        jdbcTemplate.update(
            "INSERT INTO users (id, email) VALUES (?, 'directory-revalidation@test.com') ON CONFLICT DO NOTHING",
            adminId,
        )
        reset(revalidationService)
    }

    @AfterEach
    fun removeCreatedRows() {
        jdbcTemplate.update("DELETE FROM directory_entries WHERE slug LIKE 'revalidation-probe%'")
        jdbcTemplate.update("DELETE FROM towns WHERE slug LIKE 'revalidation-probe%'")
        jdbcTemplate.update("DELETE FROM users WHERE id = ?", adminId)
    }

    private fun send(
        request: MockHttpServletRequestBuilder,
        body: String? = null,
    ) = mockMvc.perform(
        request
            .with(
                authentication(
                    UsernamePasswordAuthenticationToken(adminId.toString(), null, listOf(SimpleGrantedAuthority("ROLE_ADMIN"))),
                ),
            ).apply { if (body != null) contentType(MediaType.APPLICATION_JSON).content(body) },
    )

    private fun entry(entryStatus: String): UUID {
        require(entryStatus in setOf("PUBLISHED", "PENDING", "ARCHIVED"))
        val id = UUID.randomUUID()
        jdbcTemplate.update(
            """
            INSERT INTO directory_entries (id, slug, name, description, category, town, latitude, longitude, status)
            VALUES (?, ?, 'Revalidation Probe', 'Probe row.', 'Heritage', 'Nova Sintra', 14.87, -24.69, '$entryStatus')
            """.trimIndent(),
            id,
            "revalidation-probe-$id",
        )
        return id
    }

    private fun entryJson(name: String) =
        """{"name": "$name", "description": "Probe", "category": "Heritage", "town": "Nova Sintra",
            "latitude": 14.87, "longitude": -24.69, "imageUrl": null}"""

    private fun town(): UUID {
        val id = UUID.randomUUID()
        jdbcTemplate.update(
            "INSERT INTO towns (id, slug, name, description, latitude, longitude) VALUES (?, ?, ?, 'Probe row.', 14.87, -24.69)",
            id,
            "revalidation-probe-$id",
            "Revalidation Probe $id",
        )
        return id
    }

    private val townJson = """{"name": "Revalidation Probe Town", "description": "Probe", "latitude": 14.87, "longitude": -24.69}"""

    @Test
    fun `creating an entry revalidates the directory`() {
        send(post("/api/v1/directory/entries"), entryJson("Revalidation Probe New")).andExpect(status().isCreated)

        verify(revalidationService, times(1)).revalidateDirectoryEntries()
    }

    @Test
    fun `editing a published entry revalidates the directory`() {
        send(put("/api/v1/directory/entries/${entry("PUBLISHED")}"), entryJson("Revalidation Probe Edited")).andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateDirectoryEntries()
    }

    @Test
    fun `editing an unpublished entry does not revalidate`() {
        send(put("/api/v1/directory/entries/${entry("PENDING")}"), entryJson("Revalidation Probe Edited")).andExpect(status().isOk)

        verify(revalidationService, never()).revalidateDirectoryEntries()
    }

    @Test
    fun `deleting an entry revalidates the directory`() {
        send(delete("/api/v1/directory/entries/${entry("PUBLISHED")}")).andExpect(status().is2xxSuccessful)

        verify(revalidationService, times(1)).revalidateDirectoryEntries()
    }

    @Test
    fun `publishing an entry revalidates the directory`() {
        send(put("/api/v1/admin/directory/entries/${entry("PENDING")}/status"), """{"status": "PUBLISHED"}""").andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateDirectoryEntries()
    }

    @Test
    fun `unpublishing an entry revalidates the directory`() {
        send(put("/api/v1/admin/directory/entries/${entry("PUBLISHED")}/status"), """{"status": "ARCHIVED"}""").andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateDirectoryEntries()
    }

    @Test
    fun `moving between unpublished statuses does not revalidate`() {
        send(put("/api/v1/admin/directory/entries/${entry("PENDING")}/status"), """{"status": "ARCHIVED"}""").andExpect(status().isOk)

        verify(revalidationService, never()).revalidateDirectoryEntries()
    }

    @Test
    fun `creating a settlement revalidates towns`() {
        send(post("/api/v1/towns"), townJson).andExpect(status().isCreated)

        verify(revalidationService, times(1)).revalidateTowns()
    }

    @Test
    fun `editing a settlement revalidates towns`() {
        send(put("/api/v1/towns/${town()}"), townJson).andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateTowns()
    }

    @Test
    fun `deleting a settlement revalidates towns`() {
        send(delete("/api/v1/towns/${town()}")).andExpect(status().isNoContent)

        verify(revalidationService, times(1)).revalidateTowns()
    }
}
