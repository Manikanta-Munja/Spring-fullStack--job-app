package com.mani.Job_portal_app.dto;

import lombok.Data;

@Data
public class JobRequest {
    private String title;
    private String company;
    private String location;
    private String description;
    private Double salary;
    private String jobType;
}
