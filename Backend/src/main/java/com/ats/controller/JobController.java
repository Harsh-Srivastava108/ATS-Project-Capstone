package com.ats.controller;

import com.ats.entity.Job;
import com.ats.service.JobService;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/jobs")
@CrossOrigin(origins = "http://localhost:5173")
public class JobController {

    @Autowired
    private JobService jobService;

    
    private ResponseEntity<?> requireAdmin(HttpServletRequest request) {
        String role = (String) request.getAttribute("userRole");
        if (!"ADMIN".equals(role)) {
            return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(Map.of("message", "Access denied. ADMIN role required."));
        }
        return null;
    }

    
    @GetMapping
    public Page<Job> getAllJobs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return jobService.getAllJobs(
            PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id")));
    }

    @GetMapping("/{id}")
    public Job getJobById(@PathVariable Long id) {
        return jobService.getJobById(id);
    }

    @GetMapping("/search/title")
    public List<Job> searchByTitle(@RequestParam String title) {
        return jobService.searchByTitle(title);
    }

    @GetMapping("/search/location")
    public List<Job> searchByLocation(@RequestParam String location) {
        return jobService.searchByLocation(location);
    }

    @GetMapping("/search/company")
    public List<Job> searchByCompany(@RequestParam String company) {
        return jobService.searchByCompany(company);
    }

    
    @PostMapping
    public ResponseEntity<?> createJob(HttpServletRequest request,
                                       @RequestBody Job job) {
        ResponseEntity<?> forbidden = requireAdmin(request);
        if (forbidden != null) return forbidden;

        return ResponseEntity.status(HttpStatus.CREATED)
                             .body(jobService.createJob(job));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateJob(HttpServletRequest request,
                                       @PathVariable Long id,
                                       @RequestBody Job job) {
        ResponseEntity<?> forbidden = requireAdmin(request);
        if (forbidden != null) return forbidden;

        return ResponseEntity.ok(jobService.updateJob(id, job));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteJob(HttpServletRequest request,
                                       @PathVariable Long id) {
        ResponseEntity<?> forbidden = requireAdmin(request);
        if (forbidden != null) return forbidden;

        jobService.deleteJob(id);
        return ResponseEntity.ok(Map.of("message", "Job deleted successfully."));
    }
}