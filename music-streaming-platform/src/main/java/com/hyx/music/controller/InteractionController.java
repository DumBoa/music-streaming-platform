package com.hyx.music.controller;

import com.hyx.music.dto.MusicDtos.*;
import com.hyx.music.service.InteractionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class InteractionController {

    private final InteractionService interactionService;

    @PostMapping("/tracks/{id}/like")
    public ResponseEntity<Map<String, Object>> toggleLike(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(interactionService.toggleLikeTrack(userDetails.getUsername(), id));
    }

    @PostMapping("/tracks/{id}/repost")
    public ResponseEntity<Map<String, Object>> toggleRepost(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(interactionService.toggleRepostTrack(userDetails.getUsername(), id));
    }

    @PostMapping("/tracks/{id}/offline")
    public ResponseEntity<Map<String, Object>> toggleOffline(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(interactionService.toggleOfflineTrack(userDetails.getUsername(), id));
    }

    @PostMapping("/collections/{type}/{id}/save")
    public ResponseEntity<Map<String, Object>> toggleSave(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String type,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(interactionService.toggleSaveCollection(userDetails.getUsername(), type, id));
    }

    @PostMapping("/artists/{id}/follow")
    public ResponseEntity<Map<String, Object>> toggleFollow(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(interactionService.toggleFollowArtist(userDetails.getUsername(), id));
    }

    @GetMapping("/library")
    public ResponseEntity<Map<String, Object>> getLibrary(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(interactionService.getMyLibrary(userDetails.getUsername()));
    }

    @PostMapping("/playlists")
    public ResponseEntity<PlaylistDto> createPlaylist(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(interactionService.createPlaylist(
                userDetails.getUsername(),
                body.get("title"),
                body.get("description"),
                body.get("coverUrl")
        ));
    }

    @PutMapping("/playlists/{id}")
    public ResponseEntity<PlaylistDto> updatePlaylist(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(interactionService.updatePlaylist(
                userDetails.getUsername(), id, body.get("title"), body.get("description"), body.get("coverUrl")
        ));
    }

    @DeleteMapping("/playlists/{id}")
    public ResponseEntity<Map<String, String>> deletePlaylist(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        interactionService.deletePlaylist(userDetails.getUsername(), id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa playlist."));
    }

    @PostMapping("/playlists/{id}/tracks")
    public ResponseEntity<PlaylistDto> addTrackToPlaylist(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestBody Map<String, Long> body
    ) {
        return ResponseEntity.ok(interactionService.addTrackToPlaylist(
                userDetails.getUsername(), id, body.get("trackId")
        ));
    }

    @DeleteMapping("/playlists/{id}/tracks/{trackId}")
    public ResponseEntity<PlaylistDto> removeTrackFromPlaylist(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @PathVariable Long trackId
    ) {
        return ResponseEntity.ok(interactionService.removeTrackFromPlaylist(
                userDetails.getUsername(), id, trackId
        ));
    }

    @PutMapping("/playlists/{id}/reorder")
    public ResponseEntity<PlaylistDto> reorderPlaylist(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestBody Map<String, List<Long>> body
    ) {
        return ResponseEntity.ok(interactionService.reorderPlaylistTracks(
                userDetails.getUsername(), id, body.getOrDefault("trackIds", List.of())
        ));
    }

    @PostMapping("/tracks/{id}/comments")
    public ResponseEntity<CommentDto> addComment(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        String content = body.get("content") != null ? String.valueOf(body.get("content")) : null;
        Integer atSecond = null;
        if (body.get("atSecond") != null && !String.valueOf(body.get("atSecond")).isBlank()) {
            atSecond = Math.max(0, Integer.parseInt(String.valueOf(body.get("atSecond"))));
        }
        return ResponseEntity.ok(interactionService.addComment(
                userDetails.getUsername(), id, content, atSecond
        ));
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<Map<String, String>> deleteComment(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long commentId
    ) {
        interactionService.deleteComment(userDetails.getUsername(), commentId);
        return ResponseEntity.ok(Map.of("message", "Đã xóa bình luận."));
    }

    @PostMapping("/reports")
    public ResponseEntity<ModerationReportDto> submitReport(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, Object> body
    ) {
        Long trackId = Long.valueOf(String.valueOf(body.get("trackId")));
        String reason = String.valueOf(body.get("reason"));
        String evidenceNote = body.get("evidenceNote") != null ? String.valueOf(body.get("evidenceNote")) : "";
        return ResponseEntity.ok(interactionService.submitReport(
                userDetails.getUsername(), trackId, reason, evidenceNote
        ));
    }
}
