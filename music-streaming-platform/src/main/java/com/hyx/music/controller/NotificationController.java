package com.hyx.music.controller;

import com.hyx.music.dto.MusicDtos.NotificationDto;
import com.hyx.music.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<NotificationDto>> getMyNotifications(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(notificationService.getMyNotifications(userDetails.getUsername()));
    }

    @PutMapping("/read-all")
    public ResponseEntity<Map<String, String>> markAllRead(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        notificationService.markAllRead(userDetails.getUsername());
        return ResponseEntity.ok(Map.of("message", "Đã đánh dấu tất cả là đã đọc."));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Map<String, String>> markRead(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id
    ) {
        notificationService.markRead(userDetails.getUsername(), id);
        return ResponseEntity.ok(Map.of("message", "Đã đọc."));
    }
}
