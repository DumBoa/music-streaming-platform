package com.hyx.music.service;

import com.hyx.music.dto.AuthResponse;
import com.hyx.music.dto.LoginRequest;
import com.hyx.music.dto.RegisterRequest;
import com.hyx.music.entity.Role;
import com.hyx.music.entity.User;
import com.hyx.music.repository.UserRepository;
import com.hyx.music.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final SubscriptionService subscriptionService;

    public AuthResponse register(RegisterRequest request) {
        String normalizedUsername = request.getUsername().trim().toLowerCase();
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByUsername(normalizedUsername)) {
            throw new IllegalArgumentException("Tên đăng nhập đã được sử dụng!");
        }
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email đã được đăng ký!");
        }

        User user = User.builder()
                .username(normalizedUsername)
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName() != null && !request.getFullName().isBlank()
                        ? request.getFullName().trim()
                        : normalizedUsername)
                .role(Role.USER)
                .enabled(true)
                .notifyEnabled(true)
                .subscriptionTier("FREE")
                .build();

        User savedUser = userRepository.save(user);
        String jwtToken = jwtService.generateToken(savedUser);

        return toAuthResponse(savedUser, jwtToken);
    }

    public AuthResponse login(LoginRequest request) {
        String identifier = request.getUsernameOrEmail().trim();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(identifier, request.getPassword())
        );

        User user = userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByEmail(identifier))
                .orElseThrow(() -> new IllegalArgumentException("Thông tin đăng nhập không chính xác"));

        user = subscriptionService.syncAndCheckExpiry(user);
        String jwtToken = jwtService.generateToken(user);
        return toAuthResponse(user, jwtToken);
    }

    public AuthResponse toAuthResponse(User user, String token) {
        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .avatarUrl(user.getAvatarUrl())
                .stageName(user.getStageName())
                .role(user.getRole().name())
                .subscriptionTier(user.getSubscriptionTier())
                .build();
    }
}
