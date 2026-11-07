package com.hyx.music.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class MusicDtos {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TrackDto {
        private Long id;
        private String title;
        private String artist;
        private Long artistId;
        private String artistAvatarUrl;
        private String album;
        private Long albumId;
        private String coverUrl;
        private String audioUrl;
        private int duration;
        private Integer releaseYear;
        private LocalDate releaseDate;
        private long plays;
        private long likesCount;
        private long commentsCount;
        private long repostsCount;
        private String genre;
        private Long genreId;
        private String mood;
        private Long moodId;
        private String formatLabel;
        private Integer bpm;
        private boolean isInstrumental;
        private String catalogCode;
        private String credits;
        private List<LyricLine> lyrics;
        private String status;
        private String uploadType;
        private Double similarityScore;
        private Long matchedTrackId;
        private String matchedTrackTitle;
        private String moderationNote;
        private boolean hasFingerprint;
        private boolean allowDownload;
        private String demoToken;
        @JsonProperty("isGoPlusOnly")
        private boolean isGoPlusOnly;
        @JsonProperty("isPromoted")
        private boolean isPromoted;
        private boolean monetizationEnabled;
        private String masteringPreset;
        private String distributionStatus;
        private List<String> distributionPlatforms;
        private String isrcCode;
        private List<Map<String, Object>> splitPay;
        private LocalDateTime scheduledPublishAt;
        private boolean quietMode;
        private LocalDateTime createdAt;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AlbumDto {
        private Long id;
        private String title;
        private String artist;
        private Long artistId;
        private String albumType;
        private String coverUrl;
        private Integer releaseYear;
        private LocalDate releaseDate;
        private int trackCount;
        private String genre;
        private String description;
        private boolean isPublished;
        private List<TrackDto> tracks;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ArtistDto {
        private Long id;
        private String name;
        private String username;
        private String avatarUrl;
        private String bannerUrl;
        private String bio;
        private long monthlyListeners;
        private long followers;
        private boolean isVerified;
        private Map<String, String> socialLinks;
        private TrackDto pinnedTrack;
        private List<TrackDto> pinnedTracks;
        private List<AlbumDto> albums;
        private List<TrackDto> tracks;
        private boolean isFollowing;
        private List<String> genres;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PlaylistDto {
        private Long id;
        private String title;
        private String description;
        private String coverUrl;
        private String accentColor;
        private String curator;
        private Long ownerId;
        private int trackCount;
        private long followerCount;
        private boolean isOfficial;
        private boolean isPublic;
        private List<TrackDto> tracks;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CategoryDto {
        private Long id;
        private String type;
        private String code;
        private String name;
        private String vietnameseName;
        private String description;
        private String accentColor;
        private String coverUrl;
        private String iconName;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class BannerDto {
        private Long id;
        private String title;
        private String subtitle;
        private String imageUrl;
        private String targetUrl;
        private int displayOrder;
        private boolean isActive;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CommentDto {
        private Long id;
        private Long trackId;
        private String trackTitle;
        private Long userId;
        private String author;
        private String avatar;
        private String content;
        private Integer atSecond;
        private LocalDateTime createdAt;
        private boolean canDelete;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class NotificationDto {
        private Long id;
        private String title;
        private String message;
        private String type;
        private String linkUrl;
        private boolean isRead;
        private LocalDateTime createdAt;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TransactionDto {
        private Long id;
        private Long userId;
        private String username;
        private String orderCode;
        private String planName;
        private BigDecimal amount;
        private String currency;
        private String paymentMethod;
        private String status;
        private LocalDateTime createdAt;
        private LocalDateTime paidAt;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ModerationReportDto {
        private Long id;
        private Long reporterId;
        private String reporterUsername;
        private Long trackId;
        private String trackTitle;
        private String trackStatus;
        private Long artistId;
        private String artistName;
        private String reason;
        private String evidenceNote;
        private String status;
        private String artistAppealNote;
        private String adminUsername;
        private String adminActionNote;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SupportTicketDto {
        private Long id;
        private Long userId;
        private String username;
        private String userTier;
        private String subject;
        private String category;
        private String message;
        private String priority;
        private String status;
        private String adminReply;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
