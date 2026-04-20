package com.ats.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;

import java.security.Key;
import java.util.Date;

/**
 * WHAT CHANGED:
 *   Old: JwtUtil was a plain class with static methods and a hardcoded secret.
 *        Anyone with source code access could read the secret string and
 *        manually forge valid JWT tokens for any user.
 *
 *   New: JwtUtil is a Spring @Component.
 *        Secret and expiration are injected from application.properties
 *        via @Value — they never appear in source code.
 *        All methods changed from static to instance methods.
 *        The Key is built once in @PostConstruct after the secret is injected.
 *
 * USAGE CHANGE:
 *   Old (static):   JwtUtil.generateToken(email, role)
 *   New (injected): @Autowired JwtUtil jwtUtil  →  jwtUtil.generateToken(email, role)
 *
 *   Update AuthController and JwtFilter to @Autowired JwtUtil instead of
 *   calling it statically.
 */
@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private long expiration;

    private Key key;

    // Runs after @Value fields are injected — builds the signing key once
    @PostConstruct
    public void init() {
        this.key = Keys.hmacShaKeyFor(secret.getBytes());
    }

    // ── GENERATE TOKEN ───────────────────────────────────────────
    public String generateToken(String email, String role) {
        return Jwts.builder()
            .setSubject(email)
            .claim("role", role)
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + expiration))
            .signWith(key, SignatureAlgorithm.HS256)
            .compact();
    }

    // ── EXTRACT EMAIL ────────────────────────────────────────────
    public String extractEmail(String token) {
        return getClaims(token).getSubject();
    }

    // ── EXTRACT ROLE ─────────────────────────────────────────────
    public String extractRole(String token) {
        return getClaims(token).get("role", String.class);
    }

    // ── VALIDATE TOKEN ───────────────────────────────────────────
    public boolean validateToken(String token) {
        try {
            getClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    // ── INTERNAL ─────────────────────────────────────────────────
    private Claims getClaims(String token) {
        return Jwts.parserBuilder()
            .setSigningKey(key)
            .build()
            .parseClaimsJws(token)
            .getBody();
    }
}