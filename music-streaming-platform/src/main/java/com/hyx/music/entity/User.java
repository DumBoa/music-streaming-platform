package com.hyx.music.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 100)
    private String username;

    @Column(unique = true, nullable = false, length = 150)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(name = "full_name", length = 150)
    private String fullName;

    @Column(name = "avatar_url", columnDefinition = "TEXT")
    private String avatarUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Role role = Role.USER;

    @Column(nullable = false)
    @Builder.Default
    private boolean enabled = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // ─── Artist Profile Fields (Consolidated) ─────────────────────────────────
    @Column(name = "stage_name", length = 150)
    private String stageName;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "banner_url", columnDefinition = "TEXT")
    private String bannerUrl;

    @Column(name = "is_verified", nullable = false)
    @Builder.Default
    private boolean isVerified = false;

    @Column(name = "monthly_listeners", nullable = false)
    @Builder.Default
    private long monthlyListeners = 0L;

    @Column(name = "followers_count", nullable = false)
    @Builder.Default
    private long followersCount = 0L;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "social_links", columnDefinition = "jsonb")
    @Builder.Default
    private Map<String, String> socialLinks = new HashMap<>();

    @Column(name = "pinned_track_id")
    private Long pinnedTrackId;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "pinned_track_ids", columnDefinition = "jsonb")
    @Builder.Default
    private List<Long> pinnedTrackIds = new ArrayList<>();

    // ─── Preferences & Subscription Fields (Consolidated) ─────────────────────
    @Column(name = "notify_enabled", nullable = false)
    @Builder.Default
    private boolean notifyEnabled = true;

    @Column(name = "subscription_tier", nullable = false, length = 30)
    @Builder.Default
    private String subscriptionTier = "FREE";

    @Column(name = "subscription_expires_at")
    private LocalDateTime subscriptionExpiresAt;

    @Column(name = "auto_renew", nullable = false)
    @Builder.Default
    private boolean autoRenew = false;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.role == null) {
            this.role = Role.USER;
        }
        if (this.subscriptionTier == null) {
            this.subscriptionTier = "FREE";
        }
        if (this.socialLinks == null) {
            this.socialLinks = new HashMap<>();
        }
        if (this.pinnedTrackIds == null) {
            this.pinnedTrackIds = new ArrayList<>();
        }
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return this.password;
    }

    @Override
    public String getUsername() {
        return this.username;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return this.enabled;
    }
}
