package com.hyx.music.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserProfileResponse {
    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String avatarUrl;
    private String role;
    private boolean enabled;
    private String stageName;
    private String bio;
    private String bannerUrl;
    @JsonProperty("isVerified")
    private boolean isVerified;
    private long monthlyListeners;
    private long followersCount;
    private Map<String, String> socialLinks;
    private Long pinnedTrackId;
    private List<Long> pinnedTrackIds;
    private boolean notifyEnabled;
    private String subscriptionTier;
    private LocalDateTime subscriptionExpiresAt;
    private boolean autoRenew;
    private LocalDateTime createdAt;
    @Builder.Default
    private long trackCount = 0L;
    @Builder.Default
    private long usedSeconds = 0L;
}
