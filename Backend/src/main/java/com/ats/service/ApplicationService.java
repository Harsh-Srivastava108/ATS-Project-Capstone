package com.ats.service;

import com.ats.entity.Application;
import com.ats.entity.Job;
import com.ats.entity.User;
import com.ats.repository.ApplicationRepository;
import com.ats.repository.JobRepository;
import com.ats.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JobRepository jobRepository;

    // 🔥 APPLY FOR JOB
    @Transactional
    public Application applyJob(Application application) {

        // 1. Extract IDs
        Long userId = application.getUser().getId();
        Long jobId = application.getJob().getId();

        // 2. Fetch actual entities from DB
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found with id: " + userId));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Job not found with id: " + jobId));

        // 3. Prevent duplicate application
        boolean alreadyApplied = applicationRepository
                .existsByUserIdAndJobId(userId, jobId);

        if (alreadyApplied) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "You have already applied for this job");
        }

        // 4. Set proper relationships
        application.setUser(user);
        application.setJob(job);

        // 5. Set default status
        application.setStatus(Application.ApplicationStatus.PENDING);

        // 6. Save
        return applicationRepository.save(application);
    }

    // 🔥 GET APPLICATIONS BY USER
    public List<Application> getApplicationsByUser(Long userId) {
        return applicationRepository.findByUserId(userId);
    }

    // 🔥 UPDATE STATUS (for recruiter)
    @Transactional
    public Application updateStatus(Long applicationId, Application.ApplicationStatus status) {

        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Application not found with id: " + applicationId));

        app.setStatus(status);

        return applicationRepository.save(app);
    }

    // 🔥 DELETE / WITHDRAW APPLICATION (with ownership check)
    @Transactional
    public void withdrawApplication(Long id, Long userId) {

        /*
         * FIX — Verify ownership before deleting.
         * Previously: anyone with a valid JWT could delete any application
         * by guessing the ID, because there was no ownership check.
         *
         * Now: we query by BOTH application ID and user ID. If the
         * application doesn't belong to the authenticated user, we
         * return 403 Forbidden instead of deleting it.
         */
        Application app = applicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Application not found or does not belong to you"));

        applicationRepository.delete(app);
    }
}