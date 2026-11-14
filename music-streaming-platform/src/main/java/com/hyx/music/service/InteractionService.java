package com.hyx.music.service;

import com.hyx.music.dto.MusicDtos.*;
import com.hyx.music.entity.*;
import com.hyx.music.exception.ResourceNotFoundException;
import com.hyx.music.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class InteractionService {

    private final UserService userService;
    private final TrackRepository trackRepository;
    private final AlbumRepository albumRepository;
    private final PlaylistRepository playlistRepository;
    private final PlaylistTrackRepository playlistTrackRepository;
    private final UserRepository userRepository;
    private final UserInteractionRepository interactionRepository;
    private final CommentRepository commentRepository;
    private final ModerationReportRepository reportRepository;
    private final SubscriptionService subscriptionService;
    private final MusicMapper mapper;

    private void requireInteractableTrack(Track track, User user) {
        if ("PUBLISHED".equals(track.getStatus())) return;
        boolean isOwner = user != null && track.getArtist() != null && user.getId().equals(track.getArtist().getId());
        boolean isAdmin = user != null && user.getRole() == Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new IllegalArgumentException("Không thể tương tác với tác phẩm chưa công khai hoặc đã bị gỡ.");
        }
    }

    @Transactional
    public Map<String, Object> toggleLikeTrack(String username, Long trackId) {
        User user = userService.getByUsername(username);
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        requireInteractableTrack(track, user);

        Optional<UserInteraction> existing = interactionRepository
                .findByUserIdAndTargetTypeAndTargetIdAndActionType(user.getId(), "TRACK", trackId, "LIKE");

        boolean liked;
        if (existing.isPresent()) {
            interactionRepository.delete(existing.get());
            track.setLikesCount(Math.max(0, track.getLikesCount() - 1));
            liked = false;
        } else {
            interactionRepository.save(UserInteraction.builder()
                    .user(user)
                    .targetType("TRACK")
                    .targetId(trackId)
                    .actionType("LIKE")
                    .build());
            track.setLikesCount(track.getLikesCount() + 1);
            liked = true;
        }
        trackRepository.save(track);
        return Map.of("liked", liked, "likesCount", track.getLikesCount());
    }

    @Transactional
    public Map<String, Object> toggleRepostTrack(String username, Long trackId) {
        User user = userService.getByUsername(username);
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        requireInteractableTrack(track, user);

        Optional<UserInteraction> existing = interactionRepository
                .findByUserIdAndTargetTypeAndTargetIdAndActionType(user.getId(), "TRACK", trackId, "REPOST");

        boolean reposted;
        if (existing.isPresent()) {
            interactionRepository.delete(existing.get());
            reposted = false;
        } else {
            interactionRepository.save(UserInteraction.builder()
                    .user(user)
                    .targetType("TRACK")
                    .targetId(trackId)
                    .actionType("REPOST")
                    .build());
            reposted = true;
        }
        long repostsCount = interactionRepository.countByTargetTypeAndTargetIdAndActionType("TRACK", trackId, "REPOST");
        return Map.of("reposted", reposted, "repostsCount", repostsCount);
    }

    @Transactional
    public Map<String, Object> toggleOfflineTrack(String username, Long trackId) {
        User user = subscriptionService.syncAndCheckExpiry(userService.getByUsername(username));
        if (!subscriptionService.isGoPlus(user)) {
            throw new AccessDeniedException("Tính năng Nghe ngoại tuyến (Offline Listening) yêu cầu gói Sonora Go+ hoặc Artist Pro!");
        }
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        requireInteractableTrack(track, user);

        Optional<UserInteraction> existing = interactionRepository
                .findByUserIdAndTargetTypeAndTargetIdAndActionType(user.getId(), "TRACK", trackId, "OFFLINE");

        boolean offlineSaved;
        if (existing.isPresent()) {
            interactionRepository.delete(existing.get());
            offlineSaved = false;
        } else {
            interactionRepository.save(UserInteraction.builder()
                    .user(user)
                    .targetType("TRACK")
                    .targetId(trackId)
                    .actionType("OFFLINE")
                    .build());
            offlineSaved = true;
        }
        return Map.of("offlineSaved", offlineSaved);
    }

    @Transactional
    public Map<String, Object> toggleSaveCollection(String username, String targetType, Long targetId) {
        User user = userService.getByUsername(username);
        String upper = targetType.toUpperCase();
        if (!"ALBUM".equals(upper) && !"PLAYLIST".equals(upper)) {
            throw new IllegalArgumentException("Loại bộ sưu tập không hợp lệ.");
        }

        Optional<UserInteraction> existing = interactionRepository
                .findByUserIdAndTargetTypeAndTargetIdAndActionType(user.getId(), upper, targetId, "SAVE");

        boolean saved;
        if (existing.isPresent()) {
            interactionRepository.delete(existing.get());
            saved = false;
        } else {
            interactionRepository.save(UserInteraction.builder()
                    .user(user)
                    .targetType(upper)
                    .targetId(targetId)
                    .actionType("SAVE")
                    .build());
            saved = true;
        }
        return Map.of("saved", saved);
    }

    @Transactional
    public Map<String, Object> toggleFollowArtist(String username, Long artistId) {
        User user = userService.getByUsername(username);
        User artist = userRepository.findById(artistId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nghệ sĩ."));

        Optional<UserInteraction> existing = interactionRepository
                .findByUserIdAndTargetTypeAndTargetIdAndActionType(user.getId(), "ARTIST", artistId, "FOLLOW");

        boolean following;
        if (existing.isPresent()) {
            interactionRepository.delete(existing.get());
            artist.setFollowersCount(Math.max(0, artist.getFollowersCount() - 1));
            following = false;
        } else {
            interactionRepository.save(UserInteraction.builder()
                    .user(user)
                    .targetType("ARTIST")
                    .targetId(artistId)
                    .actionType("FOLLOW")
                    .build());
            artist.setFollowersCount(artist.getFollowersCount() + 1);
            following = true;
        }
        userRepository.save(artist);
        return Map.of("following", following, "followersCount", artist.getFollowersCount());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getMyLibrary(String username) {
        User user = userService.getByUsername(username);

        List<Long> likedIds = interactionRepository
                .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(user.getId(), "LIKE", "TRACK")
                .stream().map(UserInteraction::getTargetId).toList();
        List<TrackDto> likedTracks = likedIds.stream()
                .map(id -> trackRepository.findById(id).orElse(null))
                .filter(t -> t != null && "PUBLISHED".equals(t.getStatus()))
                .map(mapper::toTrackDto)
                .toList();

        List<PlaylistDto> myPlaylists = playlistRepository.findByOwnerIdOrderByUpdatedAtDesc(user.getId())
                .stream().map(p -> mapper.toPlaylistDto(p, false)).toList();

        List<AlbumDto> savedAlbums = interactionRepository
                .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(user.getId(), "SAVE", "ALBUM")
                .stream()
                .map(ui -> albumRepository.findById(ui.getTargetId()).orElse(null))
                .filter(Objects::nonNull)
                .map(a -> mapper.toAlbumDto(a, trackRepository.findByAlbumIdAndStatusOrderByIdAsc(a.getId(), "PUBLISHED")))
                .toList();

        List<PlaylistDto> savedPlaylists = interactionRepository
                .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(user.getId(), "SAVE", "PLAYLIST")
                .stream()
                .map(ui -> playlistRepository.findById(ui.getTargetId()).orElse(null))
                .filter(Objects::nonNull)
                .map(p -> mapper.toPlaylistDto(p, false))
                .toList();

        List<ArtistDto> followedArtists = interactionRepository
                .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(user.getId(), "FOLLOW", "ARTIST")
                .stream()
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

        List<TrackDto> historyTracks = interactionRepository
                .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(user.getId(), "HISTORY", "TRACK")
                .stream()
                .limit(20)
                .map(ui -> trackRepository.findById(ui.getTargetId()).orElse(null))
                .filter(t -> t != null && "PUBLISHED".equals(t.getStatus()))
                .map(mapper::toTrackDto)
                .toList();

        List<Long> repostedIds = interactionRepository
                .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(user.getId(), "REPOST", "TRACK")
                .stream().map(UserInteraction::getTargetId).toList();
        List<TrackDto> repostedTracks = repostedIds.stream()
                .map(id -> trackRepository.findById(id).orElse(null))
                .filter(t -> t != null && "PUBLISHED".equals(t.getStatus()))
                .map(mapper::toTrackDto)
                .toList();

        List<Long> offlineIds = interactionRepository
                .findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(user.getId(), "OFFLINE", "TRACK")
                .stream().map(UserInteraction::getTargetId).toList();
        List<TrackDto> offlineTracks = offlineIds.stream()
                .map(id -> trackRepository.findById(id).orElse(null))
                .filter(t -> t != null && "PUBLISHED".equals(t.getStatus()))
                .map(mapper::toTrackDto)
                .toList();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("likedTrackIds", likedIds);
        res.put("likedTracks", likedTracks);
        res.put("repostedTrackIds", repostedIds);
        res.put("repostedTracks", repostedTracks);
        res.put("offlineTrackIds", offlineIds);
        res.put("offlineTracks", offlineTracks);
        res.put("playlists", myPlaylists);
        res.put("savedAlbums", savedAlbums);
        res.put("savedPlaylists", savedPlaylists);
        res.put("followedArtists", followedArtists);
        res.put("historyTracks", historyTracks);
        return res;
    }

    @Transactional
    public PlaylistDto createPlaylist(String username, String title, String description, String coverUrl) {
        User owner = userService.getByUsername(username);
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Tên playlist không được để trống.");
        }
        Playlist p = playlistRepository.save(Playlist.builder()
                .owner(owner)
                .title(title.trim())
                .description(description != null ? description.trim() : "")
                .coverUrl(coverUrl != null && !coverUrl.isBlank()
                        ? coverUrl.trim()
                        : "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop")
                .isOfficial(false)
                .isPublic(true)
                .build());
        return mapper.toPlaylistDto(p, true);
    }

    @Transactional
    public PlaylistDto updatePlaylist(String username, Long id, String title, String description, String coverUrl) {
        User user = userService.getByUsername(username);
        Playlist p = playlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy playlist."));
        if (!p.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không phải chủ sở hữu playlist này.");
        }
        if (title != null && !title.isBlank()) p.setTitle(title.trim());
        if (description != null) p.setDescription(description.trim());
        if (coverUrl != null && !coverUrl.isBlank()) p.setCoverUrl(coverUrl.trim());
        return mapper.toPlaylistDto(playlistRepository.save(p), true);
    }

    @Transactional
    public void deletePlaylist(String username, Long id) {
        User user = userService.getByUsername(username);
        Playlist p = playlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy playlist."));
        if (!p.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền xóa playlist này.");
        }
        playlistRepository.delete(p);
    }

    @Transactional
    public PlaylistDto addTrackToPlaylist(String username, Long playlistId, Long trackId) {
        User user = userService.getByUsername(username);
        Playlist p = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy playlist."));
        if (!p.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền sửa playlist này.");
        }
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));

        if (playlistTrackRepository.findByPlaylistIdAndTrackId(playlistId, trackId).isEmpty()) {
            int pos = playlistTrackRepository.countByPlaylistId(playlistId);
            playlistTrackRepository.save(PlaylistTrack.builder()
                    .playlist(p)
                    .track(track)
                    .position(pos)
                    .build());
        }
        return mapper.toPlaylistDto(p, true);
    }

    @Transactional
    public PlaylistDto removeTrackFromPlaylist(String username, Long playlistId, Long trackId) {
        User user = userService.getByUsername(username);
        Playlist p = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy playlist."));
        if (!p.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền sửa playlist này.");
        }
        playlistTrackRepository.deleteByPlaylistIdAndTrackId(playlistId, trackId);
        return mapper.toPlaylistDto(p, true);
    }

    @Transactional
    public PlaylistDto reorderPlaylistTracks(String username, Long playlistId, List<Long> trackIds) {
        User user = userService.getByUsername(username);
        Playlist p = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy playlist."));
        if (!p.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Bạn không có quyền sửa playlist này.");
        }
        List<PlaylistTrack> existing = playlistTrackRepository.findByPlaylistIdOrderByPositionAsc(playlistId);
        Map<Long, PlaylistTrack> map = new HashMap<>();
        for (PlaylistTrack pt : existing) {
            map.put(pt.getTrack().getId(), pt);
        }
        int pos = 0;
        for (Long tid : trackIds) {
            PlaylistTrack pt = map.get(tid);
            if (pt != null) {
                pt.setPosition(pos++);
                playlistTrackRepository.save(pt);
            }
        }
        return mapper.toPlaylistDto(p, true);
    }

    @Transactional
    public CommentDto addComment(String username, Long trackId, String content) {
        return addComment(username, trackId, content, null);
    }

    @Transactional
    public CommentDto addComment(String username, Long trackId, String content, Integer atSecond) {
        User user = userService.getByUsername(username);
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        requireInteractableTrack(track, user);
        if (track.isQuietMode() && (track.getArtist() == null || !track.getArtist().getId().equals(user.getId()))) {
            throw new IllegalArgumentException("Chủ tác phẩm đang bật Quiet Mode (tạm đóng bình luận công khai).");
        }
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Nội dung bình luận không được để trống.");
        }
        Comment saved = commentRepository.save(Comment.builder()
                .track(track)
                .user(user)
                .content(content.trim())
                .atSecond(atSecond)
                .build());
        return mapper.toCommentDto(saved, user);
    }

    @Transactional
    public void deleteComment(String username, Long commentId) {
        User user = userService.getByUsername(username);
        Comment c = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bình luận."));
        boolean isOwner = c.getUser().getId().equals(user.getId());
        boolean isTrackArtist = c.getTrack().getArtist().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;
        if (!isOwner && !isTrackArtist && !isAdmin) {
            throw new AccessDeniedException("Bạn không có quyền xóa bình luận này.");
        }
        commentRepository.delete(c);
    }

    @Transactional
    public ModerationReportDto submitReport(String username, Long trackId, String reason, String evidenceNote) {
        User reporter = userService.getByUsername(username);
        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài hát."));
        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException("Vui lòng chọn lý do báo cáo.");
        }
        ModerationReport report = reportRepository.save(ModerationReport.builder()
                .reporter(reporter)
                .track(track)
                .targetUser(track.getArtist())
                .reason(reason.trim())
                .evidenceNote(evidenceNote != null ? evidenceNote.trim() : "")
                .status("PENDING")
                .build());
        return mapper.toReportDto(report);
    }
}
