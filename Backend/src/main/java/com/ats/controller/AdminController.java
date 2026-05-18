package com.ats.controller;

import com.ats.entity.Application;
import com.ats.repository.ApplicationRepository;
import com.ats.service.ApplicationService;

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
@RequestMapping("/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private ApplicationService applicationService;

    private ResponseEntity<?> requireAdmin(HttpServletRequest request) {
        String role = (String) request.getAttribute("userRole");
        if (!"ADMIN".equals(role)) {
            return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(Map.of("message", "Access denied. ADMIN role required."));
        }
        return null;
    }

    @GetMapping("/applications")
    public ResponseEntity<?> getAllApplications(
            HttpServletRequest request,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        ResponseEntity<?> forbidden = requireAdmin(request);
        if (forbidden != null) return forbidden;

        Page<Application> result = applicationRepository.findAll(
            PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id")));
        return ResponseEntity.ok(result);
    }

    
    @PutMapping("/applications/{id}/status")
    public ResponseEntity<?> updateStatus(
            HttpServletRequest request,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        ResponseEntity<?> forbidden = requireAdmin(request);
        if (forbidden != null) return forbidden;

        String statusStr = body.get("status");
        if (statusStr == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Status field is required."));
        }

        try {
            Application.ApplicationStatus status =
                Application.ApplicationStatus.valueOf(statusStr);

            Application updated = applicationService.updateStatus(id, status);
            return ResponseEntity.ok(updated);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", "Invalid status: " + statusStr));
        }
    }
}