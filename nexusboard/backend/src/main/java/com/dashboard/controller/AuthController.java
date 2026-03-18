package com.dashboard.controller;

import com.dashboard.dto.AuthDTO.*;
import com.dashboard.model.User;
import com.dashboard.repository.UserRepository;
import com.dashboard.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired private AuthService authService;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    // ── Public ──────────────────────────────────────────────────
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(req));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        try {
            return ResponseEntity.ok(authService.login(req));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Emergency reset endpoint — resets admin@nexus.com password to Admin@123.
     * Call: POST /api/auth/reset-admin
     * No auth required so you can always recover access.
     */
    @PostMapping("/reset-admin")
    public ResponseEntity<?> resetAdmin() {
        try {
            Optional<User> opt = userRepository.findByEmail("admin@nexus.com");
            User admin;
            if (opt.isPresent()) {
                admin = opt.get();
            } else {
                admin = new User();
                admin.setFirstName("Super");
                admin.setLastName("Admin");
                admin.setEmail("admin@nexus.com");
                admin.setPhone("+1-800-000-0001");
            }
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setRole("ROLE_ADMIN");
            admin.setActive(true);
            userRepository.save(admin);
            return ResponseEntity.ok(Map.of(
                "message", "Admin password reset successfully",
                "email",   "admin@nexus.com",
                "password","Admin@123"
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", e.getMessage()));
        }
    }

    // ── Admin only ───────────────────────────────────────────────
    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(authService.getAllUsers());
    }

    @PutMapping("/users/{id}/promote")
    public ResponseEntity<UserResponse> promote(@PathVariable Long id) {
        return ResponseEntity.ok(authService.promoteToAdmin(id));
    }

    @PutMapping("/users/{id}/demote")
    public ResponseEntity<UserResponse> demote(@PathVariable Long id) {
        return ResponseEntity.ok(authService.demoteToUser(id));
    }

    @PutMapping("/users/{id}/toggle")
    public ResponseEntity<UserResponse> toggle(@PathVariable Long id) {
        return ResponseEntity.ok(authService.toggleActive(id));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String,String>> deleteUser(@PathVariable Long id) {
        authService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User deleted"));
    }
}
