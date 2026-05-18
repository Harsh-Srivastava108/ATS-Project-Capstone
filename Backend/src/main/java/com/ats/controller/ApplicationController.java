package com.ats.controller;

import com.ats.entity.Application;
import com.ats.entity.User;
import com.ats.repository.ApplicationRepository;
import com.ats.service.ApplicationService;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/applications")
@CrossOrigin(origins = "http://localhost:5173")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    @Autowired
    private ApplicationRepository applicationRepository;

    
    private ResponseEntity<?> requireUser(HttpServletRequest request) {
        String role = (String) request.getAttribute("userRole");
        if (!"USER".equals(role)) {
            return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(Map.of("message", "Access denied. USER role required."));
        }
        return null;
    }

    
    @PostMapping
    public ResponseEntity<?> applyJob(HttpServletRequest request,
                                      @RequestBody Application application) {
        ResponseEntity<?> forbidden = requireUser(request);
        if (forbidden != null) return forbidden;

        Long userId = (Long) request.getAttribute("userId");
        User user   = new User();
        user.setId(userId);
        application.setUser(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                             .body(applicationService.applyJob(application));
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyApplications(HttpServletRequest request) {
        ResponseEntity<?> forbidden = requireUser(request);
        if (forbidden != null) return forbidden;

        Long userId = (Long) request.getAttribute("userId");
        return ResponseEntity.ok(applicationRepository.findByUserId(userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> withdrawApplication(HttpServletRequest request,
                                                  @PathVariable Long id) {
        ResponseEntity<?> forbidden = requireUser(request);
        if (forbidden != null) return forbidden;

        Long userId = (Long) request.getAttribute("userId");
        applicationService.withdrawApplication(id, userId);
        return ResponseEntity.ok(Map.of("message", "Application withdrawn successfully."));
    }
}