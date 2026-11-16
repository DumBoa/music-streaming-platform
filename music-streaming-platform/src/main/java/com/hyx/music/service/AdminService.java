package com.hyx.music.service;

import com.hyx.music.dto.MusicDtos.*;
import com.hyx.music.dto.UserProfileResponse;
import com.hyx.music.entity.*;
import com.hyx.music.exception.ResourceNotFoundException;
import com.hyx.music.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final TrackRepository trackRepository;
    private final AlbumRepository albumRepository;
    private final CommentRepository commentRepository;
    private final TransactionRepository transactionRepository;
    private final ModerationReportRepository reportRepository;
    private final CategoryRepository categoryRepository;
    private final BannerRepository bannerRepository;
    private final PlaylistRepository playlistRepository;
    private final PlaylistTrackRepository playlistTrackRepository;
    private final SupportTicketRepository supportTicketRepository;
    private final UserService userService;
    private final NotificationService notificationService;
    private final AudioFingerprintService audioFingerprintService;
    private final TrackCleanupService trackCleanupService;
    private final MusicMapper mapper;

    @Transactional(readOnly = true)
    public Map<String, Object> getOverview() {
        List<User> allUsers = userRepository.findAll();
        List<Track> allTracks = trackRepository.findAll();
        List<Transaction> allTx = transactionRepository.findAllByOrderByCreatedAtDesc();
        long totalPlays = allTracks.stream().mapToLong(Track::getPlaysCount).sum();
        BigDecimal totalRevenue = transactionRepository.sumSuccessfulRevenue();
        long pendingReports = reportRepository.countByStatusIn(List.of("PENDING", "APPEALED"));

        long proUsersCount = allUsers.stream()
                .filter(u -> "ARTIST_PRO".equals(u.getSubscriptionTier()) || u.getRole() == Role.ARTIST)
                .count();
        long goPlusUsersCount = allUsers.stream()
                .filter(u -> "GO_PLUS".equals(u.getSubscriptionTier()) && u.getRole() == Role.USER)
                .count();
        long freeUsersCount = allUsers.stream()
                .filter(u -> u.getRole() == Role.USER && !"ARTIST_PRO".equals(u.getSubscriptionTier()) && !"GO_PLUS".equals(u.getSubscriptionTier()))
                .count();

        List<TrackDto> topTracks = allTracks.stream()
                .filter(t -> "PUBLISHED".equals(t.getStatus()))
                .sorted(Comparator.comparingLong(Track::getPlaysCount).reversed())
                .limit(5)
                .map(mapper::toTrackDto)
                .toList();

        List<ArtistDto> topArtists = allUsers.stream()
                .filter(u -> u.getRole() == Role.ARTIST || u.isVerified())
                .sorted(Comparator.comparingLong(User::getFollowersCount).reversed()
                        .thenComparingLong(User::getMonthlyListeners).reversed())
                .limit(5)
                .map(u -> ArtistDto.builder()
                        .id(u.getId())
                        .name(mapper.displayArtistName(u))
                        .username(u.getUsername())
                        .avatarUrl(u.getAvatarUrl())
                        .followers(u.getFollowersCount())
                        .monthlyListeners(u.getMonthlyListeners())
                        .isVerified(u.isVerified())
                        .build())
                .toList();

        Map<String, List<Track>> byGenre = allTracks.stream()
                .collect(Collectors.groupingBy(t -> t.getGenre() != null ? t.getGenre().getVietnameseName() : "Khác"));
        List<Map<String, Object>> genreBreakdown = byGenre.entrySet().stream()
                .map(e -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("name", e.getKey());
                    row.put("count", e.getValue().size());
                    row.put("plays", e.getValue().stream().mapToLong(Track::getPlaysCount).sum());
                    return row;
                })
                .sorted((a, b) -> Long.compare(((Number) b.get("plays")).longValue(), ((Number) a.get("plays")).longValue()))
                .toList();

        Map<String, List<Transaction>> byPlan = allTx.stream()
                .filter(tx -> "SUCCESS".equals(tx.getStatus()))
                .collect(Collectors.groupingBy(tx -> tx.getPlanName() != null ? tx.getPlanName() : "PRO"));
        List<Map<String, Object>> revenueByPlan = byPlan.entrySet().stream()
                .map(e -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("planName", e.getKey());
                    row.put("count", e.getValue().size());
                    row.put("amount", e.getValue().stream()
                            .map(Transaction::getAmount)
                            .filter(Objects::nonNull)
                            .reduce(BigDecimal.ZERO, BigDecimal::add));
                    return row;
                })
                .toList();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("totalUsers", allUsers.size());
        res.put("totalArtists", allUsers.stream().filter(u -> u.getRole() == Role.ARTIST).count());
        res.put("proUsersCount", proUsersCount);
        res.put("goPlusUsersCount", goPlusUsersCount);
        res.put("freeUsersCount", freeUsersCount);
        res.put("totalTracks", allTracks.size());
        res.put("fingerprintedTracksCount", allTracks.stream()
                .filter(t -> t.getAudioFingerprint() != null && !t.getAudioFingerprint().isBlank()).count());
        res.put("pendingReviewTracksCount", allTracks.stream()
                .filter(t -> "PENDING_REVIEW".equals(t.getStatus())).count());
        res.put("fpcalcAvailable", audioFingerprintService.isFpcalcAvailable());
        res.put("totalAlbums", albumRepository.count());
        res.put("totalPlays", totalPlays);
        res.put("totalRevenue", totalRevenue);
        res.put("pendingReports", pendingReports);
        res.put("topTracks", topTracks);
        res.put("topArtists", topArtists);
        res.put("genreBreakdown", genreBreakdown);
        res.put("revenueByPlan", revenueByPlan);
        res.put("recentTransactions", allTx.stream().limit(10).map(mapper::toTransactionDto).toList());
        return res;
    }

    @Transactional(readOnly = true)
    public List<UserProfileResponse> getUsers(String q) {
        String cleanQ = (q != null && !q.isBlank()) ? q.trim().toLowerCase() : null;
        Map<Long, List<Track>> tracksByUser = trackRepository.findAll().stream()
                .filter(t -> t.getArtist() != null)
                .collect(Collectors.groupingBy(t -> t.getArtist().getId()));

        return userRepository.findAll().stream()
                .filter(u -> cleanQ == null
                        || u.getUsername().toLowerCase().contains(cleanQ)
                        || u.getEmail().toLowerCase().contains(cleanQ)
                        || (u.getFullName() != null && u.getFullName().toLowerCase().contains(cleanQ))
                        || (u.getStageName() != null && u.getStageName().toLowerCase().contains(cleanQ)))
                .sorted(Comparator.comparing(User::getId))
                .map(u -> {
                    UserProfileResponse dto = userService.toProfileResponse(u);
                    List<Track> userTracks = tracksByUser.getOrDefault(u.getId(), List.of());
                    dto.setTrackCount(userTracks.size());
                    dto.setUsedSeconds(userTracks.stream().mapToLong(Track::getDuration).sum());
                    return dto;
                })
                .toList();
    }

    @Transactional
    public UserProfileResponse updateUser(Long id, Map<String, Object> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng."));
        if (body.get("role") != null && !String.valueOf(body.get("role")).isBlank()) {
            user.setRole(Role.valueOf(String.valueOf(body.get("role")).toUpperCase()));
            if (user.getRole() == Role.ARTIST && (user.getStageName() == null || user.getStageName().isBlank())) {
                user.setStageName(user.getFullName() != null ? user.getFullName() : user.getUsername());
            }
        }
        if (body.get("enabled") != null) {
            user.setEnabled(Boolean.parseBoolean(String.valueOf(body.get("enabled"))));
        }
        if (body.get("isVerified") != null) {
            user.setVerified(Boolean.parseBoolean(String.valueOf(body.get("isVerified"))));
        }
        if (body.get("subscriptionTier") != null && !String.valueOf(body.get("subscriptionTier")).isBlank()) {
            String tier = String.valueOf(body.get("subscriptionTier")).toUpperCase();
            user.setSubscriptionTier(tier);
            if ("ARTIST_PRO".equals(tier)) {
                if (user.getRole() == Role.USER) {
                    user.setRole(Role.ARTIST);
                }
                if (user.getStageName() == null || user.getStageName().isBlank()) {
                    user.setStageName(user.getFullName() != null && !user.getFullName().isBlank()
                            ? user.getFullName() : user.getUsername());
                }
                if (user.getSubscriptionExpiresAt() == null || user.getSubscriptionExpiresAt().isBefore(LocalDateTime.now())) {
                    user.setSubscriptionExpiresAt(LocalDateTime.now().plusDays(30));
                }
            } else if ("GO_PLUS".equals(tier)) {
                if (user.getRole() == Role.ARTIST) {
                    user.setRole(Role.USER);
                }
                if (user.getSubscriptionExpiresAt() == null || user.getSubscriptionExpiresAt().isBefore(LocalDateTime.now())) {
                    user.setSubscriptionExpiresAt(LocalDateTime.now().plusDays(30));
                }
            } else {
                user.setAutoRenew(false);
                user.setSubscriptionExpiresAt(null);
                if (user.getRole() == Role.ARTIST) {
                    user.setRole(Role.USER);
                }
            }
        }
        return userService.toProfileResponse(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public List<TransactionDto> getAllTransactions() {
        return transactionRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(mapper::toTransactionDto).toList();
    }

    @Transactional(readOnly = true)
    public List<ModerationReportDto> getAllReports() {
        return reportRepository.findAllByOrderByUpdatedAtDesc()
                .stream().map(mapper::toReportDto).toList();
    }

    @Transactional
    public ModerationReportDto resolveReport(Long reportId, String adminUsername, String action, String adminNote) {
        User admin = userService.getByUsername(adminUsername);
        ModerationReport report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy báo cáo."));

        report.setAdmin(admin);
        report.setAdminActionNote(adminNote != null ? adminNote.trim() : "");

        Track track = report.getTrack();
        User artist = report.getTargetUser();

        switch (action != null ? action.toUpperCase() : "") {
            case "REMOVE_TRACK" -> {
                if (track != null) {
                    track.setStatus("REMOVED");
                    trackRepository.save(track);
                }
                report.setStatus("RESOLVED_REMOVED");
                notificationService.notifyUser(artist,
                        "Tác phẩm bị gỡ do vi phạm",
                        "Bài hát \"" + (track != null ? track.getTitle() : "") + "\" đã bị tạm gỡ. Ghi chú: " + report.getAdminActionNote(),
                        "MODERATION", "/studio/music");
            }
            case "RESTORE_TRACK" -> {
                if (track != null) {
                    track.setStatus("PUBLISHED");
                    trackRepository.save(track);
                }
                report.setStatus("RESTORED");
                notificationService.notifyUser(artist,
                        "Tác phẩm đã được khôi phục",
                        "Bài hát \"" + (track != null ? track.getTitle() : "") + "\" đã được khôi phục hiển thị.",
                        "MODERATION", "/studio/music");
            }
            case "REVOKE_ARTIST" -> {
                if (track != null) {
                    track.setStatus("REMOVED");
                    trackRepository.save(track);
                }
                if (artist != null && artist.getRole() == Role.ARTIST) {
                    artist.setRole(Role.USER);
                    artist.setSubscriptionTier("FREE");
                    userRepository.save(artist);
                    notificationService.notifyUser(artist,
                            "Thu hồi quyền Nghệ sĩ",
                            "Quyền Artist của bạn đã bị thu hồi do vi phạm nghiêm trọng chính sách nền tảng.",
                            "MODERATION", "/settings");
                }
                report.setStatus("RESOLVED_REMOVED");
            }
            case "DISMISS" -> report.setStatus("DISMISSED");
            default -> throw new IllegalArgumentException("Hành động kiểm duyệt không hợp lệ.");
        }

        return mapper.toReportDto(reportRepository.save(report));
    }

    // ─── Categories CRUD ──────────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public List<CategoryDto> getCategories() {
        return categoryRepository.findAll().stream().map(mapper::toCategoryDto).toList();
    }

    @Transactional
    public CategoryDto createCategory(Map<String, String> body) {
        String name = body.get("name");
        String vnName = body.getOrDefault("vietnameseName", name);
        String type = body.getOrDefault("type", "GENRE").toUpperCase();
        String code = body.getOrDefault("code",
                (name != null ? name.toLowerCase().replaceAll("[^a-z0-9]+", "-") : "cat") + "-" + System.currentTimeMillis() % 1000);
        Category saved = categoryRepository.save(Category.builder()
                .type(type)
                .code(code)
                .name(name)
                .vietnameseName(vnName)
                .description(body.getOrDefault("description", ""))
                .accentColor(body.getOrDefault("accentColor", "#FF3700"))
                .coverUrl(body.get("coverUrl"))
                .iconName(body.getOrDefault("iconName", "Disc3"))
                .build());
        return mapper.toCategoryDto(saved);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, Map<String, String> body) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục."));
        if (body.get("type") != null && !body.get("type").isBlank()) {
            c.setType(body.get("type").toUpperCase());
        }
        if (body.get("name") != null && !body.get("name").isBlank()) {
            c.setName(body.get("name").trim());
        }
        if (body.get("vietnameseName") != null && !body.get("vietnameseName").isBlank()) {
            c.setVietnameseName(body.get("vietnameseName").trim());
        }
        if (body.get("description") != null) {
            c.setDescription(body.get("description").trim());
        }
        if (body.get("accentColor") != null && !body.get("accentColor").isBlank()) {
            c.setAccentColor(body.get("accentColor").trim());
        }
        return mapper.toCategoryDto(categoryRepository.save(c));
    }

    @Transactional
    public void deleteCategory(Long id) {
        categoryRepository.deleteById(id);
    }

    // ─── Banners CRUD ─────────────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public List<BannerDto> getBanners() {
        return bannerRepository.findAllByOrderByDisplayOrderAsc().stream().map(mapper::toBannerDto).toList();
    }

    @Transactional
    public BannerDto createBanner(Map<String, Object> body) {
        Banner b = bannerRepository.save(Banner.builder()
                .title(String.valueOf(body.get("title")))
                .subtitle(body.get("subtitle") != null ? String.valueOf(body.get("subtitle")) : "")
                .imageUrl(String.valueOf(body.getOrDefault("imageUrl", "/sanctuary_turntable.jpg")))
                .targetUrl(body.get("targetUrl") != null ? String.valueOf(body.get("targetUrl")) : "/")
                .displayOrder(body.get("displayOrder") != null ? Integer.parseInt(String.valueOf(body.get("displayOrder"))) : 1)
                .isActive(body.get("isActive") == null || Boolean.parseBoolean(String.valueOf(body.get("isActive"))))
                .build());
        return mapper.toBannerDto(b);
    }

    @Transactional
    public BannerDto toggleBanner(Long id) {
        Banner b = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy banner."));
        b.setActive(!b.isActive());
        return mapper.toBannerDto(bannerRepository.save(b));
    }

    @Transactional
    public BannerDto updateBanner(Long id, Map<String, Object> body) {
        Banner b = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy banner."));
        if (body.get("title") != null && !String.valueOf(body.get("title")).isBlank()) {
            b.setTitle(String.valueOf(body.get("title")).trim());
        }
        if (body.get("subtitle") != null) {
            b.setSubtitle(String.valueOf(body.get("subtitle")).trim());
        }
        if (body.get("imageUrl") != null && !String.valueOf(body.get("imageUrl")).isBlank()) {
            b.setImageUrl(String.valueOf(body.get("imageUrl")).trim());
        }
        if (body.get("targetUrl") != null) {
            b.setTargetUrl(String.valueOf(body.get("targetUrl")).trim());
        }
        if (body.get("displayOrder") != null) {
            b.setDisplayOrder(Integer.parseInt(String.valueOf(body.get("displayOrder"))));
        }
        return mapper.toBannerDto(bannerRepository.save(b));
    }

    @Transactional
    public void deleteBanner(Long id) {
        bannerRepository.deleteById(id);
    }

    // ─── Official Playlists & All Tracks Management ───────────────────────────
    @Transactional(readOnly = true)
    public List<PlaylistDto> getOfficialPlaylists() {
        return playlistRepository.findByIsOfficialTrueOrderByCreatedAtDesc()
                .stream().map(p -> mapper.toPlaylistDto(p, true)).toList();
    }

    @Transactional
    public PlaylistDto createOfficialPlaylist(String adminUsername, Map<String, Object> body) {
        User admin = userService.getByUsername(adminUsername);
        Playlist p = playlistRepository.save(Playlist.builder()
                .owner(admin)
                .title(String.valueOf(body.get("title")))
                .description(body.get("description") != null ? String.valueOf(body.get("description")) : "")
                .coverUrl(String.valueOf(body.getOrDefault("coverUrl",
                        "https://images.unsplash.com/photo-1483412033650-1015ddeb83d1?q=80&w=600&auto=format&fit=crop")))
                .accentColor("#FF3700")
                .isOfficial(true)
                .isPublic(true)
                .build());

        if (body.get("trackIds") instanceof List<?> ids) {
            int pos = 0;
            for (Object idObj : ids) {
                Long tid = Long.valueOf(String.valueOf(idObj));
                int currentPos = pos++;
                trackRepository.findById(tid).ifPresent(t -> playlistTrackRepository.save(
                        PlaylistTrack.builder().playlist(p).track(t).position(currentPos).build()
                ));
            }
        }
        return mapper.toPlaylistDto(p, true);
    }

    @Transactional
    public PlaylistDto updateOfficialPlaylist(Long id, Map<String, Object> body) {
        Playlist p = playlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy playlist."));
        if (body.get("title") != null && !String.valueOf(body.get("title")).isBlank()) {
            p.setTitle(String.valueOf(body.get("title")).trim());
        }
        if (body.get("description") != null) {
            p.setDescription(String.valueOf(body.get("description")).trim());
        }
        if (body.get("coverUrl") != null && !String.valueOf(body.get("coverUrl")).isBlank()) {
            p.setCoverUrl(String.valueOf(body.get("coverUrl")).trim());
        }
        playlistRepository.save(p);

        if (body.get("trackIds") instanceof List<?> ids) {
            playlistTrackRepository.deleteAllByPlaylistId(p.getId());
            int pos = 0;
            for (Object idObj : ids) {
                Long tid = Long.valueOf(String.valueOf(idObj));
                int currentPos = pos++;
                trackRepository.findById(tid).ifPresent(t -> playlistTrackRepository.save(
                        PlaylistTrack.builder().playlist(p).track(t).position(currentPos).build()
                ));
            }
        }
        return mapper.toPlaylistDto(p, true);
    }

    @Transactional
    public void deletePlaylist(Long id) {
        playlistTrackRepository.deleteAllByPlaylistId(id);
        playlistRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<TrackDto> getAllTracksForAdmin() {
        return trackRepository.findAll().stream()
                .sorted(Comparator.comparing(Track::getId).reversed())
                .map(mapper::toTrackDto)
                .toList();
    }

    @Transactional
    public TrackDto setTrackStatus(Long id, String status) {
        Track t = trackRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        t.setStatus(status.toUpperCase());
        return mapper.toTrackDto(trackRepository.save(t));
    }

    @Transactional
    public void deleteTrackPermanently(Long id) {
        Track t = trackRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        trackCleanupService.deleteTrackWithRelations(t);
    }

    @Transactional
    public Map<String, Object> indexAllFingerprints() {
        return audioFingerprintService.indexAllMissingTracks();
    }

    @Transactional
    public TrackDto scanTrackWithChromaprint(Long id) {
        Track t = trackRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        AudioFingerprintService.FingerprintScanResult scan = audioFingerprintService.analyzeAndMatch(t.getAudioUrl(), t.getId());
        if (scan.rawFingerprint() != null && scan.rawFingerprint().length > 0) {
            t.setAudioFingerprint(scan.serializedFingerprint());
            audioFingerprintService.saveBuckets(t.getId(), scan.rawFingerprint());
        }
        Track matched = scan.matchedTrack();
        double sim = scan.similarityPercent();
        if (matched != null && sim >= 50.0) {
            t.setMatchedTrackId(matched.getId());
            t.setMatchedTrackTitle(matched.getTitle() + " — " + mapper.displayArtistName(matched.getArtist()));
            t.setSimilarityScore(sim);
            t.setModerationNote("Admin Chromaprint Scan: Khớp " + sim + "% với \"" + matched.getTitle() + "\".");
        } else {
            t.setSimilarityScore(matched != null ? sim : 0.0);
            t.setModerationNote(scan.serializedFingerprint() != null
                    ? "Admin Chromaprint Scan: An toàn (Độ trùng tối đa " + sim + "%)."
                    : "Không quét được audio cho bài hát này.");
        }
        return mapper.toTrackDto(trackRepository.save(t));
    }

    @Transactional(readOnly = true)
    public List<AlbumDto> getAllAlbumsForAdmin() {
        return albumRepository.findAll().stream()
                .sorted(Comparator.comparing(Album::getId).reversed())
                .map(a -> mapper.toAlbumDto(a, trackRepository.findByAlbumIdOrderByIdAsc(a.getId())))
                .toList();
    }

    @Transactional
    public AlbumDto toggleAlbumPublish(Long id) {
        Album a = albumRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Album."));
        a.setPublished(!a.isPublished());
        Album saved = albumRepository.save(a);
        return mapper.toAlbumDto(saved, trackRepository.findByAlbumIdOrderByIdAsc(saved.getId()));
    }

    @Transactional
    public void deleteAlbum(Long id) {
        List<Track> attached = trackRepository.findByAlbumIdOrderByIdAsc(id);
        for (Track t : attached) {
            t.setAlbum(null);
        }
        trackRepository.saveAll(attached);
        albumRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<CommentDto> getAllCommentsForAdmin(String adminUsername) {
        User admin = userService.getByUsername(adminUsername);
        return commentRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(c -> mapper.toCommentDto(c, admin))
                .toList();
    }

    @Transactional
    public void deleteComment(Long id) {
        commentRepository.deleteById(id);
    }

    @Transactional
    public Map<String, Object> sendAdminNotification(Map<String, Object> body) {
        String title = body.get("title") != null ? String.valueOf(body.get("title")).trim() : "";
        String message = body.get("message") != null ? String.valueOf(body.get("message")).trim() : "";
        if (title.isEmpty() || message.isEmpty()) {
            throw new IllegalArgumentException("Tiêu đề và nội dung thông báo không được để trống.");
        }
        String type = body.get("type") != null ? String.valueOf(body.get("type")).toUpperCase() : "SYSTEM";
        String linkUrl = body.get("linkUrl") != null && !String.valueOf(body.get("linkUrl")).isBlank()
                ? String.valueOf(body.get("linkUrl")).trim()
                : "/";

        int sentCount = 0;
        if (body.get("targetUserId") != null && !String.valueOf(body.get("targetUserId")).isBlank()) {
            Long uid = Long.valueOf(String.valueOf(body.get("targetUserId")));
            User target = userRepository.findById(uid)
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng nhận thông báo."));
            notificationService.notifyUser(target, title, message, type, linkUrl);
            sentCount = 1;
        } else {
            List<User> all = userRepository.findAll();
            for (User u : all) {
                if (u.isEnabled()) {
                    notificationService.notifyUser(u, title, message, type, linkUrl);
                    sentCount++;
                }
            }
        }
        return Map.of("sentCount", sentCount, "message", "Đã gửi thông báo tới " + sentCount + " tài khoản.");
    }

    @Transactional(readOnly = true)
    public List<SupportTicketDto> getAllSupportTickets() {
        return supportTicketRepository.findAllByOrderByUpdatedAtDesc()
                .stream().map(mapper::toSupportTicketDto).toList();
    }

    @Transactional
    public SupportTicketDto replySupportTicket(Long ticketId, String status, String adminReply) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ticket hỗ trợ."));
        if (status != null && !status.isBlank()) {
            ticket.setStatus(status.trim().toUpperCase());
        } else {
            ticket.setStatus("RESOLVED");
        }
        if (adminReply != null) {
            ticket.setAdminReply(adminReply.trim());
        }
        SupportTicket saved = supportTicketRepository.save(ticket);
        notificationService.notifyUser(
                ticket.getUser(),
                "Phản hồi Priority Support #" + ticket.getId(),
                adminReply != null && !adminReply.isBlank() ? adminReply.trim() : "Yêu cầu \"" + ticket.getSubject() + "\" đã được cập nhật trạng thái: " + saved.getStatus(),
                "SUPPORT",
                "/studio/profile"
        );
        return mapper.toSupportTicketDto(saved);
    }
}
