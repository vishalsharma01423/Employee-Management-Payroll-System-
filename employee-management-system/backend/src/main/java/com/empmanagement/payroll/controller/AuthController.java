package com.empmanagement.payroll.controller;

import com.empmanagement.payroll.dto.auth.AuthResponse;
import com.empmanagement.payroll.dto.auth.LoginRequest;
import com.empmanagement.payroll.dto.auth.RegisterRequest;
import com.empmanagement.payroll.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * Public registration endpoint. In a real production system you'd likely
     * restrict creating ADMIN/HR accounts to existing admins, but registration
     * is left open here so the app is easy to demo end-to-end.
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
}
