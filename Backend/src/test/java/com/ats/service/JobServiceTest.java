package com.ats.service;

import com.ats.entity.Job;
import com.ats.repository.JobRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {

    @Mock
    private JobRepository jobRepository;

    @InjectMocks
    private JobService jobService;

    // ── Helper ─────────────────────────────────────────

    private Job mockJob(Long id, String title) {
        Job j = new Job();
        j.setId(id);
        j.setTitle(title);
        j.setCompany("Acme Corp");
        j.setLocation("Bangalore");
        j.setSalary(120000.0);
        j.setJobType("FULL_TIME");
        j.setDescription("Test description");
        j.setRequirements("Java\nSpring Boot");
        j.setDeadline("2026-12-31");
        return j;
    }

    // ── Create ─────────────────────────────────────────

    @Test
    void testCreateJob() {

        Job input = mockJob(null, "Backend Developer");

        when(jobRepository.save(any(Job.class))).thenAnswer(inv -> {
            Job j = inv.getArgument(0);
            j.setId(1L);
            return j;
        });

        Job result = jobService.createJob(input);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("Backend Developer", result.getTitle());
        verify(jobRepository).save(input);
    }

    // ── Read ───────────────────────────────────────────

    @Test
    void testGetAllJobsPaginated() {

        Pageable pageable = PageRequest.of(0, 20);
        List<Job> jobs = List.of(mockJob(1L, "Job A"), mockJob(2L, "Job B"));
        Page<Job> page = new PageImpl<>(jobs, pageable, 2);

        when(jobRepository.findAll(pageable)).thenReturn(page);

        Page<Job> result = jobService.getAllJobs(pageable);

        assertEquals(2, result.getTotalElements());
        assertEquals(2, result.getContent().size());
        assertEquals("Job A", result.getContent().get(0).getTitle());
    }

    @Test
    void testGetJobById_found() {

        when(jobRepository.findById(1L)).thenReturn(Optional.of(mockJob(1L, "Found Job")));

        Job result = jobService.getJobById(1L);

        assertNotNull(result);
        assertEquals("Found Job", result.getTitle());
    }

    @Test
    void testGetJobById_notFoundReturnsNull() {

        when(jobRepository.findById(999L)).thenReturn(Optional.empty());

        Job result = jobService.getJobById(999L);

        assertNull(result);
    }

    // ── Update ─────────────────────────────────────────

    @Test
    void testUpdateJob_success() {

        Job existing = mockJob(1L, "Old Title");
        Job updated  = mockJob(1L, "New Title");
        updated.setCompany("New Corp");

        when(jobRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(jobRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        Job result = jobService.updateJob(1L, updated);

        assertEquals("New Title", result.getTitle());
        assertEquals("New Corp", result.getCompany());
    }

    @Test
    void testUpdateJob_notFoundThrows404() {

        when(jobRepository.findById(999L)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> jobService.updateJob(999L, mockJob(999L, "X"))
        );

        assertEquals(404, ex.getStatusCode().value());
    }

    // ── Delete ─────────────────────────────────────────

    @Test
    void testDeleteJob_success() {

        when(jobRepository.existsById(1L)).thenReturn(true);

        assertDoesNotThrow(() -> jobService.deleteJob(1L));

        verify(jobRepository).deleteById(1L);
    }

    @Test
    void testDeleteJob_notFoundThrows404() {

        when(jobRepository.existsById(999L)).thenReturn(false);

        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> jobService.deleteJob(999L)
        );

        assertEquals(404, ex.getStatusCode().value());
        verify(jobRepository, never()).deleteById(any());
    }
}
