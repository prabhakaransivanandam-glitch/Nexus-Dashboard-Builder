package com.dashboard.service;

import com.dashboard.dto.AuthDTO.*;
import com.dashboard.model.User;
import com.dashboard.repository.UserRepository;
import com.dashboard.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthService {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email already registered. Please login.");
        }

        User user = new User();
        user.setFirstName(req.getFirstName());
        user.setLastName(req.getLastName());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setPhone(req.getPhone());
        user.setRole("ROLE_USER");
        user.setActive(true);

        User saved = userRepository.save(user);
        String token = jwtUtil.generateToken(saved.getEmail(), saved.getRole(), saved.getId());

        return new AuthResponse(token, saved.getRole(), saved.getEmail(),
                saved.getFirstName(), saved.getLastName(), saved.getId(),
                "Registration successful! Welcome to NexusBoard.");
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password."));

        if (!user.isActive()) {
            throw new RuntimeException("Account is disabled. Contact admin.");
        }

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password.");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole(), user.getId());

        return new AuthResponse(token, user.getRole(), user.getEmail(),
                user.getFirstName(), user.getLastName(), user.getId(),
                "Login successful! Welcome back, " + user.getFirstName() + ".");
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public UserResponse getUserById(Long id) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        return toResponse(u);
    }

    public UserResponse promoteToAdmin(Long id) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        u.setRole("ROLE_ADMIN");
        return toResponse(userRepository.save(u));
    }

    public UserResponse demoteToUser(Long id) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        u.setRole("ROLE_USER");
        return toResponse(userRepository.save(u));
    }

    public UserResponse toggleActive(Long id) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        u.setActive(!u.isActive());
        return toResponse(userRepository.save(u));
    }

    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    private UserResponse toResponse(User u) {
        return new UserResponse(
                u.getId(), u.getFirstName(), u.getLastName(),
                u.getEmail(), u.getPhone(), u.getRole(),
                u.isActive(),
                u.getCreatedAt() != null ? u.getCreatedAt().toString() : ""
        );
    }
}
