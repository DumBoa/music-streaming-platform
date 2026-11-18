package com.hyx.music.controller;

import com.hyx.music.dto.MusicDtos.*;
import com.hyx.music.service.LiveDiscoveryService;
import com.hyx.music.service.MusicCatalogService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/public")
@RequiredArgsConstructor
public class PublicMusicController {

    private final MusicCatalogService catalogService;
    private final LiveDiscoveryService liveDiscoveryService;

    @GetMapping("/home")
    public ResponseEntity<Map<String, Object>> getHome(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String mood,
            @RequestParam(defaultValue = "false") boolean refresh) {
        String username = userDetails != null ? userDetails.getUsername() : null;
        return ResponseEntity.ok(catalogService.getHomeFeed(username, mood, refresh));
    }

    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> search(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long genreId,
            @RequestParam(required = false) Long moodId,
            @RequestParam(defaultValue = "0") int page) {
        String username = userDetails != null ? userDetails.getUsername() : null;
        return ResponseEntity.ok(catalogService.search(username, q, genreId, moodId, page));
    }

    @PostMapping("/tracks/ensure")
    public ResponseEntity<TrackDto> ensureExternalTrack(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(liveDiscoveryService.ensureExternalTrack(body));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> getCategories() {
        return ResponseEntity.ok(catalogService.getCategories());
    }

    @GetMapping("/tracks/{id}")
    public ResponseEntity<TrackDto> getTrack(
            @PathVariable Long id,
            @RequestParam(required = false) String demo,
            @AuthenticationPrincipal UserDetails userDetails) {
        String username = userDetails != null ? userDetails.getUsername() : null;
        return ResponseEntity.ok(catalogService.getTrackDetail(id, username, demo));
    }

    @PostMapping("/tracks/{id}/play")
    public ResponseEntity<TrackDto> recordPlay(
            @PathVariable Long id,
            @RequestParam(required = false) String demo,
            @RequestParam(required = false) String source,
            @RequestParam(required = false) String region,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {
        String username = userDetails != null ? userDetails.getUsername() : null;
        String forwardedFor = request.getHeader("X-Forwarded-For");
        String clientIp = (forwardedFor != null && !forwardedFor.isBlank())
                ? forwardedFor.split(",")[0].trim()
                : request.getRemoteAddr();
        String acceptLanguage = request.getHeader("Accept-Language");
        return ResponseEntity
                .ok(catalogService.recordPlay(id, username, demo, source, region, clientIp, acceptLanguage));
    }

    @GetMapping("/albums/{id}")
    public ResponseEntity<AlbumDto> getAlbum(@PathVariable Long id) {
        return ResponseEntity.ok(catalogService.getAlbumDetail(id));
    }

    @GetMapping("/artists/{id}")
    public ResponseEntity<ArtistDto> getArtist(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        String username = userDetails != null ? userDetails.getUsername() : null;
        return ResponseEntity.ok(catalogService.getArtistDetail(id, username));
    }

    @GetMapping("/playlists/{id}")
    public ResponseEntity<PlaylistDto> getPlaylist(@PathVariable Long id) {
        return ResponseEntity.ok(catalogService.getPlaylistDetail(id));
    }

    @GetMapping("/tracks/{id}/comments")
    public ResponseEntity<List<CommentDto>> getComments(
            @PathVariable Long id,
            @RequestParam(required = false) String demo,
            @AuthenticationPrincipal UserDetails userDetails) {
        String username = userDetails != null ? userDetails.getUsername() : null;
        return ResponseEntity.ok(catalogService.getTrackComments(id, username, demo));
    }
}
