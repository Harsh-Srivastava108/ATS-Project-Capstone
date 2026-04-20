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
}