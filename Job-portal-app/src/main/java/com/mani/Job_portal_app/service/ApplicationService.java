package com.mani.Job_portal_app.service;

import com.mani.Job_portal_app.entity.Application;
import com.mani.Job_portal_app.entity.Job;
import com.mani.Job_portal_app.repository.ApplicationRepository;
import com.mani.Job_portal_app.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;

    public Application applyToJob(Long jobId, String email) {

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found")
                );

        if (applicationRepository
                .findByJobIdAndApplicantEmail(jobId, email)
                .isEmpty() == false) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You already applied to this job"
            );
        }

        Application application = Application.builder()
                .job(job)
                .applicantEmail(email)
                .appliedAt(LocalDateTime.now())
                .status("APPLIED")
                .build();

        return applicationRepository.save(application);
    }

    public Application updateStatus(Long applicationId, String status) {

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found")
                );

        application.setStatus(status.toUpperCase());

        return applicationRepository.save(application);
    }

    public List<Application> getMyApplications(String email) {
        return applicationRepository.findByApplicantEmail(email);
    }

    public List<Application> getApplicationsForJob(Long jobId) {
        return applicationRepository.findByJobId(jobId);
    }

    public boolean hasApplied(Long jobId, String email) {
        return applicationRepository.existsByJobIdAndApplicantEmail(jobId, email);
    }
}

