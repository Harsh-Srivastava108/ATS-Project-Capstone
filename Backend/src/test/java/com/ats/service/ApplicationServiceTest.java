package com.ats.service;

import com.ats.entity.Application;
import com.ats.entity.Job;
import com.ats.entity.User;
import com.ats.repository.ApplicationRepository;
import com.ats.repository.JobRepository;
import com.ats.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

    @Mock
    private ApplicationRepository applicationRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private JobRepository jobRepository;

    @InjectMocks
    private ApplicationService applicationService;

    // ── Helper ─────────────────────────────────────────

    private User mockUser(Long id) {
        User u = new User();
        u.setId(id);
        u.setName("Test User");
        u.setEmail("test@example.com");
        u.setRole("USER");
        return u;
    }

    private Job mockJob(Long id) {
        Job j = new Job();
        j.setId(id);
        j.setTitle("Java Developer");
        j.setCompany("Acme Corp");
        return j;
    }

    private Application buildApplication(Long userId, Long jobId) {
        Application app = new Application();
        User u = new User(); u.setId(userId);
        Job j = new Job();   j.setId(jobId);
        app.setUser(u);
        app.setJob(j);
        app.setResumeLink("https://drive.google.com/resume.pdf");
        return app;
    }

    // ── Apply ──────────────────────────────────────────

    @Test
    void testApplyJob_success() {

        Application input = buildApplication(1L, 10L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser(1L)));
        when(jobRepository.findById(10L)).thenReturn(Optional.of(mockJob(10L)));
        when(applicationRepository.existsByUserIdAndJobId(1L, 10L)).thenReturn(false);
        when(applicationRepository.save(any(Application.class))).thenAnswer(inv -> {
            Application a = inv.getArgument(0);
            a.setId(100L);
            return a;
        });

        Application result = applicationService.applyJob(input);

        assertNotNull(result);
        assertEquals(100L, result.getId());
        assertEquals(Application.ApplicationStatus.PENDING, result.getStatus());

        verify(applicationRepository).save(any(Application.class));
    }

    @Test
    void testApplyJob_duplicateThrowsConflict() {

        Application input = buildApplication(1L, 10L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser(1L)));
        when(jobRepository.findById(10L)).thenReturn(Optional.of(mockJob(10L)));
        when(applicationRepository.existsByUserIdAndJobId(1L, 10L)).thenReturn(true);

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> applicationService.applyJob(input)
        );

        assertEquals(409, ex.getStatusCode().value());
        verify(applicationRepository, never()).save(any());
    }

    @Test
    void testApplyJob_userNotFoundThrows404() {

        Application input = buildApplication(999L, 10L);

        when(userRepository.findById(999L)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> applicationService.applyJob(input)
        );

        assertEquals(404, ex.getStatusCode().value());
    }

    @Test
    void testApplyJob_jobNotFoundThrows404() {

        Application input = buildApplication(1L, 999L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser(1L)));
        when(jobRepository.findById(999L)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> applicationService.applyJob(input)
        );

        assertEquals(404, ex.getStatusCode().value());
    }

    // ── Update Status ──────────────────────────────────

    @Test
    void testUpdateStatus_success() {

        Application existing = new Application();
        existing.setId(5L);
        existing.setStatus(Application.ApplicationStatus.PENDING);

        when(applicationRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(applicationRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        Application result = applicationService.updateStatus(
            5L, Application.ApplicationStatus.SHORTLISTED);

        assertEquals(Application.ApplicationStatus.SHORTLISTED, result.getStatus());
    }

    @Test
    void testUpdateStatus_notFoundThrows404() {

        when(applicationRepository.findById(999L)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> applicationService.updateStatus(999L, Application.ApplicationStatus.REJECTED)
        );

        assertEquals(404, ex.getStatusCode().value());
    }

    // ── Withdraw ───────────────────────────────────────

    @Test
    void testWithdrawApplication_success() {

        Application app = new Application();
        app.setId(5L);

        when(applicationRepository.findByIdAndUserId(5L, 1L))
            .thenReturn(Optional.of(app));

        assertDoesNotThrow(() ->
            applicationService.withdrawApplication(5L, 1L));

        verify(applicationRepository).delete(app);
    }

    @Test
    void testWithdrawApplication_wrongUserThrowsForbidden() {

        // Application 5 belongs to user 1, but user 2 tries to withdraw it
        when(applicationRepository.findByIdAndUserId(5L, 2L))
            .thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> applicationService.withdrawApplication(5L, 2L)
        );

        assertEquals(403, ex.getStatusCode().value());
        verify(applicationRepository, never()).delete(any());
    }

    @Test
    void testWithdrawApplication_notFoundThrowsForbidden() {

        when(applicationRepository.findByIdAndUserId(999L, 1L))
            .thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> applicationService.withdrawApplication(999L, 1L)
        );

        assertEquals(403, ex.getStatusCode().value());
    }
}
