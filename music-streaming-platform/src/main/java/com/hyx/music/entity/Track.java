package com.hyx.music.entity;

import com.hyx.music.dto.LyricLine;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Entity
@Table(name = "tracks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Track {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "artist_id", nullable = false)
    private User artist;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "album_id")
    private Album album;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "genre_id")
    private Category genre;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mood_id")
    private Category mood;

    @Column(name = "cover_url", columnDefinition = "TEXT")
    private String coverUrl;

    @Column(name = "audio_url", nullable = false, columnDefinition = "TEXT")
    private String audioUrl;

    @Column(nullable = false)
    @Builder.Default
    private int duration = 0;

    @Column(name = "release_year")
    private Integer releaseYear;

    @Column(name = "release_date")
    private LocalDate releaseDate;

    @Column(name = "format_label", length = 50)
    @Builder.Default
    private String formatLabel = "FLAC 24-bit";

    private Integer bpm;

    @Column(name = "is_instrumental", nullable = false)
    @Builder.Default
    private boolean isInstrumental = false;

    @Column(name = "catalog_code", length = 50)
    private String catalogCode;

    @Column(columnDefinition = "TEXT")
    private String credits;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    @Builder.Default
    private List<LyricLine> lyrics = new ArrayList<>();

    @Column(name = "plays_count", nullable = false)
    @Builder.Default
    private long playsCount = 0L;

    @Column(name = "likes_count", nullable = false)
    @Builder.Default
    private long likesCount = 0L;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "PUBLISHED"; // PUBLISHED | PENDING_REVIEW | HIDDEN | REMOVED

    @Column(name = "upload_type", length = 24)
    @Builder.Default
    private String uploadType = "ORIGINAL"; // ORIGINAL | REMIX | MIXSET | COVER | BEAT | PODCAST

    @Column(name = "audio_fingerprint", columnDefinition = "TEXT")
    private String audioFingerprint;

    @Column(name = "similarity_score")
    private Double similarityScore;

    @Column(name = "matched_track_id")
    private Long matchedTrackId;

    @Column(name = "matched_track_title", length = 250)
    private String matchedTrackTitle;

    @Column(name = "moderation_note", columnDefinition = "TEXT")
    private String moderationNote;

    @Column(name = "allow_download", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean allowDownload = false;

    @Column(name = "demo_token", length = 64)
    private String demoToken;

    @Column(name = "is_go_plus_only", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean isGoPlusOnly = false;

    @Column(name = "is_promoted", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean isPromoted = false;

    @Column(name = "monetization_enabled", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean monetizationEnabled = false;

    @Column(name = "mastering_preset", length = 32)
    @Builder.Default
    private String masteringPreset = "NONE";

    @Column(name = "distribution_status", length = 24)
    @Builder.Default
    private String distributionStatus = "NONE";

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "distribution_platforms", columnDefinition = "jsonb")
    @Builder.Default
    private List<String> distributionPlatforms = new ArrayList<>();

    @Column(name = "isrc_code", length = 32)
    private String isrcCode;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "split_pay", columnDefinition = "jsonb")
    @Builder.Default
    private List<Map<String, Object>> splitPay = new ArrayList<>();

    @Column(name = "scheduled_publish_at")
    private LocalDateTime scheduledPublishAt;

    @Column(name = "quiet_mode", nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean quietMode = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.status == null) {
            this.status = "PUBLISHED";
        }
        if (this.lyrics == null) {
            this.lyrics = new ArrayList<>();
        }
        if (this.demoToken == null || this.demoToken.isBlank()) {
            this.demoToken = java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        }
        if (this.distributionPlatforms == null) {
            this.distributionPlatforms = new ArrayList<>();
        }
        if (this.splitPay == null) {
            this.splitPay = new ArrayList<>();
        }
        if (this.masteringPreset == null) {
            this.masteringPreset = "NONE";
        }
        if (this.distributionStatus == null) {
            this.distributionStatus = "NONE";
        }
    }
}
