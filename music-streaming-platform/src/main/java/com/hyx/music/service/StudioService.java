package com.hyx.music.service;

import com.hyx.music.dto.LyricLine;
import com.hyx.music.dto.MusicDtos.*;
import com.hyx.music.entity.*;
import com.hyx.music.exception.ResourceNotFoundException;
import com.hyx.music.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
@RequiredArgsConstructor
public class StudioService {

    private final UserService userService;
    private final UserRepository userRepository;
    private final TrackRepository trackRepository;
    private final AlbumRepository albumRepository;
    private final CategoryRepository categoryRepository;
    private final CommentRepository commentRepository;
    private final ModerationReportRepository reportRepository;
    private final UserInteractionRepository interactionRepository;
    private final TrackPlayEventRepository playEventRepository;
    private final PlaylistRepository playlistRepository;
    private final SupportTicketRepository supportTicketRepository;
    private final NotificationService notificationService;
    private final AudioFingerprintService audioFingerprintService;
    private final TrackCleanupService trackCleanupService;
    private final SubscriptionService subscriptionService;
    private final MusicMapper mapper;

    private static final long FREE_USER_MAX_SECONDS = 3600L; // 1 giờ = 3600 giây
    private static final Set<String> CREATIVE_UPLOAD_TYPES = Set.of("REMIX", "MIXSET", "COVER", "BEAT", "PODCAST");

    @Scheduled(fixedRate = 30000)
    @Transactional
    public void publishDueScheduledTracks() {
        List<Track> due = trackRepository.findByStatusAndScheduledPublishAtLessThanEqual(
                "SCHEDULED", LocalDateTime.now(ZoneOffset.UTC)
        );
        for (Track t : due) {
            t.setStatus("PUBLISHED");
            trackRepository.save(t);
            if (t.getArtist() != null) {
                notificationService.notifyUser(
                        t.getArtist(),
                        "Tác phẩm hẹn giờ đã tự động phát hành",
                        "\"" + t.getTitle() + "\" đã đến lịch phát hành và vừa được mở công khai!",
                        "NEW_TRACK",
                        "/track/" + t.getId()
                );
            }
        }
    }

    @Transactional
    public Map<String, Object> getDashboard(String username) {
        publishDueScheduledTracks();
        User artist = subscriptionService.syncAndCheckExpiry(userService.getByUsername(username));
        if ((artist.getPinnedTrackIds() == null || artist.getPinnedTrackIds().isEmpty()) && artist.getPinnedTrackId() != null) {
            artist.setPinnedTrackIds(new ArrayList<>(List.of(artist.getPinnedTrackId())));
            userRepository.save(artist);
        }
        List<Track> myTracks = trackRepository.findByArtistIdOrderByCreatedAtDesc(artist.getId());
        for (Track t : myTracks) {
            if (t.getDemoToken() == null || t.getDemoToken().isBlank()) {
                t.setDemoToken(UUID.randomUUID().toString().replace("-", "").substring(0, 16));
                trackRepository.save(t);
            }
        }
        List<Album> myAlbums = albumRepository.findByArtistIdOrderByCreatedAtDesc(artist.getId());
        List<PlaylistDto> myPlaylists = playlistRepository.findByOwnerIdOrderByUpdatedAtDesc(artist.getId())
                .stream().map(p -> mapper.toPlaylistDto(p, false)).toList();
        List<CommentDto> comments = commentRepository.findByTrackArtistIdOrderByCreatedAtDesc(artist.getId())
                .stream().map(c -> mapper.toCommentDto(c, artist)).toList();
        List<ModerationReportDto> reports = reportRepository.findByTargetUserIdOrderByUpdatedAtDesc(artist.getId())
                .stream().map(mapper::toReportDto).toList();
        List<CategoryDto> categories = categoryRepository.findAll()
                .stream().map(mapper::toCategoryDto).toList();

        List<UserInteraction> followInteractions = interactionRepository
                .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(artist.getId(), "FOLLOW", "ARTIST");
        List<ArtistDto> followingArtists = followInteractions.stream()
                .limit(6)
                .map(ui -> userRepository.findById(ui.getTargetId()).orElse(null))
                .filter(Objects::nonNull)
                .map(a -> ArtistDto.builder()
                        .id(a.getId())
                        .name(mapper.displayArtistName(a))
                        .username(a.getUsername())
                        .avatarUrl(a.getAvatarUrl())
                        .followers(a.getFollowersCount())
                        .isVerified(a.isVerified())
                        .isFollowing(true)
                        .build())
                .toList();

        List<TrackDto> likedTracks = mapper.toTrackDtoList(
                interactionRepository
                        .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(artist.getId(), "LIKE", "TRACK")
                        .stream()
                        .limit(12)
                        .map(ui -> trackRepository.findById(ui.getTargetId()).orElse(null))
                        .filter(t -> t != null && !"REMOVED".equals(t.getStatus()))
                        .toList()
        );

        List<TrackDto> repostedTracks = mapper.toTrackDtoList(
                interactionRepository
                        .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(artist.getId(), "REPOST", "TRACK")
                        .stream()
                        .map(ui -> trackRepository.findById(ui.getTargetId()).orElse(null))
                        .filter(t -> t != null && "PUBLISHED".equals(t.getStatus()))
                        .toList()
        );

        long totalPlays = myTracks.stream().mapToLong(Track::getPlaysCount).sum();
        long totalLikes = myTracks.stream().mapToLong(Track::getLikesCount).sum();
        long totalReposts = myTracks.stream()
                .mapToLong(t -> interactionRepository.countByTargetTypeAndTargetIdAndActionType("TRACK", t.getId(), "REPOST"))
                .sum();
        long estimatedRevenueVnd = myTracks.stream()
                .filter(Track::isMonetizationEnabled)
                .mapToLong(t -> t.getPlaysCount() * 45L
                        + interactionRepository.countByTargetTypeAndTargetIdAndActionType("TRACK", t.getId(), "REPOST") * 150L)
                .sum();
        long monetizedCount = myTracks.stream().filter(Track::isMonetizationEnabled).count();
        long promotedCount = myTracks.stream().filter(Track::isPromoted).count();
        long distributedCount = myTracks.stream().filter(t -> "DISTRIBUTED".equals(t.getDistributionStatus())).count();
        long masteredCount = myTracks.stream().filter(t -> t.getMasteringPreset() != null && !"NONE".equals(t.getMasteringPreset())).count();
        long scheduledCount = myTracks.stream().filter(t -> "SCHEDULED".equals(t.getStatus())).count();
        long quietCount = myTracks.stream().filter(Track::isQuietMode).count();
        long totalDurationSec = myTracks.stream().mapToLong(Track::getDuration).sum();
        boolean isUnlimited = isArtistPro(artist);
        List<SupportTicketDto> supportTickets = supportTicketRepository.findByUserIdOrderByUpdatedAtDesc(artist.getId())
                .stream().map(mapper::toSupportTicketDto).toList();

        // Top Listeners interacting with artist's tracks
        Map<Long, Map<String, Object>> fanMap = new LinkedHashMap<>();
        for (CommentDto c : comments) {
            if (c.getUserId() == null) continue;
            Map<String, Object> row = fanMap.computeIfAbsent(c.getUserId(), k -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("userId", c.getUserId());
                m.put("name", c.getAuthor());
                m.put("avatar", c.getAvatar());
                m.put("interactions", 0);
                return m;
            });
            row.put("interactions", ((Number) row.get("interactions")).intValue() + 1);
        }
        List<Map<String, Object>> topListeners = fanMap.values().stream()
                .sorted((a, b) -> Integer.compare(((Number) b.get("interactions")).intValue(), ((Number) a.get("interactions")).intValue()))
                .limit(5)
                .toList();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("plays", totalPlays);
        stats.put("likes", totalLikes);
        stats.put("reposts", totalReposts);
        stats.put("estimatedRevenueVnd", estimatedRevenueVnd);
        stats.put("monetizedTracksCount", monetizedCount);
        stats.put("promotedTracksCount", promotedCount);
        stats.put("distributedTracksCount", distributedCount);
        stats.put("masteredTracksCount", masteredCount);
        stats.put("scheduledTracksCount", scheduledCount);
        stats.put("quietTracksCount", quietCount);
        stats.put("comments", comments.size());
        stats.put("trackCount", myTracks.size());
        stats.put("totalFollowers", artist.getFollowersCount());
        stats.put("followingCount", followInteractions.size());
        stats.put("monthlyListeners", artist.getMonthlyListeners());
        stats.put("usedSeconds", totalDurationSec);
        stats.put("maxSeconds", isUnlimited ? -1 : FREE_USER_MAX_SECONDS);
        stats.put("isUnlimited", isUnlimited);
        stats.put("usedHours", Math.round((totalDurationSec / 3600.0) * 100.0) / 100.0);
        stats.put("maxHours", isUnlimited ? 999 : 1);
        stats.put("pinnedTrackId", artist.getPinnedTrackId());
        stats.put("pinnedTrackIds", artist.getPinnedTrackIds() != null ? artist.getPinnedTrackIds() : List.of());

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("stats", stats);
        res.put("tracks", mapper.toTrackDtoList(myTracks));
        res.put("albums", myAlbums.stream()
                .map(a -> mapper.toAlbumDto(a, trackRepository.findByAlbumIdAndStatusOrderByIdAsc(a.getId(), "PUBLISHED")))
                .toList());
        res.put("playlists", myPlaylists);
        res.put("likedTracks", likedTracks);
        res.put("repostedTracks", repostedTracks);
        res.put("followingArtists", followingArtists);
        res.put("comments", comments);
        res.put("reports", reports);
        res.put("supportTickets", supportTickets);
        res.put("topListeners", topListeners);
        res.put("insights", buildCatalogInsights(myTracks, 30));
        res.put("categories", categories);
        res.put("profile", userService.toProfileResponse(artist));
        return res;
    }

    @Transactional
    public TrackDto createTrack(String username, Map<String, Object> body) {
        User artist = subscriptionService.syncAndCheckExpiry(userService.getByUsername(username));
        String title = str(body.get("title"));
        String audioUrl = str(body.get("audioUrl"));
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Tên bài hát không được để trống.");
        }
        if (audioUrl == null || audioUrl.isBlank()) {
            audioUrl = "https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg";
        }

        Category genre = parseCategory(body.get("genreId"));
        Category mood = parseCategory(body.get("moodId"));
        boolean isUnlimited = isArtistPro(artist);
        Album album = isUnlimited ? parseAlbum(body.get("albumId"), artist) : null;
        List<LyricLine> lyrics = mapper.parseLyricsText(str(body.get("lyricsText")));

        int duration;
        try {
            duration = body.get("duration") != null ? Integer.parseInt(String.valueOf(body.get("duration"))) : 180;
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException("Thời lượng bài hát không hợp lệ.");
        }
        if (duration <= 0) {
            throw new IllegalArgumentException("Thời lượng bài hát phải lớn hơn 0 giây.");
        }

        Integer bpm = body.get("bpm") != null && !String.valueOf(body.get("bpm")).isBlank()
                ? Integer.parseInt(String.valueOf(body.get("bpm"))) : 90;
        boolean isPublic = body.get("isPublic") == null || Boolean.parseBoolean(String.valueOf(body.get("isPublic")));
        String uploadType = body.get("uploadType") != null && !String.valueOf(body.get("uploadType")).isBlank()
                ? String.valueOf(body.get("uploadType")).trim().toUpperCase()
                : "ORIGINAL";
        if (!"ORIGINAL".equals(uploadType) && !CREATIVE_UPLOAD_TYPES.contains(uploadType)) {
            uploadType = "ORIGINAL";
        }

        // Chromaprint Audio Fingerprint & SoundCloud-style Moderation Policy
        AudioFingerprintService.FingerprintScanResult scan = audioFingerprintService.analyzeAndMatch(audioUrl.trim(), null);
        if (scan.detectedDuration() > 0) {
            duration = scan.detectedDuration();
        }
        if (!isUnlimited) {
            long usedSec = trackRepository.findByArtistIdOrderByCreatedAtDesc(artist.getId())
                    .stream().mapToLong(Track::getDuration).sum();
            if (usedSec + duration > FREE_USER_MAX_SECONDS) {
                long remainMin = Math.max(0, (FREE_USER_MAX_SECONDS - usedSec) / 60);
                throw new IllegalArgumentException(
                        "Tài khoản thường chỉ được đăng tối đa 60 phút nhạc (1 tiếng). Bạn còn "
                                + remainMin + " phút. Hãy nâng cấp Artist Pro để đăng không giới hạn!"
                );
            }
        }
        Track matchedTrack = scan.matchedTrack();
        double sim = scan.similarityPercent();

        String status = isPublic ? "PUBLISHED" : "HIDDEN";
        String moderationNote;
        Long matchedTrackId = null;
        String matchedTrackTitle = null;
        boolean createAutoReport = false;

        if (matchedTrack != null && "REMOVED".equals(matchedTrack.getStatus()) && sim >= 85.0) {
            throw new IllegalArgumentException(
                    "Bản thu bị từ chối tự động bởi Chromaprint: khớp " + sim
                            + "% với tác phẩm vi phạm đã bị gỡ (\"" + matchedTrack.getTitle() + "\")."
            );
        }

        boolean sameCreator = matchedTrack != null
                && matchedTrack.getArtist() != null
                && matchedTrack.getArtist().getId().equals(artist.getId());

        if (matchedTrack != null && sim >= 50.0) {
            matchedTrackId = matchedTrack.getId();
            matchedTrackTitle = matchedTrack.getTitle() + " — " + mapper.displayArtistName(matchedTrack.getArtist());
        }

        if (sameCreator && sim >= 55.0) {
            moderationNote = "Chromaprint: Tương đồng " + sim + "% với tác phẩm khác của chính bạn (\""
                    + matchedTrack.getTitle() + "\") — Cho phép phát hành.";
        } else if (CREATIVE_UPLOAD_TYPES.contains(uploadType)) {
            if (matchedTrack != null && sim >= 55.0) {
                moderationNote = "Chromaprint (" + uploadType + "): Phát hiện đoạn trùng " + sim + "% với \""
                        + matchedTrack.getTitle() + "\" — Cho phép đăng theo quy chế sáng tạo SoundCloud.";
            } else {
                moderationNote = scan.serializedFingerprint() != null
                        ? "Chromaprint (" + uploadType + "): Đã xác minh hợp lệ (Độ trùng tối đa " + sim + "%)."
                        : "Đã đăng (" + uploadType + ") — Không tạo vân tay cho URL ngoài.";
            }
        } else if (matchedTrack != null && sim >= 88.0) {
            status = "PENDING_REVIEW";
            createAutoReport = true;
            moderationNote = "Chromaprint giữ lại chờ duyệt: Đăng dạng ORIGINAL nhưng khớp " + sim
                    + "% với \"" + matchedTrack.getTitle() + "\" của " + mapper.displayArtistName(matchedTrack.getArtist()) + ".";
        } else if (matchedTrack != null && sim >= 55.0) {
            moderationNote = "Chromaprint cảnh báo nhẹ: Khớp " + sim + "% đoạn âm thanh với \""
                    + matchedTrack.getTitle() + "\" — Đã cho đăng & lưu log đối chiếu.";
        } else {
            moderationNote = scan.serializedFingerprint() != null
                    ? "Chromaprint: Đã xác minh an toàn (Độ trùng tối đa " + sim + "%)."
                    : "Đã đăng — Chưa quét được vân tay âm thanh (URL ngoài hoặc thiếu audio cục bộ).";
        }

        Track track = Track.builder()
                .title(title.trim())
                .artist(artist)
                .album(album)
                .genre(genre)
                .mood(mood)
                .coverUrl(str(body.get("coverUrl")))
                .audioUrl(audioUrl.trim())
                .duration(duration)
                .releaseYear(LocalDate.now().getYear())
                .releaseDate(LocalDate.now())
                .formatLabel(str(body.get("formatLabel")) != null ? str(body.get("formatLabel")) : "FLAC 24-bit / 96kHz")
                .bpm(bpm)
                .isInstrumental(Boolean.parseBoolean(String.valueOf(body.getOrDefault("isInstrumental", false))))
                .catalogCode("SNR-" + LocalDate.now().getYear() + "-" + (trackRepository.count() + 10))
                .credits(str(body.get("credits")))
                .lyrics(lyrics)
                .status(status)
                .uploadType(uploadType)
                .audioFingerprint(scan.serializedFingerprint())
                .similarityScore(matchedTrack != null ? sim : null)
                .matchedTrackId(matchedTrackId)
                .matchedTrackTitle(matchedTrackTitle)
                .moderationNote(moderationNote)
                .allowDownload(Boolean.parseBoolean(String.valueOf(body.getOrDefault("allowDownload", false))))
                .isGoPlusOnly(isUnlimited && Boolean.parseBoolean(String.valueOf(body.getOrDefault("isGoPlusOnly", false))))
                .isPromoted(isUnlimited && Boolean.parseBoolean(String.valueOf(body.getOrDefault("isPromoted", false))))
                .monetizationEnabled(isUnlimited && Boolean.parseBoolean(String.valueOf(body.getOrDefault("monetizationEnabled", false))))
                .masteringPreset(isUnlimited && body.get("masteringPreset") != null ? str(body.get("masteringPreset")).toUpperCase() : "NONE")
                .quietMode(isUnlimited && Boolean.parseBoolean(String.valueOf(body.getOrDefault("quietMode", false))))
                .scheduledPublishAt(isUnlimited ? parseScheduleDate(body.get("scheduledPublishAt")) : null)
                .demoToken(UUID.randomUUID().toString().replace("-", "").substring(0, 16))
                .build();
        if (track.getScheduledPublishAt() != null && track.getScheduledPublishAt().isAfter(LocalDateTime.now(ZoneOffset.UTC))
                && !"PENDING_REVIEW".equals(track.getStatus())) {
            track.setStatus("SCHEDULED");
        }
        track = trackRepository.save(track);

        if (scan.rawFingerprint() != null && scan.rawFingerprint().length > 0) {
            audioFingerprintService.saveBuckets(track.getId(), scan.rawFingerprint());
        }

        if (createAutoReport && matchedTrack != null) {
            User reporter = matchedTrack.getArtist() != null ? matchedTrack.getArtist() : artist;
            reportRepository.save(ModerationReport.builder()
                    .reporter(reporter)
                    .track(track)
                    .targetUser(artist)
                    .reason("[AUTO CHROMAPRINT] Đăng ORIGINAL trùng " + sim + "% với \"" + matchedTrack.getTitle() + "\"")
                    .evidenceNote(moderationNote)
                    .status("PENDING")
                    .build());

            for (User admin : userRepository.findByRole(Role.ADMIN)) {
                notificationService.notifyUser(
                        admin,
                        "Chromaprint giữ lại 1 bài hát chờ duyệt",
                        "\"" + track.getTitle() + "\" khớp " + sim + "% với \"" + matchedTrack.getTitle() + "\".",
                        "MODERATION",
                        "/admin"
                );
            }
            notificationService.notifyUser(
                    artist,
                    "Bài hát đang chờ Admin kiểm duyệt bản quyền",
                    "\"" + track.getTitle() + "\" khớp " + sim + "% với \"" + matchedTrack.getTitle()
                            + "\". Admin sẽ xem xét hoặc bạn có thể đổi sang nhãn Remix/Cover.",
                    "MODERATION",
                    "/studio/analytics"
            );
        }

        if ("PUBLISHED".equals(track.getStatus())) {
            List<UserInteraction> followers = interactionRepository
                    .findByTargetTypeAndTargetIdAndActionType("ARTIST", artist.getId(), "FOLLOW");
            for (UserInteraction ui : followers) {
                notificationService.notifyUser(
                        ui.getUser(),
                        "Tác phẩm mới từ " + mapper.displayArtistName(artist),
                        mapper.displayArtistName(artist) + " vừa phát hành \"" + track.getTitle() + "\".",
                        "NEW_TRACK",
                        "/track/" + track.getId()
                );
            }
        }

        return mapper.toTrackDto(track);
    }

    public boolean isArtistPro(User user) {
        return subscriptionService.isArtistPro(user);
    }

    @Transactional
    public void requireArtistPro(String username, String featureName) {
        User user = subscriptionService.syncAndCheckExpiry(userService.getByUsername(username));
        requireArtistPro(user, featureName);
    }

    private void requireArtistPro(User user, String featureName) {
        subscriptionService.syncAndCheckExpiry(user);
        if (!isArtistPro(user)) {
            throw new AccessDeniedException(
                    "Tính năng \"" + featureName + "\" chỉ dành cho Artist Pro. Vui lòng nâng cấp để mở khóa!"
            );
        }
    }

    @Transactional
    public TrackDto updateTrack(String username, Long trackId, Map<String, Object> body) {
        User artist = userService.getByUsername(username);
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        if (!track.getArtist().getId().equals(artist.getId()) && artist.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền chỉnh sửa bài hát này.");
        }
        if (body.get("title") != null && !str(body.get("title")).isBlank()) {
            track.setTitle(str(body.get("title")).trim());
        }
        if (body.get("coverUrl") != null) track.setCoverUrl(str(body.get("coverUrl")));
        if (body.get("credits") != null) track.setCredits(str(body.get("credits")));
        if (body.get("formatLabel") != null) track.setFormatLabel(str(body.get("formatLabel")));
        if (body.get("genreId") != null) track.setGenre(parseCategory(body.get("genreId")));
        if (body.get("moodId") != null) track.setMood(parseCategory(body.get("moodId")));
        if (body.get("albumId") != null && isArtistPro(artist)) track.setAlbum(parseAlbum(body.get("albumId"), artist));
        if (body.get("allowDownload") != null) {
            track.setAllowDownload(Boolean.parseBoolean(String.valueOf(body.get("allowDownload"))));
        }
        if (isArtistPro(artist)) {
            if (body.get("isGoPlusOnly") != null) {
                track.setGoPlusOnly(Boolean.parseBoolean(String.valueOf(body.get("isGoPlusOnly"))));
            }
            if (body.get("quietMode") != null) {
                track.setQuietMode(Boolean.parseBoolean(String.valueOf(body.get("quietMode"))));
            }
            if (body.get("masteringPreset") != null && !str(body.get("masteringPreset")).isBlank()) {
                track.setMasteringPreset(str(body.get("masteringPreset")).toUpperCase());
            }
            if (body.containsKey("scheduledPublishAt")) {
                LocalDateTime sched = parseScheduleDate(body.get("scheduledPublishAt"));
                track.setScheduledPublishAt(sched);
                if (sched != null && sched.isAfter(LocalDateTime.now(ZoneOffset.UTC))
                        && !"REMOVED".equals(track.getStatus())
                        && !"PENDING_REVIEW".equals(track.getStatus())) {
                    track.setStatus("SCHEDULED");
                }
            }
        }
        if (body.get("lyricsText") != null) {
            track.setLyrics(mapper.parseLyricsText(str(body.get("lyricsText"))));
        }
        if (body.get("isPublic") != null
                && !"REMOVED".equals(track.getStatus())
                && !"PENDING_REVIEW".equals(track.getStatus())
                && !"SCHEDULED".equals(track.getStatus())) {
            boolean pub = Boolean.parseBoolean(String.valueOf(body.get("isPublic")));
            track.setStatus(pub ? "PUBLISHED" : "HIDDEN");
        }
        if (track.getDemoToken() == null || track.getDemoToken().isBlank()) {
            track.setDemoToken(UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        }
        return mapper.toTrackDto(trackRepository.save(track));
    }

    @Transactional
    public TrackDto toggleVisibility(String username, Long trackId) {
        User artist = userService.getByUsername(username);
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        if (!track.getArtist().getId().equals(artist.getId()) && artist.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền thao tác bài hát này.");
        }
        if ("REMOVED".equals(track.getStatus())) {
            throw new IllegalArgumentException("Bài hát đang bị Admin gỡ do vi phạm. Vui lòng gửi khiếu nại.");
        }
        if ("PENDING_REVIEW".equals(track.getStatus())) {
            throw new IllegalArgumentException("Bài hát đang chờ Admin kiểm duyệt Chromaprint, chưa thể tự công khai.");
        }
        track.setStatus("PUBLISHED".equals(track.getStatus()) ? "HIDDEN" : "PUBLISHED");
        if (track.getDemoToken() == null || track.getDemoToken().isBlank()) {
            track.setDemoToken(UUID.randomUUID().toString().replace("-", "").substring(0, 16));
        }
        return mapper.toTrackDto(trackRepository.save(track));
    }

    @Transactional
    public void deleteTrack(String username, Long trackId) {
        User artist = userService.getByUsername(username);
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        if (!track.getArtist().getId().equals(artist.getId()) && artist.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền xóa bài hát này.");
        }
        trackCleanupService.deleteTrackWithRelations(track);
    }

    @Transactional
    public Map<String, Object> pinTrack(String username, Long trackId) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Spotlight (Ghim tối đa 5 bài)");
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        if (!track.getArtist().getId().equals(artist.getId()) && artist.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền ghim bài hát này.");
        }
        List<Long> pinnedIds = artist.getPinnedTrackIds() != null
                ? new ArrayList<>(artist.getPinnedTrackIds())
                : new ArrayList<>();
        if (pinnedIds.isEmpty() && artist.getPinnedTrackId() != null) {
            pinnedIds.add(artist.getPinnedTrackId());
        }
        String msg;
        if (pinnedIds.contains(trackId)) {
            pinnedIds.remove(trackId);
            msg = "Đã bỏ ghim \"" + track.getTitle() + "\" khỏi Spotlight.";
        } else {
            if (pinnedIds.size() >= 5) {
                throw new IllegalArgumentException("Artist Pro cho phép ghim tối đa 5 bài hát nổi bật trong Spotlight!");
            }
            pinnedIds.add(0, trackId);
            msg = "Đã ghim \"" + track.getTitle() + "\" vào Spotlight (" + pinnedIds.size() + "/5).";
        }
        artist.setPinnedTrackIds(pinnedIds);
        artist.setPinnedTrackId(pinnedIds.isEmpty() ? null : pinnedIds.get(0));
        userRepository.save(artist);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("pinnedTrackId", artist.getPinnedTrackId());
        res.put("pinnedTrackIds", pinnedIds);
        res.put("message", msg);
        return res;
    }

    @Transactional
    public TrackDto togglePromoteTrack(String username, Long trackId) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Track Promotion");
        Track track = requireOwnedTrack(artist, trackId);
        track.setPromoted(!track.isPromoted());
        return mapper.toTrackDto(trackRepository.save(track));
    }

    @Transactional
    public TrackDto toggleMonetizeTrack(String username, Long trackId) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Unlimited Monetization");
        Track track = requireOwnedTrack(artist, trackId);
        if ("REMOVED".equals(track.getStatus())) {
            throw new IllegalArgumentException("Tác phẩm vi phạm không đủ điều kiện bật kiếm tiền.");
        }
        track.setMonetizationEnabled(!track.isMonetizationEnabled());
        return mapper.toTrackDto(trackRepository.save(track));
    }

    @Transactional
    public TrackDto applyMastering(String username, Long trackId, String preset) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "AI Mastering");
        Track track = requireOwnedTrack(artist, trackId);
        String cleanPreset = (preset != null && !preset.isBlank()) ? preset.trim().toUpperCase() : "LOSSLESS_WIDE";
        track.setMasteringPreset(cleanPreset);
        if (!"NONE".equals(cleanPreset)) {
            track.setFormatLabel("AI Mastered (" + cleanPreset + ") • 24-bit / 96kHz");
        }
        return mapper.toTrackDto(trackRepository.save(track));
    }

    @Transactional
    public TrackDto distributeTrack(String username, Long trackId, List<String> platforms) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Music Distribution");
        Track track = requireOwnedTrack(artist, trackId);
        List<String> clean = platforms != null ? platforms.stream().filter(Objects::nonNull).map(String::trim).filter(s -> !s.isEmpty()).toList() : List.of();
        track.setDistributionPlatforms(new ArrayList<>(clean));
        track.setDistributionStatus(clean.isEmpty() ? "NONE" : "DISTRIBUTED");
        if (!clean.isEmpty() && (track.getIsrcCode() == null || track.getIsrcCode().isBlank())) {
            track.setIsrcCode("VN-SNR-" + (LocalDate.now().getYear() % 100) + "-" + String.format("%05d", track.getId()));
        }
        return mapper.toTrackDto(trackRepository.save(track));
    }

    @Transactional
    public TrackDto updateSplitPay(String username, Long trackId, List<Map<String, Object>> splits) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Split Pay");
        Track track = requireOwnedTrack(artist, trackId);
        List<Map<String, Object>> clean = new ArrayList<>();
        double total = 0;
        if (splits != null) {
            for (Map<String, Object> item : splits) {
                String name = item.get("name") != null ? String.valueOf(item.get("name")).trim() : "";
                String role = item.get("role") != null ? String.valueOf(item.get("role")).trim() : "Collaborator";
                double pct = item.get("sharePercent") != null ? Double.parseDouble(String.valueOf(item.get("sharePercent"))) : 0;
                if (!name.isEmpty() && pct > 0) {
                    total += pct;
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("name", name);
                    row.put("role", role);
                    row.put("sharePercent", pct);
                    clean.add(row);
                }
            }
        }
        if (!clean.isEmpty() && Math.abs(total - 100.0) > 0.1) {
            throw new IllegalArgumentException("Tổng tỷ lệ chia sẻ doanh thu (Split Pay) phải bằng đúng 100% (hiện tại: " + total + "%).");
        }
        track.setSplitPay(clean);
        return mapper.toTrackDto(trackRepository.save(track));
    }

    @Transactional
    public TrackDto toggleQuietMode(String username, Long trackId) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Quiet Mode");
        Track track = requireOwnedTrack(artist, trackId);
        track.setQuietMode(!track.isQuietMode());
        return mapper.toTrackDto(trackRepository.save(track));
    }

    @Transactional
    public TrackDto toggleGoPlusOnly(String username, Long trackId) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Full Catalog Exclusive");
        Track track = requireOwnedTrack(artist, trackId);
        track.setGoPlusOnly(!track.isGoPlusOnly());
        return mapper.toTrackDto(trackRepository.save(track));
    }

    @Transactional(readOnly = true)
    public List<SupportTicketDto> getSupportTickets(String username) {
        User user = userService.getByUsername(username);
        return supportTicketRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream().map(mapper::toSupportTicketDto).toList();
    }

    @Transactional
    public SupportTicketDto createSupportTicket(String username, String subject, String category, String message) {
        User user = userService.getByUsername(username);
        requireArtistPro(user, "Priority Support");
        if (subject == null || subject.isBlank() || message == null || message.isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập đầy đủ tiêu đề và nội dung yêu cầu hỗ trợ.");
        }
        SupportTicket saved = supportTicketRepository.save(SupportTicket.builder()
                .user(user)
                .subject(subject.trim())
                .category(category != null && !category.isBlank() ? category.trim().toUpperCase() : "TECHNICAL")
                .message(message.trim())
                .priority("HIGH")
                .status("OPEN")
                .build());
        for (User admin : userRepository.findByRole(Role.ADMIN)) {
            notificationService.notifyUser(
                    admin,
                    "[PRIORITY] Yêu cầu hỗ trợ từ " + mapper.displayArtistName(user),
                    saved.getSubject(),
                    "SUPPORT",
                    "/admin"
            );
        }
        return mapper.toSupportTicketDto(saved);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getTrackInsights(String username, Long trackId, int days) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Thống kê chuyên sâu từng bài hát");
        Track track = requireOwnedTrack(artist, trackId);
        int safeDays = Math.max(7, Math.min(30, days));

        long plays = track.getPlaysCount();
        long likes = track.getLikesCount();
        long reposts = interactionRepository.countByTargetTypeAndTargetIdAndActionType("TRACK", trackId, "REPOST");
        List<CommentDto> trackComments = commentRepository.findByTrackIdOrderByCreatedAtDesc(trackId)
                .stream().map(c -> mapper.toCommentDto(c, artist)).toList();

        long revenueVnd = track.isMonetizationEnabled() ? (plays * 45L + reposts * 150L) : 0L;
        double engagementRate = plays > 0 ? Math.round((((likes + reposts + trackComments.size()) * 100.0) / plays) * 10.0) / 10.0 : 0.0;

        LocalDate today = LocalDate.now();
        LocalDateTime since = today.minusDays(safeDays - 1L).atStartOfDay();

        List<Map<String, Object>> dailySeries = buildDailySeries(
                playEventRepository.countDailyPlaysByTrackId(trackId, since),
                interactionRepository.countDailyActionsByTrackId(trackId, since),
                safeDays,
                today
        );

        // Split Pay revenue distribution
        List<Map<String, Object>> splitBreakdown = new ArrayList<>();
        if (track.getSplitPay() != null && !track.getSplitPay().isEmpty()) {
            for (Map<String, Object> s : track.getSplitPay()) {
                double pct = s.get("sharePercent") != null ? Double.parseDouble(String.valueOf(s.get("sharePercent"))) : 0;
                Map<String, Object> row = new LinkedHashMap<>(s);
                row.put("earnedVnd", Math.round(revenueVnd * (pct / 100.0)));
                splitBreakdown.add(row);
            }
        } else {
            splitBreakdown.add(Map.of("name", mapper.displayArtistName(artist), "role", "Lead Artist", "sharePercent", 100, "earnedVnd", revenueVnd));
        }

        // Top Fans on this track
        Map<Long, Map<String, Object>> fans = new LinkedHashMap<>();
        for (CommentDto c : trackComments) {
            if (c.getUserId() == null) continue;
            Map<String, Object> f = fans.computeIfAbsent(c.getUserId(), k -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("userId", c.getUserId());
                m.put("name", c.getAuthor());
                m.put("avatar", c.getAvatar());
                m.put("action", "Bình luận");
                m.put("count", 0);
                return m;
            });
            f.put("count", ((Number) f.get("count")).intValue() + 1);
        }

        List<Map<String, Object>> trafficSources = buildBreakdownPercentages(
                playEventRepository.countSourcesByTrackId(trackId, since),
                "source"
        );

        List<Map<String, Object>> topLocations = buildBreakdownPercentages(
                playEventRepository.countRegionsByTrackId(trackId, since),
                "city"
        );

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("track", mapper.toTrackDto(track));
        res.put("plays", plays);
        res.put("likes", likes);
        res.put("reposts", reposts);
        res.put("commentsCount", trackComments.size());
        res.put("engagementRate", engagementRate);
        res.put("estimatedRevenueVnd", revenueVnd);
        res.put("dailySeries", dailySeries);
        res.put("comments", trackComments);
        res.put("splitBreakdown", splitBreakdown);
        res.put("topFans", fans.values().stream().limit(5).toList());
        res.put("trafficSources", trafficSources);
        res.put("topLocations", topLocations);
        return res;
    }

    private Map<String, Object> buildCatalogInsights(List<Track> myTracks, int days) {
        LocalDate today = LocalDate.now();
        LocalDateTime since = today.minusDays(days - 1L).atStartOfDay();
        List<Long> trackIds = myTracks.stream()
                .map(Track::getId)
                .filter(Objects::nonNull)
                .toList();

        if (trackIds.isEmpty()) {
            return Map.of(
                    "dailySeries", buildDailySeries(List.of(), List.of(), days, today),
                    "trafficSources", List.of(),
                    "topLocations", List.of()
            );
        }

        List<Map<String, Object>> dailySeries = buildDailySeries(
                playEventRepository.countDailyPlaysByTrackIds(trackIds, since),
                interactionRepository.countDailyActionsByTrackIds(trackIds, since),
                days,
                today
        );
        List<Map<String, Object>> trafficSources = buildBreakdownPercentages(
                playEventRepository.countSourcesByTrackIds(trackIds, since),
                "source"
        );
        List<Map<String, Object>> topLocations = buildBreakdownPercentages(
                playEventRepository.countRegionsByTrackIds(trackIds, since),
                "region"
        );

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("dailySeries", dailySeries);
        out.put("trafficSources", trafficSources);
        out.put("topLocations", topLocations);
        return out;
    }

    private List<Map<String, Object>> buildDailySeries(
            List<Object[]> playRows,
            List<Object[]> actionRows,
            int days,
            LocalDate today
    ) {
        Map<LocalDate, Long> playsByDay = new HashMap<>();
        for (Object[] row : playRows) {
            LocalDate d = toLocalDate(row[0]);
            if (d != null && row[1] instanceof Number cnt) {
                playsByDay.put(d, cnt.longValue());
            }
        }
        Map<LocalDate, Long> likesByDay = new HashMap<>();
        Map<LocalDate, Long> repostsByDay = new HashMap<>();
        for (Object[] row : actionRows) {
            LocalDate d = toLocalDate(row[0]);
            String action = row[1] != null ? String.valueOf(row[1]) : "";
            long cnt = row[2] instanceof Number n ? n.longValue() : 0L;
            if (d != null) {
                if ("LIKE".equals(action)) likesByDay.put(d, cnt);
                else if ("REPOST".equals(action)) repostsByDay.put(d, cnt);
            }
        }

        List<Map<String, Object>> series = new ArrayList<>();
        for (int i = days - 1; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("date", d.getDayOfMonth() + "/" + d.getMonthValue());
            point.put("plays", playsByDay.getOrDefault(d, 0L));
            point.put("likes", likesByDay.getOrDefault(d, 0L));
            point.put("reposts", repostsByDay.getOrDefault(d, 0L));
            series.add(point);
        }
        return series;
    }

    private List<Map<String, Object>> buildBreakdownPercentages(List<Object[]> rows, String labelKey) {
        if (rows == null || rows.isEmpty()) return List.of();
        long total = 0L;
        for (Object[] row : rows) {
            if (row[1] instanceof Number n) total += n.longValue();
        }
        if (total <= 0) return List.of();

        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : rows) {
            String label = row[0] != null ? String.valueOf(row[0]) : "Khác";
            long count = row[1] instanceof Number n ? n.longValue() : 0L;
            long pct = Math.max(1L, Math.round((count * 100.0) / total));
            Map<String, Object> item = new LinkedHashMap<>();
            item.put(labelKey, label);
            item.put("count", count);
            item.put("percent", pct);
            result.add(item);
        }
        return result;
    }

    private LocalDate toLocalDate(Object val) {
        if (val == null) return null;
        if (val instanceof java.sql.Date sqlDate) return sqlDate.toLocalDate();
        if (val instanceof LocalDate ld) return ld;
        String s = String.valueOf(val).trim();
        return s.length() >= 10 ? LocalDate.parse(s.substring(0, 10)) : null;
    }

    private Track requireOwnedTrack(User artist, Long trackId) {
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        if (!track.getArtist().getId().equals(artist.getId()) && artist.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền thao tác tác phẩm này.");
        }
        return track;
    }

    private LocalDateTime parseScheduleDate(Object val) {
        if (val == null || String.valueOf(val).isBlank()) return null;
        String raw = String.valueOf(val).trim();
        try {
            Instant instant = OffsetDateTime.parse(raw).toInstant();
            return LocalDateTime.ofInstant(instant, ZoneOffset.UTC);
        } catch (DateTimeParseException ignored) {
            try {
                Instant instant = Instant.parse(raw);
                return LocalDateTime.ofInstant(instant, ZoneOffset.UTC);
            } catch (DateTimeParseException ignored2) {
                String normalized = raw.length() == 16 ? raw + ":00" : raw;
                return LocalDateTime.parse(normalized);
            }
        }
    }

    @Transactional
    public AlbumDto createAlbum(String username, Map<String, Object> body) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Album & EP");
        String title = str(body.get("title"));
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Tên Album/EP không được để trống.");
        }
        Album album = albumRepository.save(Album.builder()
                .artist(artist)
                .title(title.trim())
                .albumType(str(body.get("albumType")) != null ? str(body.get("albumType")) : "ALBUM")
                .coverUrl(str(body.get("coverUrl")))
                .releaseYear(LocalDate.now().getYear())
                .releaseDate(LocalDate.now())
                .genreName(str(body.get("genre")) != null ? str(body.get("genre")) : "Independent")
                .description(str(body.get("description")))
                .isPublished(true)
                .build());

        Object trackIdsObj = body.get("trackIds");
        if (trackIdsObj instanceof List<?> list) {
            for (Object item : list) {
                Long tid = Long.valueOf(String.valueOf(item));
                trackRepository.findById(tid).ifPresent(t -> {
                    if (t.getArtist().getId().equals(artist.getId())) {
                        t.setAlbum(album);
                        trackRepository.save(t);
                    }
                });
            }
        }
        List<Track> attached = trackRepository.findByAlbumIdAndStatusOrderByIdAsc(album.getId(), "PUBLISHED");
        return mapper.toAlbumDto(album, attached);
    }

    @Transactional
    public AlbumDto updateAlbum(String username, Long albumId, Map<String, Object> body) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Album & EP");
        Album album = albumRepository.findById(albumId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Album."));
        if (!album.getArtist().getId().equals(artist.getId()) && artist.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền chỉnh sửa Album này.");
        }

        String title = str(body.get("title"));
        if (title != null && !title.isBlank()) {
            album.setTitle(title.trim());
        }
        String albumType = str(body.get("albumType"));
        if (albumType != null && !albumType.isBlank()) {
            album.setAlbumType(albumType.trim().toUpperCase());
        }
        if (body.containsKey("coverUrl")) {
            album.setCoverUrl(str(body.get("coverUrl")));
        }
        if (body.containsKey("description")) {
            album.setDescription(str(body.get("description")));
        }
        if (body.containsKey("genre")) {
            album.setGenreName(str(body.get("genre")));
        }
        if (body.containsKey("isPublished")) {
            album.setPublished(Boolean.parseBoolean(String.valueOf(body.get("isPublished"))));
        }
        Album saved = albumRepository.save(album);

        if (body.get("trackIds") instanceof List<?> list) {
            Set<Long> targetIds = new LinkedHashSet<>();
            for (Object item : list) {
                try {
                    targetIds.add(Long.valueOf(String.valueOf(item)));
                } catch (Exception ignored) {}
            }
            List<Track> currentlyAttached = trackRepository.findByAlbumIdOrderByIdAsc(saved.getId());
            for (Track t : currentlyAttached) {
                if (!targetIds.contains(t.getId())) {
                    t.setAlbum(null);
                    trackRepository.save(t);
                }
            }
            for (Long tid : targetIds) {
                trackRepository.findById(tid).ifPresent(t -> {
                    if (t.getArtist().getId().equals(artist.getId()) || artist.getRole() == Role.ADMIN) {
                        t.setAlbum(saved);
                        trackRepository.save(t);
                    }
                });
            }
        }
        List<Track> attached = trackRepository.findByAlbumIdOrderByIdAsc(saved.getId());
        return mapper.toAlbumDto(saved, attached);
    }

    @Transactional
    public void deleteAlbum(String username, Long albumId) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Album & EP");
        Album album = albumRepository.findById(albumId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Album."));
        if (!album.getArtist().getId().equals(artist.getId()) && artist.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền xóa Album này.");
        }
        List<Track> attached = trackRepository.findByAlbumIdOrderByIdAsc(album.getId());
        for (Track t : attached) {
            t.setAlbum(null);
        }
        trackRepository.saveAll(attached);
        albumRepository.delete(album);
    }

    @Transactional
    public Map<String, Object> bulkTrackAction(String username, Map<String, Object> body) {
        User artist = userService.getByUsername(username);
        String action = str(body.get("action"));
        if (action == null || action.isBlank()) {
            throw new IllegalArgumentException("Thiếu hành động hàng loạt.");
        }
        List<Long> trackIds = new ArrayList<>();
        if (body.get("trackIds") instanceof List<?> rawList) {
            for (Object o : rawList) {
                try {
                    trackIds.add(Long.valueOf(String.valueOf(o)));
                } catch (Exception ignored) {}
            }
        }
        if (trackIds.isEmpty()) {
            throw new IllegalArgumentException("Chưa chọn bài hát nào.");
        }

        Album targetAlbum = null;
        if ("ASSIGN_ALBUM".equalsIgnoreCase(action)) {
            requireArtistPro(artist, "Album & EP");
            targetAlbum = parseAlbum(body.get("albumId"), artist);
            if (targetAlbum == null) {
                throw new IllegalArgumentException("Vui lòng chọn Album/EP hợp lệ.");
            }
        }

        int affected = 0;
        for (Long tid : trackIds) {
            Track t = trackRepository.findById(tid).orElse(null);
            if (t == null) continue;
            if (!t.getArtist().getId().equals(artist.getId()) && artist.getRole() != Role.ADMIN) continue;

            switch (action.toUpperCase()) {
                case "PUBLISH" -> {
                    if ("HIDDEN".equals(t.getStatus()) || "PUBLISHED".equals(t.getStatus())) {
                        t.setStatus("PUBLISHED");
                        trackRepository.save(t);
                        affected++;
                    }
                }
                case "HIDE" -> {
                    if ("PUBLISHED".equals(t.getStatus())) {
                        t.setStatus("HIDDEN");
                        trackRepository.save(t);
                        affected++;
                    }
                }
                case "ASSIGN_ALBUM" -> {
                    t.setAlbum(targetAlbum);
                    trackRepository.save(t);
                    affected++;
                }
                case "DELETE" -> {
                    deleteTrack(username, t.getId());
                    affected++;
                }
                default -> throw new IllegalArgumentException("Hành động không hợp lệ: " + action);
            }
        }
        return Map.of("affected", affected, "action", action.toUpperCase());
    }

    @Transactional
    public ModerationReportDto submitAppeal(String username, Long reportId, String appealNote) {
        User artist = userService.getByUsername(username);
        requireArtistPro(artist, "Hồ sơ Kênh & Khiếu nại");
        ModerationReport report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ báo cáo."));
        if (report.getTargetUser() == null || !report.getTargetUser().getId().equals(artist.getId())) {
            throw new AccessDeniedException("Bạn không có quyền khiếu nại báo cáo này.");
        }
        if (appealNote == null || appealNote.isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập nội dung giải trình khiếu nại.");
        }
        report.setArtistAppealNote(appealNote.trim());
        report.setStatus("APPEALED");
        return mapper.toReportDto(reportRepository.save(report));
    }

    private Category parseCategory(Object val) {
        if (val == null || String.valueOf(val).isBlank()) return null;
        return categoryRepository.findById(Long.valueOf(String.valueOf(val))).orElse(null);
    }

    private Album parseAlbum(Object val, User artist) {
        if (val == null || String.valueOf(val).isBlank()) return null;
        return albumRepository.findById(Long.valueOf(String.valueOf(val)))
                .filter(a -> a.getArtist().getId().equals(artist.getId()))
                .orElse(null);
    }

    private String str(Object obj) {
        return obj != null ? String.valueOf(obj) : null;
    }
}
