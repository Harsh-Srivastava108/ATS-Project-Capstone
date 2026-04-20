package com.ats.service;

import com.ats.entity.Application;
import com.ats.entity.Job;
import com.ats.entity.User;
import com.ats.repository.ApplicationRepository;
import com.ats.repository.JobRepository;
import com.ats.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
                .orElseThrow(() -> new RuntimeException("User not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        // 3. Prevent duplicate application
        boolean alreadyApplied = applicationRepository
                .existsByUserIdAndJobId(userId, jobId);

        if (alreadyApplied) {
            throw new RuntimeException("You have already applied for this job");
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

    // 🔥 OPTIONAL: UPDATE STATUS (for recruiter)
    @Transactional
    public Application updateStatus(Long applicationId, Application.ApplicationStatus status) {

        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        app.setStatus(status);

        return applicationRepository.save(app);
    }

    // 🔥 OPTIONAL: DELETE / WITHDRAW APPLICATION
    @Transactional
    public void deleteApplication(Long applicationId) {
        applicationRepository.deleteById(applicationId);
    }

    public void withdrawApplication(Long id) {
        System.out.println("Service ID: " + id);

        if (!applicationRepository.existsById(id)) {
            throw new RuntimeException("Application not found");
        }

        applicationRepository.deleteById(id);
    }
}