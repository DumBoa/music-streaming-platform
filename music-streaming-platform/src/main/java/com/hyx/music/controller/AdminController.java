package com.hyx.music.controller;

import com.hyx.music.dto.MusicDtos.*;
import com.hyx.music.dto.UserProfileResponse;
import com.hyx.music.service.AdminService;
import com.hyx.music.service.JamendoImportService;
import com.hyx.music.service.LiveDiscoveryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final JamendoImportService jamendoImportService;
    private final LiveDiscoveryService liveDiscoveryService;

    @PostMapping("/jamendo/import")
    public ResponseEntity<Map<String, Object>> importFromJamendo(@RequestBody(required = false) Map<String, Object> body) {
        String tag = body != null && body.get("tag") != null ? String.valueOf(body.get("tag")) : null;
        String search = body != null && body.get("search") != null ? String.valueOf(body.get("search")) : null;
        int limit = body != null && body.get("limit") != null ? Integer.parseInt(String.valueOf(body.get("limit"))) : 10;
        return ResponseEntity.ok(jamendoImportService.importTracks(tag, search, limit));
    }

    @PostMapping("/itunes/import")
    public ResponseEntity<Map<String, Object>> importFromItunes(@RequestBody(required = false) Map<String, Object> body) {
        String term = body != null && body.get("term") != null ? String.valueOf(body.get("term")) : "v-pop";
        int limit = body != null && body.get("limit") != null ? Integer.parseInt(String.valueOf(body.get("limit"))) : 10;
        return ResponseEntity.ok(liveDiscoveryService.importItunesTracks(term, limit));
    }

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        return ResponseEntity.ok(adminService.getOverview());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserProfileResponse>> getUsers(@RequestParam(required = false) String q) {
        return ResponseEntity.ok(adminService.getUsers(q));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<UserProfileResponse> updateUser(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.ok(adminService.updateUser(id, body));
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<TransactionDto>> getTransactions() {
        return ResponseEntity.ok(adminService.getAllTransactions());
    }

    @GetMapping("/reports")
    public ResponseEntity<List<ModerationReportDto>> getReports() {
        return ResponseEntity.ok(adminService.getAllReports());
    }

    @PutMapping("/reports/{id}/resolve")
    public ResponseEntity<ModerationReportDto> resolveReport(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(adminService.resolveReport(
                id, userDetails.getUsername(), body.get("action"), body.get("adminNote")
        ));
    }

    @GetMapping("/tracks")
    public ResponseEntity<List<TrackDto>> getAllTracks() {
        return ResponseEntity.ok(adminService.getAllTracksForAdmin());
    }

    @PutMapping("/tracks/{id}/status")
    public ResponseEntity<TrackDto> setTrackStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(adminService.setTrackStatus(id, body.get("status")));
    }

    @DeleteMapping("/tracks/{id}")
    public ResponseEntity<Map<String, String>> deleteTrack(@PathVariable Long id) {
        adminService.deleteTrackPermanently(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa vĩnh viễn bài hát."));
    }

    @PostMapping("/fingerprints/index-all")
    public ResponseEntity<Map<String, Object>> indexAllFingerprints() {
        return ResponseEntity.ok(adminService.indexAllFingerprints());
    }

    @PostMapping("/tracks/{id}/scan")
    public ResponseEntity<TrackDto> scanTrack(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.scanTrackWithChromaprint(id));
    }

    @GetMapping("/albums")
    public ResponseEntity<List<AlbumDto>> getAllAlbums() {
        return ResponseEntity.ok(adminService.getAllAlbumsForAdmin());
    }

    @PatchMapping("/albums/{id}/toggle")
    public ResponseEntity<AlbumDto> toggleAlbum(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleAlbumPublish(id));
    }

    @DeleteMapping("/albums/{id}")
    public ResponseEntity<Map<String, String>> deleteAlbum(@PathVariable Long id) {
        adminService.deleteAlbum(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa Album."));
    }

    @GetMapping("/comments")
    public ResponseEntity<List<CommentDto>> getAllComments(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(adminService.getAllCommentsForAdmin(userDetails.getUsername()));
    }

    @DeleteMapping("/comments/{id}")
    public ResponseEntity<Map<String, String>> deleteComment(@PathVariable Long id) {
        adminService.deleteComment(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa bình luận."));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> getCategories() {
        return ResponseEntity.ok(adminService.getCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<CategoryDto> createCategory(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(adminService.createCategory(body));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<CategoryDto> updateCategory(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(adminService.updateCategory(id, body));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Map<String, String>> deleteCategory(@PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa danh mục."));
    }

    @GetMapping("/banners")
    public ResponseEntity<List<BannerDto>> getBanners() {
        return ResponseEntity.ok(adminService.getBanners());
    }

    @PostMapping("/banners")
    public ResponseEntity<BannerDto> createBanner(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(adminService.createBanner(body));
    }

    @PutMapping("/banners/{id}")
    public ResponseEntity<BannerDto> updateBanner(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(adminService.updateBanner(id, body));
    }

    @PatchMapping("/banners/{id}/toggle")
    public ResponseEntity<BannerDto> toggleBanner(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleBanner(id));
    }

    @DeleteMapping("/banners/{id}")
    public ResponseEntity<Map<String, String>> deleteBanner(@PathVariable Long id) {
        adminService.deleteBanner(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa banner."));
    }

    @GetMapping("/playlists")
    public ResponseEntity<List<PlaylistDto>> getOfficialPlaylists() {
        return ResponseEntity.ok(adminService.getOfficialPlaylists());
    }

    @PostMapping("/playlists")
    public ResponseEntity<PlaylistDto> createOfficialPlaylist(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.ok(adminService.createOfficialPlaylist(userDetails.getUsername(), body));
    }

    @PutMapping("/playlists/{id}")
    public ResponseEntity<PlaylistDto> updateOfficialPlaylist(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(adminService.updateOfficialPlaylist(id, body));
    }

    @DeleteMapping("/playlists/{id}")
    public ResponseEntity<Map<String, String>> deletePlaylist(@PathVariable Long id) {
        adminService.deletePlaylist(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa playlist."));
    }

    @PostMapping("/notifications/send")
    public ResponseEntity<Map<String, Object>> sendNotification(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(adminService.sendAdminNotification(body));
    }

    @GetMapping("/support")
    public ResponseEntity<List<SupportTicketDto>> getSupportTickets() {
        return ResponseEntity.ok(adminService.getAllSupportTickets());
    }

    @PutMapping("/support/{id}")
    public ResponseEntity<SupportTicketDto> replySupportTicket(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(adminService.replySupportTicket(id, body.get("status"), body.get("adminReply")));
    }
}
