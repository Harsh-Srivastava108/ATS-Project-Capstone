package com.ats.service;

import com.ats.dto.RegisterRequest;
import com.ats.entity.User;
import com.ats.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    /*
     * FIX 1 — BCrypt
     * PasswordEncoder is the BCryptPasswordEncoder bean defined
     * in SecurityConfig. Spring injects it automatically.
     */
    @Autowired
    private PasswordEncoder passwordEncoder;

    // ── REGISTER ────────────────────────────────────────────────
    @Transactional
    public User register(RegisterRequest request) {

        /*
         * FIX 2 — Duplicate email check
         * Previously: database threw a raw constraint violation → 500 error.
         * Now: we check first and return a clear 409 Conflict with a message
         * the frontend can display directly to the user.
         */
        boolean emailTaken = userRepository.findByEmail(request.getEmail()).isPresent();
        if (emailTaken) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "An account with this email already exists."
            );
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());

        /*
         * FIX 1 — Hash the password before storing.
         * Previously: user.setPassword(request.getPassword())
         * Now: BCrypt produces a 60-char hash, e.g.
         *   $2a$12$eImiTXuWVxfM37uY4JANjQ...
         */
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        /*
         * FIX 3 — Force role to USER.
         * Previously: user.setRole(request.getRole()) — anyone could
         *             register as ADMIN by sending role:"ADMIN".
         *
         * Now: role is always USER. To create an ADMIN account, manually
         *      update the 'role' column in the database:
         *        UPDATE users SET role = 'ADMIN' WHERE email = '...';
         */
        user.setRole("USER");

        return userRepository.save(user);
    }

    // ── LOGIN ────────────────────────────────────────────────────
    public User login(String email, String password) {

        User user = userRepository.findByEmail(email)
            .orElse(null);

        if (user == null) {
            return null;
        }

        /*
         * FIX 1 — Use BCrypt matches() instead of plain .equals()
         * Previously: user.getPassword().equals(password)   ← broken
         * Now:        passwordEncoder.matches(rawInput, storedHash)
         *
         * passwordEncoder.matches() is timing-safe and handles the
         * $2a$12$... prefix in the stored hash automatically.
         */
        boolean passwordCorrect = passwordEncoder.matches(password, user.getPassword());
        if (!passwordCorrect) {
            return null;
        }

        return user;
    }
}