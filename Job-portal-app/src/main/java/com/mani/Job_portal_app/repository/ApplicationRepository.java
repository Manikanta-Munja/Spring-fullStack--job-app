package com.mani.Job_portal_app.repository;

import com.mani.Job_portal_app.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    List<Application> findByApplicantEmail(String email);
    List<Application> findByJobIdAndApplicantEmail(Long jobId, String email);
    boolean existsByJobIdAndApplicantEmail(Long jobId, String applicantEmail);


    List<Application> findByJobId(Long jobId);
}
