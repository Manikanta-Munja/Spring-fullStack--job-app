package com.mani.Job_portal_app.controller;

import com.mani.Job_portal_app.dto.LoginRequest;
import com.mani.Job_portal_app.dto.RegisterRequest;
import com.mani.Job_portal_app.entity.RefreshToken;
import com.mani.Job_portal_app.entity.User;
import com.mani.Job_portal_app.repository.RefreshTokenRepository;
import com.mani.Job_portal_app.repository.UserRepository;
import com.mani.Job_portal_app.service.UserService;
import com.mani.Job_portal_app.util.JwtUtil;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;


import java.time.LocalDateTime;


import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final RefreshTokenRepository refreshTokenRepository;

    @PostMapping("/register")
    public String register(@RequestBody RegisterRequest request) {
        return userService.register(request);
    }

    @PostMapping("/login")
    @Transactional
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        System.out.println("Login endpoint hit");

        // 1️⃣ Authenticate user
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        // 2️⃣ Fetch user
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 3️⃣ Generate tokens
        String accessToken = jwtUtil.generateAccessToken(
                user.getEmail(),
                user.getRole().name()
        );

        String refreshToken = jwtUtil.generateRefreshToken(user.getEmail());

        // 4️⃣ Remove old refresh token
        refreshTokenRepository.deleteByEmail(user.getEmail());

        // 5️⃣ Save new refresh token
        refreshTokenRepository.save(
                RefreshToken.builder()
                        .token(refreshToken)
                        .email(user.getEmail())
                        .expiryDate(LocalDateTime.now().plusDays(7))

                        .build()
        );

        // 6️⃣ Return both tokens and role
        return ResponseEntity.ok(
                Map.of(
                        "accessToken", accessToken,
                        "refreshToken", refreshToken,
                        "role", user.getRole().name()
                )
        );
    }
    @Transactional
    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@RequestBody Map<String, String> request) {

        String requestRefreshToken = request.get("refreshToken");

        RefreshToken storedToken = refreshTokenRepository
                .findByToken(requestRefreshToken)
                .orElseThrow(() -> new RuntimeException("Refresh token not found"));

        // 1️⃣ Check Expiry
        if (storedToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            refreshTokenRepository.delete(storedToken);
            throw new RuntimeException("Refresh token expired");
        }

        // 2️⃣ DELETE OLD TOKEN (Rotation happens here)
        refreshTokenRepository.delete(storedToken);

        // 3️⃣ Generate NEW Refresh Token
        String newRefreshToken = UUID.randomUUID().toString();

        RefreshToken newToken = new RefreshToken();
        newToken.setEmail(storedToken.getEmail());
        newToken.setToken(newRefreshToken);
        newToken.setExpiryDate(LocalDateTime.now().plusDays(7));

        refreshTokenRepository.save(newToken);

        // 4️⃣ Generate NEW Access Token
        User user = userRepository
                .findByEmail(storedToken.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String newAccessToken = jwtUtil.generateAccessToken(
                user.getEmail(),
                user.getRole().name()
        );

        // 5️⃣ Return both tokens and role
        Map<String, String> response = new HashMap<>();
        response.put("accessToken", newAccessToken);
        response.put("refreshToken", newRefreshToken);
        response.put("role", user.getRole().name());

        return ResponseEntity.ok(response);
    }


    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestBody Map<String, String> request) {

        String refreshToken = request.get("refreshToken");

        if (refreshToken == null) {
            return ResponseEntity.badRequest().body("Refresh token missing");
        }

        refreshTokenRepository.findByToken(refreshToken)
                .ifPresent(refreshTokenRepository::delete);

        return ResponseEntity.ok("Logged out successfully");
    }



}
