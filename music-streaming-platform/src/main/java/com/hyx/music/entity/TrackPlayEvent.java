package com.hyx.music.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "track_play_events",
    indexes = {
        @Index(name = "idx_play_events_track_created", columnList = "track_id, created_at"),
        @Index(name = "idx_play_events_dedup", columnList = "track_id, listener_key, created_at")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrackPlayEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "track_id", nullable = false)
    private Long trackId;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "listener_key", length = 120)
    private String listenerKey;

    @Column(nullable = false, length = 80)
    private String source;

    @Column(nullable = false, length = 80)
    private String region;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.source == null || this.source.isBlank()) {
            this.source = "Sonora Discovery Stream";
        }
        if (this.region == null || this.region.isBlank()) {
            this.region = "Việt Nam";
        }
    }
}
