package com.ats.service;

import com.ats.entity.Job;
import com.ats.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    @Transactional
    public Job createJob(Job job) {
        return jobRepository.save(job);
    }

    // Paginated version (primary — used by controllers)
    public Page<Job> getAllJobs(Pageable pageable) {
        return jobRepository.findAll(pageable);
    }

    // Non-paginated version (kept for backward compatibility / internal use)
    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    public Job getJobById(Long id) {
        return jobRepository.findById(id).orElse(null);
    }

    public List<Job> searchByTitle(String title) {
        return jobRepository.findByTitleContainingIgnoreCase(title);
    }

    public List<Job> searchByLocation(String location) {
        return jobRepository.findByLocationContainingIgnoreCase(location);
    }

    public List<Job> searchByCompany(String company) {
        return jobRepository.findByCompanyContainingIgnoreCase(company);
    }

    @Transactional
    public Job updateJob(Long id, Job updatedJob) {
        Job existing = jobRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Job not found with id: " + id));

        existing.setTitle(updatedJob.getTitle());
        existing.setCompany(updatedJob.getCompany());
        existing.setLocation(updatedJob.getLocation());
        existing.setSalary(updatedJob.getSalary());
        existing.setDescription(updatedJob.getDescription());

        /**
         * WHAT CHANGED:
         *   Old: only 5 fields were updated — jobType, requirements,
         *        and deadline were silently ignored on every PUT request.
         *        An ADMIN editing a job would lose those 3 values.
         *
         *   New: all 8 fields are updated.
         */
        existing.setJobType(updatedJob.getJobType());
        existing.setRequirements(updatedJob.getRequirements());
        existing.setDeadline(updatedJob.getDeadline());

        return jobRepository.save(existing);
    }

    @Transactional
    public void deleteJob(Long id) {
        if (!jobRepository.existsById(id)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Job not found with id: " + id);
        }
        jobRepository.deleteById(id);
    }
}