package com.nosilha.core.gallery

import com.nosilha.core.gallery.domain.ExternalMedia
import com.nosilha.core.gallery.domain.GalleryMediaStatus
import com.nosilha.core.gallery.domain.MediaRole
import com.nosilha.core.gallery.domain.R2AdminService
import com.nosilha.core.gallery.domain.R2ObjectMetadata
import com.nosilha.core.gallery.domain.R2StorageService
import com.nosilha.core.gallery.domain.UserUploadedMedia
import com.nosilha.core.gallery.repository.GalleryMediaRepository
import com.nosilha.core.shared.events.AiResultsApprovedEvent
import com.nosilha.core.shared.events.EntryImageSubmittedEvent
import com.nosilha.core.shared.service.FrontendRevalidationService
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import org.mockito.ArgumentMatchers.anyString
import org.mockito.Mockito.never
import org.mockito.Mockito.reset
import org.mockito.Mockito.timeout
import org.mockito.Mockito.times
import org.mockito.Mockito.verify
import org.mockito.Mockito.`when`
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.context.ApplicationEventPublisher
import org.springframework.http.MediaType
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication
import org.springframework.test.context.ActiveProfiles
import org.springframework.test.context.bean.override.mockito.MockitoBean
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import org.springframework.transaction.support.TransactionTemplate
import java.awt.image.BufferedImage
import java.io.ByteArrayOutputStream
import java.time.Instant
import java.util.UUID
import javax.imageio.ImageIO

/**
 * Admin gallery edits revalidate the frontend's `gallery` cache tag (spec 038 T-13).
 *
 * The revalidation is registered to run after the transaction commits, synchronously on
 * the request thread, so it has happened by the time MockMvc returns. Failed requests
 * roll back and must not revalidate. Event listeners run on another thread, so tests that
 * publish an event wait for the call.
 *
 * gallery_media holds shared seed rows, so this class deletes only the rows it created.
 */
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
@DisplayName("Gallery admin edits revalidate the frontend")
class GalleryRevalidationIntegrationTest {
    @Autowired
    private lateinit var mockMvc: MockMvc

    @Autowired
    private lateinit var galleryMediaRepository: GalleryMediaRepository

    @Autowired
    private lateinit var jdbcTemplate: JdbcTemplate

    @MockitoBean
    private lateinit var revalidationService: FrontendRevalidationService

    @MockitoBean
    private lateinit var r2StorageService: R2StorageService

    @Autowired
    private lateinit var eventPublisher: ApplicationEventPublisher

    @Autowired
    private lateinit var transactionTemplate: TransactionTemplate

    private lateinit var fixtures: ArchiveFixtures

    private val adminId = UUID.fromString("00000000-0000-0000-0000-000000000313")
    private val created = mutableListOf<UUID>()
    private val entries = mutableListOf<UUID>()

    @BeforeEach
    fun setup() {
        // The audited updated_by column references users, so the acting admin needs a row
        jdbcTemplate.update("INSERT INTO users (id, email) VALUES (?, 'revalidation-admin@test.com') ON CONFLICT DO NOTHING", adminId)
        fixtures = ArchiveFixtures(jdbcTemplate)
        reset(revalidationService, r2StorageService)
        `when`(r2StorageService.getPublicUrl(anyString())).thenAnswer { "https://media.example.com/${it.getArgument<String>(0)}" }
    }

    @AfterEach
    fun removeCreatedRows() {
        created.forEach {
            jdbcTemplate.update("DELETE FROM media_moderation_audit WHERE media_id = ?", it)
            jdbcTemplate.update("DELETE FROM gallery_media WHERE id = ?", it)
        }
        created.clear()
        entries.forEach {
            jdbcTemplate.update("DELETE FROM gallery_media WHERE entry_id = ?", it)
            jdbcTemplate.update("DELETE FROM directory_entries WHERE id = ?", it)
        }
        entries.clear()
        jdbcTemplate.update("DELETE FROM users WHERE id = ?", adminId)
    }

    private fun adminAuth() =
        authentication(
            UsernamePasswordAuthenticationToken(adminId.toString(), null, listOf(SimpleGrantedAuthority("ROLE_ADMIN"))),
        )

    private fun film(mediaStatus: GalleryMediaStatus = GalleryMediaStatus.ACTIVE): ExternalMedia =
        galleryMediaRepository
            .save(
                ExternalMedia().apply {
                    title = "Brava film"
                    externalId = UUID.randomUUID().toString().take(11)
                    status = mediaStatus
                },
            ).also { created += it.id!! }

    private fun upload(mediaStatus: GalleryMediaStatus): UserUploadedMedia =
        galleryMediaRepository
            .save(
                UserUploadedMedia().apply {
                    storageKey = "uploads/2026/09/${UUID.randomUUID()}.jpg"
                    contentType = "image/jpeg"
                    status = mediaStatus
                },
            ).also { created += it.id!! }

    private fun patchJson(
        path: String,
        body: String,
    ) = mockMvc.perform(
        patch(path)
            .with(adminAuth())
            .contentType(MediaType.APPLICATION_JSON)
            .content(body),
    )

    private fun postJson(
        path: String,
        body: String,
    ) = mockMvc.perform(
        post(path)
            .with(adminAuth())
            .contentType(MediaType.APPLICATION_JSON)
            .content(body),
    )

    @Test
    fun `a metadata PATCH revalidates the gallery tag`() {
        val media = film()

        patchJson("/api/v1/admin/gallery/${media.id}", """{"displayTitle": "Brava from the air"}""")
            .andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `a metadata PATCH that fails validation does not revalidate`() {
        val media = film()

        patchJson("/api/v1/admin/gallery/${media.id}", """{"placeId": "${UUID.randomUUID()}"}""")
            .andExpect(status().isBadRequest)

        verify(revalidationService, never()).revalidateGallery()
    }

    @Test
    fun `a metadata PATCH on a missing record does not revalidate`() {
        patchJson("/api/v1/admin/gallery/${UUID.randomUUID()}", """{"title": "Nothing"}""")
            .andExpect(status().isNotFound)

        verify(revalidationService, never()).revalidateGallery()
    }

    @Test
    fun `approving a record revalidates the gallery tag`() {
        val media = film(GalleryMediaStatus.PENDING_REVIEW)

        patchJson("/api/v1/admin/gallery/${media.id}/status", """{"action": "APPROVE"}""")
            .andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `flagging a record revalidates the gallery tag`() {
        val media = film()

        patchJson("/api/v1/admin/gallery/${media.id}/status", """{"action": "FLAG", "reason": "Check credit"}""")
            .andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `rejecting a record revalidates the gallery tag`() {
        val media = film()

        patchJson("/api/v1/admin/gallery/${media.id}/status", """{"action": "REJECT", "reason": "Duplicate"}""")
            .andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `rejecting a record that was never public does not revalidate`() {
        val media = film(GalleryMediaStatus.PENDING_REVIEW)

        patchJson("/api/v1/admin/gallery/${media.id}/status", """{"action": "REJECT", "reason": "Duplicate"}""")
            .andExpect(status().isOk)

        verify(revalidationService, never()).revalidateGallery()
    }

    @Test
    fun `a rejection without a reason does not revalidate`() {
        val media = film()

        patchJson("/api/v1/admin/gallery/${media.id}/status", """{"action": "REJECT"}""")
            .andExpect(status().is4xxClientError)

        verify(revalidationService, never()).revalidateGallery()
    }

    @Test
    fun `applying EXIF to a public upload revalidates the gallery tag`() {
        val media = upload(GalleryMediaStatus.ACTIVE)

        postJson("/api/v1/admin/gallery/${media.id}/update-exif", """{"latitude": 14.87, "longitude": -24.69}""")
            .andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `applying EXIF to an upload that isn't public does not revalidate`() {
        val media = upload(GalleryMediaStatus.PENDING_REVIEW)

        postJson("/api/v1/admin/gallery/${media.id}/update-exif", """{"latitude": 14.87, "longitude": -24.69}""")
            .andExpect(status().isOk)

        verify(revalidationService, never()).revalidateGallery()
    }

    @Test
    fun `creating external media revalidates the gallery tag`() {
        val externalId = UUID.randomUUID().toString().take(11)

        postJson(
            "/api/v1/admin/gallery/external",
            """{"mediaType": "VIDEO", "platform": "YOUTUBE", "externalId": "$externalId", "title": "New film"}""",
        ).andExpect(status().isCreated)

        created += jdbcTemplate.queryForObject("SELECT id FROM gallery_media WHERE external_id = ?", UUID::class.java, externalId)!!
        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `archiving a record revalidates the gallery tag`() {
        val media = film()

        mockMvc
            .perform(delete("/api/v1/admin/gallery/${media.id}").with(adminAuth()))
            .andExpect(status().isNoContent)

        verify(revalidationService, times(1)).revalidateGallery()
    }

    private fun entry(): UUID = fixtures.entry().also { entries += it }

    private fun entryPhoto(
        entryId: UUID,
        role: MediaRole,
    ): UUID =
        fixtures
            .media(role = role.name, entryId = entryId, publicUrl = "/images/probe/${UUID.randomUUID()}.jpg")
            .also { created += it }

    private fun publish(event: Any) = transactionTemplate.executeWithoutResult { eventPublisher.publishEvent(event) }

    private fun createdByKey(key: String) {
        created += jdbcTemplate.queryForList("SELECT id FROM gallery_media WHERE storage_key = ?", UUID::class.java, key).filterNotNull()
    }

    @Test
    fun `promoting a hero revalidates the gallery tag`() {
        val photo = entryPhoto(entry(), MediaRole.ARCHIVE)

        mockMvc
            .perform(patch("/api/v1/admin/gallery/$photo/promote-hero").with(adminAuth()))
            .andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `removing a hero revalidates the gallery tag`() {
        val hero = entryPhoto(entry(), MediaRole.HERO)

        mockMvc
            .perform(delete("/api/v1/admin/gallery/$hero/hero").with(adminAuth()))
            .andExpect(status().is2xxSuccessful)

        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `a published entry's new image revalidates the gallery tag`() {
        publish(EntryImageSubmittedEvent(entryId = entry(), imageUrl = "/images/probe/new.jpg", entryPublished = true))

        verify(revalidationService, timeout(LISTENER_TIMEOUT_MS)).revalidateGallery()
    }

    @Test
    fun `clearing a published entry's image revalidates the gallery tag`() {
        val entry = entry()
        entryPhoto(entry, MediaRole.HERO)

        publish(EntryImageSubmittedEvent(entryId = entry, imageUrl = null, entryPublished = true))

        verify(revalidationService, timeout(LISTENER_TIMEOUT_MS)).revalidateGallery()
    }

    @Test
    fun `AI text approved for a public upload revalidates the gallery tag`() {
        val media = upload(GalleryMediaStatus.ACTIVE)

        publish(
            AiResultsApprovedEvent(
                mediaId = media.id!!,
                analysisRunId = UUID.randomUUID(),
                altText = "A stone church",
                moderatorId = adminId,
            ),
        )

        verify(revalidationService, timeout(LISTENER_TIMEOUT_MS)).revalidateGallery()
    }

    @Test
    fun `an R2 batch upload revalidates the gallery tag once`() {
        val keys = List(2) { "uploads/2026/12/${UUID.randomUUID()}.jpg" }
        keys.forEach { `when`(r2StorageService.objectExists(it)).thenReturn(true) }
        val uploads = keys.joinToString { """{"key": "$it", "originalName": "a.jpg", "contentType": "image/jpeg", "fileSize": 10}""" }

        postJson("/api/v1/admin/gallery/r2/bulk-confirm", """{"uploads": [$uploads]}""")
            .andExpect(status().is2xxSuccessful)

        keys.forEach { createdByKey(it) }
        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `an R2 batch upload that adds nothing does not revalidate`() {
        postJson(
            "/api/v1/admin/gallery/r2/bulk-confirm",
            """{"uploads": [{"key": "uploads/missing.jpg", "originalName": "a.jpg", "contentType": "image/jpeg", "fileSize": 10}]}""",
        ).andExpect(status().is2xxSuccessful)

        verify(revalidationService, never()).revalidateGallery()
    }

    @Test
    fun `linking an orphaned R2 object revalidates the gallery tag`() {
        val key = "uploads/2026/12/${UUID.randomUUID()}.jpg"
        `when`(r2StorageService.headObject(key)).thenReturn(R2ObjectMetadata("image/jpeg", 10, Instant.now()))

        postJson("/api/v1/admin/gallery/r2/orphans/link", """{"storageKey": "$key"}""")
            .andExpect(status().is2xxSuccessful)

        createdByKey(key)
        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `backfilling dimensions revalidates the gallery tag`() {
        val media = upload(GalleryMediaStatus.ACTIVE)
        val png =
            ByteArrayOutputStream().use { out ->
                ImageIO.write(BufferedImage(12, 7, BufferedImage.TYPE_INT_RGB), "png", out)
                out.toByteArray()
            }
        `when`(r2StorageService.readObjectPrefix(media.storageKey!!, R2AdminService.HEADER_BYTES)).thenReturn(png)

        postJson("/api/v1/admin/gallery/dimensions/backfill", """{"mediaIds": ["${media.id}"]}""")
            .andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateGallery()
    }

    @Test
    fun `stamping credits as not known revalidates the gallery tag`() {
        val media = upload(GalleryMediaStatus.ACTIVE)

        postJson("/api/v1/admin/gallery/credits/not-known", """{"mediaIds": ["${media.id}"]}""")
            .andExpect(status().isOk)

        verify(revalidationService, times(1)).revalidateGallery()
    }

    private companion object {
        const val LISTENER_TIMEOUT_MS = 10_000L
    }
}
