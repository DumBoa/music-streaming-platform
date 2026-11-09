package com.hyx.music.service;

import com.hyx.music.dto.ChangePasswordRequest;
import com.hyx.music.dto.UpdateProfileRequest;
import com.hyx.music.dto.UserProfileResponse;
import com.hyx.music.entity.Role;
import com.hyx.music.entity.User;
import com.hyx.music.exception.ResourceNotFoundException;
import com.hyx.music.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User getByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng."));
    }

    public UserProfileResponse getProfile(String username) {
        return toProfileResponse(getByUsername(username));
    }

    @Transactional
    public UserProfileResponse updateProfile(String username, UpdateProfileRequest request) {
        User user = getByUsername(username);
        String prevFullName = user.getFullName();
        String prevStageName = user.getStageName();

        if (request.getFullName() != null) {
            String trimmedFull = request.getFullName().trim();
            user.setFullName(trimmedFull);
            if (request.getStageName() == null && !trimmedFull.isEmpty()) {
                boolean shouldSyncStage = user.getRole() == Role.USER
                        || prevStageName == null
                        || prevStageName.isBlank()
                        || prevStageName.equals(prevFullName)
                        || prevStageName.equals(user.getUsername());
                if (shouldSyncStage) {
                    user.setStageName(trimmedFull);
                }
            }
        }
        if (request.getAvatarUrl() != null) {
            user.setAvatarUrl(request.getAvatarUrl().trim());
        }
        if (request.getBio() != null) {
            user.setBio(request.getBio().trim());
        }
        if (request.getStageName() != null) {
            String trimmedStage = request.getStageName().trim();
            user.setStageName(trimmedStage);
            if (request.getFullName() == null && !trimmedStage.isEmpty()) {
                boolean shouldSyncFull = prevFullName == null
                        || prevFullName.isBlank()
                        || prevFullName.equals(prevStageName)
                        || prevFullName.equals(user.getUsername());
                if (shouldSyncFull) {
                    user.setFullName(trimmedStage);
                }
            }
        }
        if (request.getBannerUrl() != null) {
            user.setBannerUrl(request.getBannerUrl().trim());
        }
        if (request.getSocialLinks() != null) {
            user.setSocialLinks(request.getSocialLinks());
        }
        if (request.getNotifyEnabled() != null) {
            user.setNotifyEnabled(request.getNotifyEnabled());
        }
        return toProfileResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(String username, ChangePasswordRequest request) {
        User user = getByUsername(username);
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Mật khẩu hiện tại không chính xác.");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public UserProfileResponse toProfileResponse(User user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .avatarUrl(user.getAvatarUrl())
                .role(user.getRole().name())
                .enabled(user.isEnabled())
                .stageName(user.getStageName())
                .bio(user.getBio())
                .bannerUrl(user.getBannerUrl())
                .isVerified(user.isVerified())
                .monthlyListeners(user.getMonthlyListeners())
                .followersCount(user.getFollowersCount())
                .socialLinks(user.getSocialLinks())
                .pinnedTrackId(user.getPinnedTrackId())
                .pinnedTrackIds(user.getPinnedTrackIds())
                .notifyEnabled(user.isNotifyEnabled())
                .subscriptionTier(user.getSubscriptionTier())
                .subscriptionExpiresAt(user.getSubscriptionExpiresAt())
                .autoRenew(user.isAutoRenew())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
