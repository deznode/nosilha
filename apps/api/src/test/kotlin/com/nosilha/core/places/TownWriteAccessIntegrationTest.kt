package com.nosilha.core.places

import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.http.MediaType
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication
import org.springframework.test.context.ActiveProfiles
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import java.util.UUID

/**
 * Settlements are read by everyone and written by admins, like directory entries.
 *
 * The table holds shared seed rows, so this class writes only to rows it created.
 */
@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
@DisplayName("Settlement write access")
class TownWriteAccessIntegrationTest {
    @Autowired
    private lateinit var mockMvc: MockMvc

    @Autowired
    private lateinit var jdbcTemplate: JdbcTemplate

    private val userId = UUID.fromString("00000000-0000-0000-0000-000000000246")
    private val townId = UUID.randomUUID()
    private val body = """{"name": "Access Probe Town", "description": "Probe", "latitude": 14.87, "longitude": -24.69}"""

    @BeforeEach
    fun setup() {
        jdbcTemplate.update("INSERT INTO users (id, email) VALUES (?, 'town-access@test.com') ON CONFLICT DO NOTHING", userId)
        jdbcTemplate.update(
            "INSERT INTO towns (id, slug, name, description, latitude, longitude) VALUES (?, ?, ?, 'Probe row.', 14.87, -24.69)",
            townId,
            "access-probe-$townId",
            "Access Probe $townId",
        )
    }

    @AfterEach
    fun removeCreatedRows() {
        jdbcTemplate.update("DELETE FROM towns WHERE slug LIKE 'access-probe%'")
        jdbcTemplate.update("DELETE FROM users WHERE id = ?", userId)
    }

    private fun send(
        request: MockHttpServletRequestBuilder,
        role: String,
    ) = mockMvc.perform(
        request
            .with(
                authentication(
                    UsernamePasswordAuthenticationToken(userId.toString(), null, listOf(SimpleGrantedAuthority("ROLE_$role"))),
                ),
            ).contentType(MediaType.APPLICATION_JSON)
            .content(body),
    )

    @Test
    fun `a contributor cannot create a settlement`() {
        send(post("/api/v1/towns"), "USER").andExpect(status().isForbidden)
    }

    @Test
    fun `a contributor cannot edit a settlement`() {
        send(put("/api/v1/towns/$townId"), "USER").andExpect(status().isForbidden)
    }

    @Test
    fun `a contributor cannot delete a settlement`() {
        send(delete("/api/v1/towns/$townId"), "USER").andExpect(status().isForbidden)

        val rows = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM towns WHERE id = ?", Int::class.java, townId)
        assertThat(rows).isEqualTo(1)
    }

    @Test
    fun `an admin can create, edit and delete a settlement`() {
        send(put("/api/v1/towns/$townId"), "ADMIN").andExpect(status().isOk)
        send(delete("/api/v1/towns/$townId"), "ADMIN").andExpect(status().isNoContent)
        send(post("/api/v1/towns"), "ADMIN").andExpect(status().isCreated)
    }

    @Test
    fun `settlements stay readable without signing in`() {
        mockMvc.perform(get("/api/v1/towns/$townId")).andExpect(status().isOk)
    }
}
