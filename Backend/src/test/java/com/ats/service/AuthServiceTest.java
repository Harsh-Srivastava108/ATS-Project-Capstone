package com.ats.service;

import com.ats.dto.RegisterRequest;
import com.ats.entity.User;
import com.ats.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    
    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    @Test
    void testRegisterUser() {

        RegisterRequest request = new RegisterRequest();
        request.setName("Jane Smith");
        request.setEmail("jane@example.com");
        request.setPassword("secret123");
        request.setRole("USER");

        when(userRepository.findByEmail("jane@example.com"))
            .thenReturn(Optional.empty());

        when(passwordEncoder.encode("secret123"))
            .thenReturn("$2a$12$hashedpassword");

        User savedUser = new User();
        savedUser.setId(1L);
        savedUser.setName("Jane Smith");
        savedUser.setEmail("jane@example.com");
        savedUser.setPassword("$2a$12$hashedpassword");
        savedUser.setRole("USER");

        when(userRepository.save(any(User.class)))
            .thenReturn(savedUser);

        User result = authService.register(request);

        assertNotNull(result);
        assertEquals("Jane Smith",              result.getName());
        assertEquals("jane@example.com",        result.getEmail());
        assertEquals("$2a$12$hashedpassword",   result.getPassword()); // stored as hash
        assertEquals("USER",                    result.getRole());

        verify(passwordEncoder, times(1)).encode("secret123");
        verify(userRepository,  times(1)).save(any(User.class));
    }

    /**
     * Verify that even if the client sends role="ADMIN", the backend
     * forces the role to "USER" — closing the privilege escalation bug.
     */
    @Test
    void testRegisterForcesUserRole() {

        RegisterRequest request = new RegisterRequest();
        request.setName("Hacker");
        request.setEmail("hacker@example.com");
        request.setPassword("pw123456");
        request.setRole("ADMIN"); // client tries to escalate

        when(userRepository.findByEmail("hacker@example.com"))
            .thenReturn(Optional.empty());
        when(passwordEncoder.encode(anyString()))
            .thenReturn("$2a$12$hashed");

        // Capture the user that gets saved
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(2L);
            return u;
        });

        User result = authService.register(request);

        assertEquals("USER", result.getRole(),
            "Role must always be USER regardless of client input");
    }

    /**
     * Duplicate email should throw a 409 CONFLICT.
     */
    @Test
    void testRegisterDuplicateEmailThrows409() {

        RegisterRequest request = new RegisterRequest();
        request.setName("Dup User");
        request.setEmail("existing@example.com");
        request.setPassword("pw123456");
        request.setRole("USER");

        when(userRepository.findByEmail("existing@example.com"))
            .thenReturn(Optional.of(new User())); // email already exists

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> authService.register(request)
        );

        assertEquals(409, ex.getStatusCode().value());
    }

    @Test
    void testLoginSuccess() {

        User storedUser = new User();
        storedUser.setId(1L);
        storedUser.setEmail("jane@example.com");
        storedUser.setPassword("$2a$12$hashedpassword");
        storedUser.setRole("USER");

        when(userRepository.findByEmail("jane@example.com"))
            .thenReturn(Optional.of(storedUser));

        when(passwordEncoder.matches("secret123", "$2a$12$hashedpassword"))
            .thenReturn(true);

        User result = authService.login("jane@example.com", "secret123");

        assertNotNull(result);
        assertEquals("jane@example.com", result.getEmail());

        verify(passwordEncoder, times(1)).matches("secret123", "$2a$12$hashedpassword");
    }

    @Test
    void testLoginFailure() {

        User storedUser = new User();
        storedUser.setEmail("jane@example.com");
        storedUser.setPassword("$2a$12$hashedpassword");

        when(userRepository.findByEmail("jane@example.com"))
            .thenReturn(Optional.of(storedUser));

        when(passwordEncoder.matches("wrongpassword", "$2a$12$hashedpassword"))
            .thenReturn(false);

        User result = authService.login("jane@example.com", "wrongpassword");

        assertNull(result, "Login should return null for wrong password");
    }

    @Test
    void testLoginUserNotFound() {

        when(userRepository.findByEmail("nobody@example.com"))
            .thenReturn(Optional.empty());

        User result = authService.login("nobody@example.com", "any");

        assertNull(result, "Login should return null for non-existent user");
    }
}