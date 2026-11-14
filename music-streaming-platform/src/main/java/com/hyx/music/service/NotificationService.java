package com.hyx.music.service;

import com.hyx.music.dto.MusicDtos.NotificationDto;
import com.hyx.music.entity.Notification;
import com.hyx.music.entity.User;
import com.hyx.music.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserService userService;

    public List<NotificationDto> getMyNotifications(String username) {
        User user = userService.getByUsername(username);
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(n -> NotificationDto.builder()
                        .id(n.getId())
                        .title(n.getTitle())
                        .message(n.getMessage())
                        .type(n.getType())
                        .linkUrl(n.getLinkUrl())
                        .isRead(n.isRead())
                        .createdAt(n.getCreatedAt())
                        .build())
                .toList();
    }

    @Transactional
    public void markAllRead(String username) {
        User user = userService.getByUsername(username);
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        for (Notification n : list) {
            n.setRead(true);
        }
        notificationRepository.saveAll(list);
    }

    @Transactional
    public void markRead(String username, Long id) {
        User user = userService.getByUsername(username);
        notificationRepository.findById(id).ifPresent(n -> {
            if (n.getUser().getId().equals(user.getId())) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        });
    }

    @Transactional
    public void notifyUser(User targetUser, String title, String message, String type, String linkUrl) {
        if (targetUser == null || !targetUser.isNotifyEnabled()) return;
        notificationRepository.save(Notification.builder()
                .user(targetUser)
                .title(title)
                .message(message)
                .type(type)
                .linkUrl(linkUrl)
                .isRead(false)
                .build());
    }
}
