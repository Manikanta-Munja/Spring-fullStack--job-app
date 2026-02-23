package com.mani.Job_portal_app.controller;

import com.mani.Job_portal_app.entity.Application;
import com.mani.Job_portal_app.service.ApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ApplicationController {

    private final ApplicationService applicationService;

    // USER applies to job
    @PostMapping("/{jobId}")
    public Application apply(@PathVariable Long jobId, Authentication authentication) {

        String email = authentication.getName();

        return applicationService.applyToJob(jobId, email);
    }

    // USER views own applications
    @GetMapping("/my")
    public List<Application> myApplications(Authentication authentication) {

        String email = authentication.getName();

        return applicationService.getMyApplications(email);
    }

    // ADMIN views applications for job
    @GetMapping("/job/{jobId}")
    public List<Application> jobApplications(@PathVariable Long jobId) {

        return applicationService.getApplicationsForJob(jobId);
    }
    @PutMapping("/{applicationId}/status")
    public Application updateStatus(
            @PathVariable Long applicationId,
            @RequestParam String status
    ) {
        return applicationService.updateStatus(applicationId, status);
    }
    @GetMapping("/check/{jobId}")
    public ResponseEntity<Boolean> checkApplication(@PathVariable Long jobId,
                                                    Authentication authentication) {

        String email = authentication.getName();

        boolean applied = applicationService.hasApplied(jobId, email);

        return ResponseEntity.ok(applied);
    }



}
