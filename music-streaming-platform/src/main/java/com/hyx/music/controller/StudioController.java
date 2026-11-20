package com.hyx.music.controller;

import com.hyx.music.dto.MusicDtos.*;
import com.hyx.music.dto.UpdateProfileRequest;
import com.hyx.music.dto.UserProfileResponse;
import com.hyx.music.service.StudioService;
import com.hyx.music.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/studio")
@RequiredArgsConstructor
public class StudioController {

    private final StudioService studioService;
    private final UserService userService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(studioService.getDashboard(userDetails.getUsername()));
    }

    @PostMapping("/tracks")
    public ResponseEntity<TrackDto> createTrack(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.ok(studioService.createTrack(userDetails.getUsername(), body));
    }

    @PutMapping("/tracks/{id}")
    public ResponseEntity<TrackDto> updateTrack(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.ok(studioService.updateTrack(userDetails.getUsername(), id, body));
    }

    @PatchMapping("/tracks/{id}/visibility")
    public ResponseEntity<TrackDto> toggleVisibility(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(studioService.toggleVisibility(userDetails.getUsername(), id));
    }

    @DeleteMapping("/tracks/{id}")
    public ResponseEntity<Map<String, String>> deleteTrack(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        studioService.deleteTrack(userDetails.getUsername(), id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa bài hát."));
    }

    @GetMapping("/tracks/{id}/insights")
    public ResponseEntity<Map<String, Object>> getTrackInsights(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestParam(defaultValue = "14") int days
    ) {
        return ResponseEntity.ok(studioService.getTrackInsights(userDetails.getUsername(), id, days));
    }

    @PostMapping("/tracks/{id}/pin")
    public ResponseEntity<Map<String, Object>> pinTrack(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(studioService.pinTrack(userDetails.getUsername(), id));
    }

    @PostMapping("/tracks/{id}/promote")
    public ResponseEntity<TrackDto> togglePromote(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(studioService.togglePromoteTrack(userDetails.getUsername(), id));
    }

    @PostMapping("/tracks/{id}/monetize")
    public ResponseEntity<TrackDto> toggleMonetize(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(studioService.toggleMonetizeTrack(userDetails.getUsername(), id));
    }

    @PostMapping("/tracks/{id}/mastering")
    public ResponseEntity<TrackDto> applyMastering(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(studioService.applyMastering(
                userDetails.getUsername(), id, body != null ? body.get("preset") : "LOSSLESS_WIDE"
        ));
    }

    @PostMapping("/tracks/{id}/distribute")
    @SuppressWarnings("unchecked")
    public ResponseEntity<TrackDto> distribute(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        List<String> platforms = body != null && body.get("platforms") instanceof List<?> raw
                ? raw.stream().map(String::valueOf).toList()
                : List.of();
        return ResponseEntity.ok(studioService.distributeTrack(userDetails.getUsername(), id, platforms));
    }

    @PutMapping("/tracks/{id}/splits")
    @SuppressWarnings("unchecked")
    public ResponseEntity<TrackDto> updateSplits(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        List<Map<String, Object>> splits = body != null && body.get("splits") instanceof List<?> raw
                ? (List<Map<String, Object>>) raw
                : List.of();
        return ResponseEntity.ok(studioService.updateSplitPay(userDetails.getUsername(), id, splits));
    }

    @PostMapping("/tracks/{id}/quiet-mode")
    public ResponseEntity<TrackDto> toggleQuietMode(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(studioService.toggleQuietMode(userDetails.getUsername(), id));
    }

    @PostMapping("/tracks/{id}/go-plus")
    public ResponseEntity<TrackDto> toggleGoPlus(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(studioService.toggleGoPlusOnly(userDetails.getUsername(), id));
    }

    @GetMapping("/support")
    public ResponseEntity<List<SupportTicketDto>> getSupportTickets(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(studioService.getSupportTickets(userDetails.getUsername()));
    }

    @PostMapping("/support")
    public ResponseEntity<SupportTicketDto> createSupportTicket(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(studioService.createSupportTicket(
                userDetails.getUsername(),
                body.get("subject"),
                body.get("category"),
                body.get("message")
        ));
    }

    @PutMapping("/tracks/bulk")
    public ResponseEntity<Map<String, Object>> bulkTrackAction(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.ok(studioService.bulkTrackAction(userDetails.getUsername(), body));
    }

    @PostMapping("/albums")
    public ResponseEntity<AlbumDto> createAlbum(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.ok(studioService.createAlbum(userDetails.getUsername(), body));
    }

    @PutMapping("/albums/{id}")
    public ResponseEntity<AlbumDto> updateAlbum(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.ok(studioService.updateAlbum(userDetails.getUsername(), id, body));
    }

    @DeleteMapping("/albums/{id}")
    public ResponseEntity<Map<String, String>> deleteAlbum(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        studioService.deleteAlbum(userDetails.getUsername(), id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa Album."));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserProfileResponse> updateArtistProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody UpdateProfileRequest request
    ) {
        studioService.requireArtistPro(userDetails.getUsername(), "Hồ sơ Kênh Nghệ sĩ");
        return ResponseEntity.ok(userService.updateProfile(userDetails.getUsername(), request));
    }

    @PostMapping("/reports/{reportId}/appeal")
    public ResponseEntity<ModerationReportDto> appealReport(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long reportId,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(studioService.submitAppeal(
                userDetails.getUsername(), reportId, body.get("appealNote")
        ));
    }
}
