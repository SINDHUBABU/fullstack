package com.artverse.controller;

import com.artverse.dto.AuthResponse;
import com.artverse.dto.LoginRequest;
import com.artverse.dto.RegisterRequest;
import com.artverse.entity.User;
import com.artverse.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> authenticateUser(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest request) {
        User user = authService.register(request);
        return ResponseEntity.ok(Map.of(
                "message", "User registered successfully!",
                "userId", user.getId(),
                "username", user.getUsername()
        ));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required"));
        }
        String otp = authService.forgotPasswordSimulate(email);
        return ResponseEntity.ok(Map.of(
                "message", "OTP sent successfully (Simulated)!",
                "otp", otp
        ));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String newPassword = request.get("newPassword");
        if (email == null || newPassword == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and newPassword are required"));
        }
        authService.resetPasswordSimulate(email, newPassword);
        return ResponseEntity.ok(Map.of("message", "Password reset successfully!"));
    }
}
