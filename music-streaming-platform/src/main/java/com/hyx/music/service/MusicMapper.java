package com.hyx.music.service;

import com.hyx.music.dto.LyricLine;
import com.hyx.music.dto.MusicDtos.*;
import com.hyx.music.entity.*;
import com.hyx.music.repository.CommentRepository;
import com.hyx.music.repository.PlaylistTrackRepository;
import com.hyx.music.repository.UserInteractionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class MusicMapper {

    private final CommentRepository commentRepository;
    private final PlaylistTrackRepository playlistTrackRepository;
    private final UserInteractionRepository interactionRepository;

    private static final Pattern LRC_LINE_PATTERN = Pattern.compile("\\[(\\d{1,2}):(\\d{2})(?:\\.(\\d{1,3}))?\\](.*)");

    public String displayArtistName(User artist) {
        if (artist == null) return "Unknown Artist";
        if (artist.getRole() != Role.USER && artist.getStageName() != null && !artist.getStageName().isBlank()) {
            return artist.getStageName();
        }
        if (artist.getFullName() != null && !artist.getFullName().isBlank()) {
            return artist.getFullName();
        }
        if (artist.getStageName() != null && !artist.getStageName().isBlank()) {
            return artist.getStageName();
        }
        return artist.getUsername();
    }

    public TrackDto toTrackDto(Track t) {
        if (t == null) return null;
        long commentsCount = commentRepository.countByTrackId(t.getId());
        long repostsCount = interactionRepository.countByTargetTypeAndTargetIdAndActionType("TRACK", t.getId(), "REPOST");
        return toTrackDto(t, commentsCount, repostsCount);
    }

    public List<TrackDto> toTrackDtoList(List<Track> tracks) {
        if (tracks == null || tracks.isEmpty()) {
            return List.of();
        }
        List<Long> trackIds = tracks.stream()
                .map(Track::getId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
        if (trackIds.isEmpty()) {
            return tracks.stream().map(t -> toTrackDto(t, 0L, 0L)).toList();
        }

        Map<Long, Long> commentsMap = toCountMap(commentRepository.countCommentsByTrackIds(trackIds));
        Map<Long, Long> repostsMap = toCountMap(
                interactionRepository.countByTargetTypeAndActionTypeAndTargetIds("TRACK", "REPOST", trackIds)
        );

        return tracks.stream()
                .map(t -> toTrackDto(
                        t,
                        commentsMap.getOrDefault(t.getId(), 0L),
                        repostsMap.getOrDefault(t.getId(), 0L)
                ))
                .toList();
    }

    private Map<Long, Long> toCountMap(List<Object[]> rows) {
        Map<Long, Long> map = new HashMap<>();
        if (rows == null) return map;
        for (Object[] row : rows) {
            if (row[0] instanceof Number id && row[1] instanceof Number cnt) {
                map.put(id.longValue(), cnt.longValue());
            }
        }
        return map;
    }

    private TrackDto toTrackDto(Track t, long commentsCount, long repostsCount) {
        return TrackDto.builder()
                .id(t.getId())
                .title(t.getTitle())
                .artist(displayArtistName(t.getArtist()))
                .artistId(t.getArtist() != null ? t.getArtist().getId() : null)
                .artistAvatarUrl(t.getArtist() != null ? t.getArtist().getAvatarUrl() : null)
                .album(t.getAlbum() != null ? t.getAlbum().getTitle() : "Single")
                .albumId(t.getAlbum() != null ? t.getAlbum().getId() : null)
                .coverUrl(t.getCoverUrl() != null && !t.getCoverUrl().isBlank()
                        ? t.getCoverUrl()
                        : "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop")
                .audioUrl(t.getAudioUrl())
                .duration(t.getDuration())
                .releaseYear(t.getReleaseYear())
                .releaseDate(t.getReleaseDate())
                .plays(t.getPlaysCount())
                .likesCount(t.getLikesCount())
                .commentsCount(commentsCount)
                .repostsCount(repostsCount)
                .genre(t.getGenre() != null ? t.getGenre().getVietnameseName() : "Acoustic")
                .genreId(t.getGenre() != null ? t.getGenre().getId() : null)
                .mood(t.getMood() != null ? t.getMood().getVietnameseName() : "Thư giãn")
                .moodId(t.getMood() != null ? t.getMood().getId() : null)
                .formatLabel(t.getFormatLabel())
                .bpm(t.getBpm())
                .isInstrumental(t.isInstrumental())
                .catalogCode(t.getCatalogCode())
                .credits(t.getCredits())
                .lyrics(t.getLyrics() != null ? t.getLyrics() : List.of())
                .status(t.getStatus())
                .uploadType(t.getUploadType() != null ? t.getUploadType() : "ORIGINAL")
                .similarityScore(t.getSimilarityScore())
                .matchedTrackId(t.getMatchedTrackId())
                .matchedTrackTitle(t.getMatchedTrackTitle())
                .moderationNote(t.getModerationNote())
                .hasFingerprint(t.getAudioFingerprint() != null && !t.getAudioFingerprint().isBlank())
                .allowDownload(t.isAllowDownload())
                .demoToken(t.getDemoToken())
                .isGoPlusOnly(t.isGoPlusOnly())
                .isPromoted(t.isPromoted())
                .monetizationEnabled(t.isMonetizationEnabled())
                .masteringPreset(t.getMasteringPreset() != null ? t.getMasteringPreset() : "NONE")
                .distributionStatus(t.getDistributionStatus() != null ? t.getDistributionStatus() : "NONE")
                .distributionPlatforms(t.getDistributionPlatforms() != null ? t.getDistributionPlatforms() : List.of())
                .isrcCode(t.getIsrcCode())
                .splitPay(t.getSplitPay() != null ? t.getSplitPay() : List.of())
                .scheduledPublishAt(t.getScheduledPublishAt())
                .quietMode(t.isQuietMode())
                .createdAt(t.getCreatedAt())
                .build();
    }

    public AlbumDto toAlbumDto(Album a, List<Track> tracks) {
        List<TrackDto> trackDtos = toTrackDtoList(tracks);
        return AlbumDto.builder()
                .id(a.getId())
                .title(a.getTitle())
                .artist(displayArtistName(a.getArtist()))
                .artistId(a.getArtist() != null ? a.getArtist().getId() : null)
                .albumType(a.getAlbumType())
                .coverUrl(a.getCoverUrl() != null && !a.getCoverUrl().isBlank()
                        ? a.getCoverUrl()
                        : "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop")
                .releaseYear(a.getReleaseYear())
                .releaseDate(a.getReleaseDate())
                .trackCount(trackDtos.size())
                .genre(a.getGenreName())
                .description(a.getDescription())
                .isPublished(a.isPublished())
                .tracks(trackDtos)
                .build();
    }

    public PlaylistDto toPlaylistDto(Playlist p, boolean includeTracks) {
        List<PlaylistTrack> pts = playlistTrackRepository.findByPlaylistIdOrderByPositionAsc(p.getId());
        List<TrackDto> trackDtos = includeTracks
                ? toTrackDtoList(pts.stream().map(PlaylistTrack::getTrack).toList())
                : List.of();
        return PlaylistDto.builder()
                .id(p.getId())
                .title(p.getTitle())
                .description(p.getDescription())
                .coverUrl(p.getCoverUrl() != null && !p.getCoverUrl().isBlank()
                        ? p.getCoverUrl()
                        : "https://images.unsplash.com/photo-1483412033650-1015ddeb83d1?q=80&w=600&auto=format&fit=crop")
                .accentColor(p.getAccentColor())
                .curator(p.isOfficial() ? "Sonora Editorial" : displayArtistName(p.getOwner()))
                .ownerId(p.getOwner() != null ? p.getOwner().getId() : null)
                .trackCount(pts.size())
                .followerCount(p.getFollowersCount())
                .isOfficial(p.isOfficial())
                .isPublic(p.isPublic())
                .tracks(trackDtos)
                .build();
    }

    public CategoryDto toCategoryDto(Category c) {
        return CategoryDto.builder()
                .id(c.getId())
                .type(c.getType())
                .code(c.getCode())
                .name(c.getName())
                .vietnameseName(c.getVietnameseName())
                .description(c.getDescription())
                .accentColor(c.getAccentColor())
                .coverUrl(c.getCoverUrl())
                .iconName(c.getIconName())
                .build();
    }

    public BannerDto toBannerDto(Banner b) {
        return BannerDto.builder()
                .id(b.getId())
                .title(b.getTitle())
                .subtitle(b.getSubtitle())
                .imageUrl(b.getImageUrl())
                .targetUrl(b.getTargetUrl())
                .displayOrder(b.getDisplayOrder())
                .isActive(b.isActive())
                .build();
    }

    public CommentDto toCommentDto(Comment c, User viewer) {
        boolean canDelete = false;
        if (viewer != null) {
            boolean isOwner = c.getUser() != null && c.getUser().getId().equals(viewer.getId());
            boolean isTrackArtist = c.getTrack() != null && c.getTrack().getArtist() != null
                    && c.getTrack().getArtist().getId().equals(viewer.getId());
            boolean isAdmin = viewer.getRole() == Role.ADMIN;
            canDelete = isOwner || isTrackArtist || isAdmin;
        }
        return CommentDto.builder()
                .id(c.getId())
                .trackId(c.getTrack().getId())
                .trackTitle(c.getTrack().getTitle())
                .userId(c.getUser().getId())
                .author(displayArtistName(c.getUser()))
                .avatar(c.getUser().getAvatarUrl() != null && !c.getUser().getAvatarUrl().isBlank()
                        ? c.getUser().getAvatarUrl()
                        : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop")
                .content(c.getContent())
                .atSecond(c.getAtSecond())
                .createdAt(c.getCreatedAt())
                .canDelete(canDelete)
                .build();
    }

    public TransactionDto toTransactionDto(Transaction tx) {
        return TransactionDto.builder()
                .id(tx.getId())
                .userId(tx.getUser().getId())
                .username(tx.getUser().getUsername())
                .orderCode(tx.getOrderCode())
                .planName(tx.getPlanName())
                .amount(tx.getAmount())
                .currency(tx.getCurrency())
                .paymentMethod(tx.getPaymentMethod())
                .status(tx.getStatus())
                .createdAt(tx.getCreatedAt())
                .paidAt(tx.getPaidAt())
                .build();
    }

    public ModerationReportDto toReportDto(ModerationReport r) {
        return ModerationReportDto.builder()
                .id(r.getId())
                .reporterId(r.getReporter().getId())
                .reporterUsername(r.getReporter().getUsername())
                .trackId(r.getTrack() != null ? r.getTrack().getId() : null)
                .trackTitle(r.getTrack() != null ? r.getTrack().getTitle() : null)
                .trackStatus(r.getTrack() != null ? r.getTrack().getStatus() : null)
                .artistId(r.getTargetUser() != null ? r.getTargetUser().getId() : null)
                .artistName(r.getTargetUser() != null ? displayArtistName(r.getTargetUser()) : null)
                .reason(r.getReason())
                .evidenceNote(r.getEvidenceNote())
                .status(r.getStatus())
                .artistAppealNote(r.getArtistAppealNote())
                .adminUsername(r.getAdmin() != null ? r.getAdmin().getUsername() : null)
                .adminActionNote(r.getAdminActionNote())
                .createdAt(r.getCreatedAt())
                .updatedAt(r.getUpdatedAt())
                .build();
    }

    public SupportTicketDto toSupportTicketDto(SupportTicket t) {
        return SupportTicketDto.builder()
                .id(t.getId())
                .userId(t.getUser().getId())
                .username(t.getUser().getUsername())
                .userTier(t.getUser().getSubscriptionTier())
                .subject(t.getSubject())
                .category(t.getCategory())
                .message(t.getMessage())
                .priority(t.getPriority())
                .status(t.getStatus())
                .adminReply(t.getAdminReply())
                .createdAt(t.getCreatedAt())
                .updatedAt(t.getUpdatedAt())
                .build();
    }

    /**
     * Parses LRC text ([mm:ss.xx] line) or plain lines into synced LyricLine entries.
     */
    public List<LyricLine> parseLyricsText(String rawText) {
        if (rawText == null || rawText.isBlank()) return List.of();
        List<LyricLine> result = new ArrayList<>();
        String[] lines = rawText.split("\\r?\\n");
        double fallbackTime = 0;
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) continue;
            Matcher m = LRC_LINE_PATTERN.matcher(trimmed);
            if (m.matches()) {
                int mins = Integer.parseInt(m.group(1));
                int secs = Integer.parseInt(m.group(2));
                String msStr = m.group(3);
                double frac = 0;
                if (msStr != null && !msStr.isEmpty()) {
                    frac = Double.parseDouble("0." + msStr);
                }
                double time = mins * 60.0 + secs + frac;
                String text = m.group(4).trim();
                if (!text.isEmpty()) {
                    result.add(new LyricLine(Math.round(time * 100.0) / 100.0, text));
                }
            } else if (!trimmed.startsWith("[")) {
                result.add(new LyricLine(fallbackTime, trimmed));
                fallbackTime += 5;
            }
        }
        return result;
    }
}
