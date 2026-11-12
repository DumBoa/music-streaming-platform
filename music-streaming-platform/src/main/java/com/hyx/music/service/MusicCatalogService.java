package com.hyx.music.service;

import com.hyx.music.dto.MusicDtos.*;
import com.hyx.music.entity.*;
import com.hyx.music.exception.ResourceNotFoundException;
import com.hyx.music.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MusicCatalogService {

    private final TrackRepository trackRepository;
    private final AlbumRepository albumRepository;
    private final UserRepository userRepository;
    private final PlaylistRepository playlistRepository;
    private final CategoryRepository categoryRepository;
    private final BannerRepository bannerRepository;
    private final CommentRepository commentRepository;
    private final UserInteractionRepository interactionRepository;
    private final TrackPlayEventRepository playEventRepository;
    private final SubscriptionService subscriptionService;
    private final MusicMapper mapper;
    private final LiveDiscoveryService liveDiscoveryService;

    private boolean canAccessGoPlus(Track t, User viewer) {
        if (viewer == null) return false;
        boolean isOwner = t.getArtist() != null && viewer.getId().equals(t.getArtist().getId());
        boolean isAdmin = viewer.getRole() == Role.ADMIN;
        return isOwner || isAdmin || subscriptionService.isGoPlus(viewer);
    }

    private void applyViewerMasks(Track t, TrackDto dto, User viewer) {
        if (t == null || dto == null) return;
        boolean isOwner = viewer != null && t.getArtist() != null && viewer.getId().equals(t.getArtist().getId());
        boolean isAdmin = viewer != null && viewer.getRole() == Role.ADMIN;
        if (t.isGoPlusOnly() && !canAccessGoPlus(t, viewer)) {
            dto.setAudioUrl(null);
        }
        if (t.isQuietMode() && !isOwner && !isAdmin) {
            dto.setPlays(0);
            dto.setLikesCount(0);
            dto.setCommentsCount(0);
            dto.setRepostsCount(0);
        }
    }

    private TrackDto toViewerTrackDto(Track t, User viewer) {
        TrackDto dto = mapper.toTrackDto(t);
        applyViewerMasks(t, dto, viewer);
        return dto;
    }

    private List<TrackDto> toViewerTrackDtoList(List<Track> tracks, User viewer) {
        if (tracks == null || tracks.isEmpty()) return List.of();
        List<TrackDto> dtos = mapper.toTrackDtoList(tracks);
        for (int i = 0; i < tracks.size() && i < dtos.size(); i++) {
            applyViewerMasks(tracks.get(i), dtos.get(i), viewer);
        }
        return dtos;
    }

    private AlbumDto toViewerAlbumDto(Album a, List<Track> tracks, User viewer) {
        AlbumDto dto = mapper.toAlbumDto(a, tracks);
        dto.setTracks(toViewerTrackDtoList(tracks, viewer));
        return dto;
    }

    private Map<Long, List<Track>> loadPublishedTracksByAlbumIds(List<Album> albums) {
        if (albums == null || albums.isEmpty()) return Map.of();
        List<Long> albumIds = albums.stream().map(Album::getId).filter(Objects::nonNull).toList();
        if (albumIds.isEmpty()) return Map.of();
        return trackRepository.findWithRelationsByAlbumIdInAndStatusOrderByIdAsc(albumIds, "PUBLISHED")
                .stream()
                .filter(t -> t.getAlbum() != null)
                .collect(Collectors.groupingBy(t -> t.getAlbum().getId()));
    }

    private boolean canViewTrack(Track t, User viewer, String demoToken) {
        if ("PUBLISHED".equals(t.getStatus())) return true;
        boolean isOwner = viewer != null && t.getArtist() != null && viewer.getId().equals(t.getArtist().getId());
        boolean isAdmin = viewer != null && viewer.getRole() == Role.ADMIN;
        boolean validDemo = "HIDDEN".equals(t.getStatus())
                && demoToken != null && !demoToken.isBlank()
                && t.getDemoToken() != null && demoToken.equals(t.getDemoToken());
        return isOwner || isAdmin || validDemo;
    }

    private static final long CACHE_TTL_MS = 5 * 60 * 1000L; // 5 phút
    private final Map<String, CachedLiveResult> liveCache = new ConcurrentHashMap<>();

    private record CachedLiveResult(List<TrackDto> tracks, long expiresAt) {}

    private List<TrackDto> getCachedLive(String key, boolean forceRefresh, java.util.function.Supplier<List<TrackDto>> loader) {
        CachedLiveResult cached = liveCache.get(key);
        long now = System.currentTimeMillis();
        if (!forceRefresh && cached != null && cached.expiresAt() > now) {
            return cached.tracks();
        }
        List<TrackDto> fresh = loader.get();
        if (!fresh.isEmpty()) {
            liveCache.put(key, new CachedLiveResult(fresh, now + CACHE_TTL_MS));
        }
        return fresh;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getHomeFeed() {
        return getHomeFeed(null, null, false);
    }

    @Transactional
    public Map<String, Object> getHomeFeed(String viewerUsername, String moodKey, boolean refresh) {
        liveDiscoveryService.ensureMultiTrackAlbumsReady();
        String cleanMood = (moodKey != null && !moodKey.isBlank()) ? moodKey.trim().toLowerCase() : "default";
        int offset = refresh ? (int) ((System.currentTimeMillis() / 1000L) % 3) * 10 : 0;

        String vnTerm = switch (cleanMood) {
            case "lofi" -> "lofi chill việt";
            case "jazz" -> "acoustic jazz";
            case "remix" -> "nhạc remix việt";
            case "indie" -> "indie việt";
            case "vpop" -> "v-pop hit";
            default -> refresh ? "v-pop mới" : "nhạc việt";
        };
        String jamTag = switch (cleanMood) {
            case "lofi" -> "lofi";
            case "remix" -> "electronic";
            case "indie" -> "indie";
            case "vpop" -> "pop";
            default -> refresh ? "ambient" : "jazz";
        };

        String cacheVnKey = "home:vn:" + cleanMood;
        String cacheJamKey = "home:jam:" + cleanMood;

        CompletableFuture<List<TrackDto>> vnFuture = CompletableFuture.supplyAsync(
                () -> getCachedLive(cacheVnKey, refresh, () -> liveDiscoveryService.fetchItunesVnTracks(vnTerm, 12, offset))
        );
        CompletableFuture<List<TrackDto>> jamFuture = CompletableFuture.supplyAsync(
                () -> getCachedLive(cacheJamKey, refresh, () -> liveDiscoveryService.fetchJamendoTracks(null, jamTag, 12, offset))
        );

        User viewer = (viewerUsername != null) ? userRepository.findByUsername(viewerUsername).orElse(null) : null;

        List<BannerDto> banners = bannerRepository.findByIsActiveTrueOrderByDisplayOrderAsc()
                .stream().map(mapper::toBannerDto).toList();
        List<Track> publishedByPlays = trackRepository.findWithRelationsByStatusOrderByPlaysCountDesc("PUBLISHED")
                .stream()
                .sorted(Comparator.comparing(Track::isPromoted).reversed()
                        .thenComparing(Track::getPlaysCount, Comparator.reverseOrder()))
                .toList();
        List<TrackDto> trending = toViewerTrackDtoList(publishedByPlays, viewer);

        List<Track> publishedLatest = trackRepository.findWithRelationsByStatusOrderByCreatedAtDesc("PUBLISHED")
                .stream()
                .sorted(Comparator.comparing(Track::isPromoted).reversed()
                        .thenComparing(Track::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
        List<TrackDto> latest = toViewerTrackDtoList(publishedLatest, viewer);

        List<PlaylistDto> officialPlaylists = playlistRepository.findByIsOfficialTrueOrderByCreatedAtDesc()
                .stream().map(p -> mapper.toPlaylistDto(p, true)).toList();

        List<Album> publishedAlbums = albumRepository.findByIsPublishedTrueOrderByCreatedAtDesc();
        Map<Long, List<Track>> albumTracksMap = loadPublishedTracksByAlbumIds(publishedAlbums);
        List<AlbumDto> allPublishedAlbumDtos = publishedAlbums.stream()
                .map(a -> toViewerAlbumDto(a, albumTracksMap.getOrDefault(a.getId(), List.of()), viewer))
                .toList();
        List<AlbumDto> multiTrackAlbums = allPublishedAlbumDtos.stream()
                .filter(a -> a.getTrackCount() >= 2)
                .toList();
        List<AlbumDto> albums = multiTrackAlbums.isEmpty() ? allPublishedAlbumDtos : multiTrackAlbums;

        List<ArtistDto> artists = userRepository.findByRole(Role.ARTIST).stream()
                .filter(User::isEnabled)
                .map(u -> ArtistDto.builder()
                        .id(u.getId())
                        .name(mapper.displayArtistName(u))
                        .username(u.getUsername())
                        .avatarUrl(u.getAvatarUrl())
                        .bannerUrl(u.getBannerUrl())
                        .bio(u.getBio())
                        .monthlyListeners(u.getMonthlyListeners())
                        .followers(u.getFollowersCount())
                        .isVerified(u.isVerified())
                        .genres(List.of("Analog", "Hi-Res"))
                        .build())
                .toList();
        List<CategoryDto> categories = categoryRepository.findAll()
                .stream().map(mapper::toCategoryDto).toList();

        List<CommentDto> recentComments = commentRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(c -> c.getTrack() != null && "PUBLISHED".equals(c.getTrack().getStatus()))
                .limit(6)
                .map(c -> mapper.toCommentDto(c, viewer))
                .toList();

        List<TrackDto> recentHistoryTracks = List.of();
        List<TrackDto> followingTracks = List.of();
        if (viewer != null) {
            List<Long> historyIds = interactionRepository
                    .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(viewer.getId(), "HISTORY", "TRACK")
                    .stream()
                    .limit(8)
                    .map(UserInteraction::getTargetId)
                    .toList();
            if (!historyIds.isEmpty()) {
                Map<Long, Track> byId = trackRepository.findWithRelationsByIdIn(historyIds).stream()
                        .filter(t -> "PUBLISHED".equals(t.getStatus()))
                        .collect(Collectors.toMap(Track::getId, t -> t));
                List<Track> orderedHistory = historyIds.stream()
                        .map(byId::get)
                        .filter(Objects::nonNull)
                        .toList();
                recentHistoryTracks = toViewerTrackDtoList(orderedHistory, viewer);
            }

            Set<Long> followedIds = new LinkedHashSet<>();
            for (UserInteraction ui : interactionRepository
                    .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(viewer.getId(), "FOLLOW", "ARTIST")) {
                followedIds.add(ui.getTargetId());
            }
            if (!followedIds.isEmpty()) {
                List<Track> candidateTracks = new ArrayList<>();
                Set<Long> seenTrackIds = new LinkedHashSet<>();
                for (Track t : publishedLatest) {
                    if (t.getArtist() != null && followedIds.contains(t.getArtist().getId()) && seenTrackIds.add(t.getId())) {
                        candidateTracks.add(t);
                    }
                }
                List<Long> repostTargetIds = new ArrayList<>();
                for (Long fid : followedIds) {
                    for (UserInteraction rep : interactionRepository
                            .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(fid, "REPOST", "TRACK")) {
                        if (seenTrackIds.size() + repostTargetIds.size() >= 15) break;
                        if (!seenTrackIds.contains(rep.getTargetId())) {
                            repostTargetIds.add(rep.getTargetId());
                        }
                    }
                }
                if (!repostTargetIds.isEmpty()) {
                    Map<Long, Track> repostedMap = trackRepository.findWithRelationsByIdIn(repostTargetIds).stream()
                            .filter(t -> "PUBLISHED".equals(t.getStatus()))
                            .collect(Collectors.toMap(Track::getId, t -> t));
                    for (Long tid : repostTargetIds) {
                        Track t = repostedMap.get(tid);
                        if (t != null && seenTrackIds.add(t.getId())) {
                            candidateTracks.add(t);
                        }
                    }
                }
                followingTracks = toViewerTrackDtoList(candidateTracks.stream().limit(15).toList(), viewer);
            }
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("banners", banners);
        res.put("trendingTracks", trending);
        res.put("newTracks", latest);
        res.put("liveVnTracks", vnFuture.join());
        res.put("liveJamendoTracks", jamFuture.join());
        res.put("officialPlaylists", officialPlaylists);
        res.put("albums", albums);
        res.put("artists", artists);
        res.put("categories", categories);
        res.put("recentComments", recentComments);
        res.put("recentHistoryTracks", recentHistoryTracks);
        res.put("followingTracks", followingTracks);
        return res;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> search(String q, Long genreId, Long moodId, int page) {
        return search(null, q, genreId, moodId, page);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> search(String viewerUsername, String q, Long genreId, Long moodId, int page) {
        User viewer = (viewerUsername != null) ? userRepository.findByUsername(viewerUsername).orElse(null) : null;
        String cleanQ = (q != null && !q.isBlank()) ? q.trim() : null;
        String externalTag = null;
        if (genreId != null) {
            externalTag = categoryRepository.findById(genreId)
                    .map(c -> c.getName().split("\\s+")[0].toLowerCase())
                    .orElse(null);
        }
        final int offset = Math.max(page, 0) * 12;
        final String itunesQuery = cleanQ != null ? cleanQ : (externalTag != null ? externalTag : "v-pop");
        final String finalTag = externalTag;

        CompletableFuture<List<TrackDto>> vnFuture = CompletableFuture.supplyAsync(
                () -> liveDiscoveryService.fetchItunesVnTracks(itunesQuery, 12, offset)
        );
        CompletableFuture<List<TrackDto>> jamFuture = CompletableFuture.supplyAsync(
                () -> liveDiscoveryService.fetchJamendoTracks(cleanQ, finalTag, 12, offset)
        );

        List<Track> matchedTracks = trackRepository.searchPublished(cleanQ, genreId, moodId);
        List<TrackDto> tracks = toViewerTrackDtoList(matchedTracks, viewer);

        List<Album> matchedAlbums = (cleanQ != null
                ? albumRepository.findByTitleContainingIgnoreCaseAndIsPublishedTrue(cleanQ)
                : albumRepository.findByIsPublishedTrueOrderByCreatedAtDesc());
        Map<Long, List<Track>> matchedAlbumTracksMap = loadPublishedTracksByAlbumIds(matchedAlbums);
        List<AlbumDto> allMatchedAlbums = matchedAlbums.stream()
                .map(a -> toViewerAlbumDto(a, matchedAlbumTracksMap.getOrDefault(a.getId(), List.of()), viewer))
                .toList();
        List<AlbumDto> multiTrackMatched = allMatchedAlbums.stream()
                .filter(a -> a.getTrackCount() >= 2)
                .toList();
        List<AlbumDto> albums = multiTrackMatched.isEmpty() ? allMatchedAlbums : multiTrackMatched;

        List<ArtistDto> artists = userRepository.searchCreators(cleanQ).stream()
                .map(u -> ArtistDto.builder()
                        .id(u.getId())
                        .name(mapper.displayArtistName(u))
                        .username(u.getUsername())
                        .avatarUrl(u.getAvatarUrl())
                        .bannerUrl(u.getBannerUrl())
                        .bio(u.getBio())
                        .monthlyListeners(u.getMonthlyListeners())
                        .followers(u.getFollowersCount())
                        .isVerified(u.isVerified())
                        .build())
                .toList();

        List<CategoryDto> categories = categoryRepository.findAll()
                .stream().map(mapper::toCategoryDto).toList();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("tracks", tracks);
        res.put("liveVnTracks", vnFuture.join());
        res.put("liveJamendoTracks", jamFuture.join());
        res.put("albums", albums);
        res.put("artists", artists);
        res.put("categories", categories);
        return res;
    }

    @Transactional(readOnly = true)
    public TrackDto getTrackDetail(Long id, String viewerUsername) {
        return getTrackDetail(id, viewerUsername, null);
    }

    @Transactional(readOnly = true)
    public TrackDto getTrackDetail(Long id, String viewerUsername, String demoToken) {
        Track track = trackRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        User viewer = viewerUsername != null ? userRepository.findByUsername(viewerUsername).orElse(null) : null;
        if (!canViewTrack(track, viewer, demoToken)) {
            throw new ResourceNotFoundException("Tác phẩm này hiện không khả dụng hoặc đã bị gỡ do vi phạm.");
        }
        boolean isOwner = viewer != null && track.getArtist() != null && viewer.getId().equals(track.getArtist().getId());
        boolean isAdmin = viewer != null && viewer.getRole() == Role.ADMIN;
        TrackDto dto = toViewerTrackDto(track, viewer);
        if (track.isQuietMode() && !isOwner && !isAdmin) {
            dto.setPlays(0);
            dto.setLikesCount(0);
            dto.setCommentsCount(0);
            dto.setRepostsCount(0);
        }
        return dto;
    }

    @Transactional
    public TrackDto recordPlay(Long trackId, String username) {
        return recordPlay(trackId, username, null, null, null, null, null);
    }

    @Transactional
    public TrackDto recordPlay(Long trackId, String username, String demoToken) {
        return recordPlay(trackId, username, demoToken, null, null, null, null);
    }

    @Transactional
    public TrackDto recordPlay(
            Long trackId,
            String username,
            String demoToken,
            String source,
            String region,
            String clientIp,
            String acceptLanguage
    ) {
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        User viewer = username != null ? userRepository.findByUsername(username).orElse(null) : null;
        if (!canViewTrack(track, viewer, demoToken)) {
            throw new ResourceNotFoundException("Tác phẩm này hiện không khả dụng hoặc chưa được phát hành.");
        }

        String listenerKey = viewer != null
                ? "U:" + viewer.getId()
                : "IP:" + (clientIp != null && !clientIp.isBlank() ? clientIp : "unknown");
        LocalDateTime antiSpamCutoff = LocalDateTime.now().minusSeconds(30);
        boolean isDuplicateSpam = playEventRepository.existsByTrackIdAndListenerKeyAndCreatedAtAfter(
                trackId, listenerKey, antiSpamCutoff
        );

        Track saved = track;
        if (!isDuplicateSpam) {
            track.setPlaysCount(track.getPlaysCount() + 1);
            saved = trackRepository.save(track);

            String normalizedSource = normalizePlaySource(source, demoToken);
            String normalizedRegion = normalizePlayRegion(region, acceptLanguage);
            playEventRepository.save(TrackPlayEvent.builder()
                    .trackId(trackId)
                    .userId(viewer != null ? viewer.getId() : null)
                    .listenerKey(listenerKey)
                    .source(normalizedSource)
                    .region(normalizedRegion)
                    .build());
        }

        if (viewer != null) {
            UserInteraction history = interactionRepository
                    .findByUserIdAndTargetTypeAndTargetIdAndActionType(viewer.getId(), "TRACK", trackId, "HISTORY")
                    .orElse(UserInteraction.builder()
                            .user(viewer)
                            .targetType("TRACK")
                            .targetId(trackId)
                            .actionType("HISTORY")
                            .build());
            history.setUpdatedAt(LocalDateTime.now());
            interactionRepository.save(history);
        }

        return toViewerTrackDto(saved, viewer);
    }

    private String normalizePlaySource(String rawSource, String demoToken) {
        if (demoToken != null && !demoToken.isBlank()) {
            return "Link chia sẻ & Demo";
        }
        if (rawSource == null || rawSource.isBlank()) {
            return "Sonora Discovery Stream";
        }
        String trimmed = rawSource.trim();
        return trimmed.length() > 75 ? trimmed.substring(0, 75) : trimmed;
    }

    private String normalizePlayRegion(String rawRegion, String acceptLanguage) {
        if (rawRegion != null && !rawRegion.isBlank()) {
            String trimmed = rawRegion.trim();
            return trimmed.length() > 75 ? trimmed.substring(0, 75) : trimmed;
        }
        if (acceptLanguage != null) {
            String lower = acceptLanguage.toLowerCase();
            if (lower.startsWith("vi")) return "Việt Nam";
            if (lower.startsWith("ja")) return "Nhật Bản";
            if (lower.startsWith("ko")) return "Hàn Quốc";
            if (lower.startsWith("en-us")) return "Mỹ (US)";
        }
        return "Việt Nam";
    }

    @Transactional
    public AlbumDto getAlbumDetail(Long id) {
        Album album = albumRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy album."));
        List<Track> tracks = trackRepository.findByAlbumIdAndStatusOrderByIdAsc(id, "PUBLISHED");
        if (tracks.size() <= 1) {
            liveDiscoveryService.hydrateAlbumIfNeeded(album);
            tracks = trackRepository.findByAlbumIdAndStatusOrderByIdAsc(id, "PUBLISHED");
        }
        return mapper.toAlbumDto(album, tracks);
    }

    @Transactional(readOnly = true)
    public ArtistDto getArtistDetail(Long id, String viewerUsername) {
        User artist = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nghệ sĩ."));

        List<Track> tracks = trackRepository.findByArtistIdAndStatusOrderByPlaysCountDesc(id, "PUBLISHED");
        List<Album> albums = albumRepository.findByArtistIdOrderByCreatedAtDesc(id);

        List<TrackDto> pinnedList = new ArrayList<>();
        if (artist.getPinnedTrackIds() != null && !artist.getPinnedTrackIds().isEmpty()) {
            for (Long pid : artist.getPinnedTrackIds()) {
                trackRepository.findById(pid)
                        .filter(t -> "PUBLISHED".equals(t.getStatus()))
                        .map(mapper::toTrackDto)
                        .ifPresent(pinnedList::add);
            }
        }
        TrackDto pinned = !pinnedList.isEmpty() ? pinnedList.get(0) : null;
        if (pinned == null && artist.getPinnedTrackId() != null) {
            pinned = trackRepository.findById(artist.getPinnedTrackId())
                    .filter(t -> "PUBLISHED".equals(t.getStatus()))
                    .map(mapper::toTrackDto)
                    .orElse(null);
            if (pinned != null) pinnedList.add(pinned);
        }
        if (pinned == null && !tracks.isEmpty()) {
            pinned = mapper.toTrackDto(tracks.get(0));
            pinnedList.add(pinned);
        }

        boolean isFollowing = false;
        if (viewerUsername != null) {
            Optional<User> viewer = userRepository.findByUsername(viewerUsername);
            if (viewer.isPresent()) {
                isFollowing = interactionRepository.existsByUserIdAndTargetTypeAndTargetIdAndActionType(
                        viewer.get().getId(), "ARTIST", id, "FOLLOW"
                );
            }
        }

        List<String> genres = tracks.stream()
                .map(t -> t.getGenre() != null ? t.getGenre().getVietnameseName() : null)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        return ArtistDto.builder()
                .id(artist.getId())
                .name(mapper.displayArtistName(artist))
                .username(artist.getUsername())
                .avatarUrl(artist.getAvatarUrl())
                .bannerUrl(artist.getBannerUrl())
                .bio(artist.getBio())
                .monthlyListeners(artist.getMonthlyListeners())
                .followers(artist.getFollowersCount())
                .isVerified(artist.isVerified())
                .socialLinks(artist.getSocialLinks())
                .pinnedTrack(pinned)
                .pinnedTracks(pinnedList)
                .albums(albums.stream().map(a -> mapper.toAlbumDto(
                        a, trackRepository.findByAlbumIdAndStatusOrderByIdAsc(a.getId(), "PUBLISHED")
                )).toList())
                .tracks(tracks.stream().map(mapper::toTrackDto).toList())
                .isFollowing(isFollowing)
                .genres(genres.isEmpty() ? List.of("Independent", "Hi-Res Audio") : genres)
                .build();
    }

    @Transactional(readOnly = true)
    public PlaylistDto getPlaylistDetail(Long id) {
        Playlist p = playlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy playlist."));
        return mapper.toPlaylistDto(p, true);
    }

    @Transactional(readOnly = true)
    public List<CommentDto> getTrackComments(Long trackId, String viewerUsername) {
        return getTrackComments(trackId, viewerUsername, null);
    }

    @Transactional(readOnly = true)
    public List<CommentDto> getTrackComments(Long trackId, String viewerUsername, String demoToken) {
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        User viewer = viewerUsername != null ? userRepository.findByUsername(viewerUsername).orElse(null) : null;
        if (!canViewTrack(track, viewer, demoToken)) {
            throw new ResourceNotFoundException("Tác phẩm này hiện không khả dụng.");
        }
        return commentRepository.findByTrackIdOrderByCreatedAtDesc(trackId)
                .stream()
                .map(c -> mapper.toCommentDto(c, viewer))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> getCategories() {
        return categoryRepository.findAll().stream().map(mapper::toCategoryDto).toList();
    }
}
