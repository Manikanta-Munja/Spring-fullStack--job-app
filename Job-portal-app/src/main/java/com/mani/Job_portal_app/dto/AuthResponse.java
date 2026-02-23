package com.mani.Job_portal_app.dto;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String role
) {}
