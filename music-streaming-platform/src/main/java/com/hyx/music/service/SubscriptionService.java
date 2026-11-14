package com.hyx.music.service;

import com.hyx.music.dto.AuthResponse;
import com.hyx.music.dto.MusicDtos.TransactionDto;
import com.hyx.music.entity.Role;
import com.hyx.music.entity.Transaction;
import com.hyx.music.entity.User;
import com.hyx.music.repository.TransactionRepository;
import com.hyx.music.repository.UserRepository;
import com.hyx.music.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final UserService userService;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final JwtService jwtService;
    private final NotificationService notificationService;
    private final MusicMapper mapper;

    public boolean isExpiredWithoutAutoRenew(User user) {
        return user != null
                && user.getRole() != Role.ADMIN
                && user.getSubscriptionExpiresAt() != null
                && user.getSubscriptionExpiresAt().isBefore(LocalDateTime.now())
                && !user.isAutoRenew();
    }

    @Transactional
    public User syncAndCheckExpiry(User user) {
        if (user == null) return null;
        if (isExpiredWithoutAutoRenew(user) && !"FREE".equalsIgnoreCase(user.getSubscriptionTier())) {
            user.setSubscriptionTier("FREE");
            user.setSubscriptionExpiresAt(null);
            if (user.getRole() == Role.ARTIST) {
                user.setRole(Role.USER);
            }
            return userRepository.save(user);
        }
        return user;
    }

    public boolean isArtistPro(User user) {
        if (user == null) return false;
        if (user.getRole() == Role.ADMIN) return true;
        if (isExpiredWithoutAutoRenew(user)) return false;
        return user.getRole() == Role.ARTIST || "ARTIST_PRO".equalsIgnoreCase(user.getSubscriptionTier());
    }

    public boolean isGoPlus(User user) {
        if (user == null) return false;
        if (isArtistPro(user)) return true;
        if (isExpiredWithoutAutoRenew(user)) return false;
        return "GO_PLUS".equalsIgnoreCase(user.getSubscriptionTier());
    }

    @Transactional
    public Map<String, Object> getMySubscription(String username) {
        User user = syncAndCheckExpiry(userService.getByUsername(username));
        List<TransactionDto> txs = transactionRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(mapper::toTransactionDto).toList();

        Map<String, Object> res = new LinkedHashMap<>();
        boolean isArtistPro = isArtistPro(user);
        boolean isGoPlus = isGoPlus(user);
        res.put("role", user.getRole().name());
        res.put("subscriptionTier", user.getSubscriptionTier());
        res.put("isGoPlus", isGoPlus);
        res.put("isArtistPro", isArtistPro);
        res.put("subscriptionExpiresAt", user.getSubscriptionExpiresAt());
        res.put("autoRenew", user.isAutoRenew());
        res.put("transactions", txs);
        return res;
    }

    @Transactional
    public Map<String, Object> upgradeSubscription(String username, String planName, String paymentMethod) {
        User user = userService.getByUsername(username);
        String cleanPlan = (planName != null && !planName.isBlank()) ? planName.trim().toUpperCase() : "ARTIST_PRO_MONTHLY";
        String cleanMethod = (paymentMethod != null && !paymentMethod.isBlank()) ? paymentMethod.trim() : "VIETQR";
        boolean isGoPlusPlan = cleanPlan.startsWith("GO_PLUS");
        boolean isYearly = cleanPlan.contains("YEAR");

        BigDecimal amount;
        if (isGoPlusPlan) {
            amount = isYearly ? new BigDecimal("490000") : new BigDecimal("49000");
        } else {
            amount = isYearly ? new BigDecimal("990000") : new BigDecimal("99000");
        }

        LocalDateTime now = LocalDateTime.now();
        Transaction tx = transactionRepository.save(Transaction.builder()
                .user(user)
                .orderCode("SNR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .planName(cleanPlan)
                .amount(amount)
                .currency("VND")
                .paymentMethod(cleanMethod)
                .status("SUCCESS")
                .paidAt(now)
                .build());

        if (isGoPlusPlan) {
            // Upgrade listener tier without promoting USER role to ARTIST unless already ARTIST/ADMIN
            if (!"ARTIST_PRO".equals(user.getSubscriptionTier())) {
                user.setSubscriptionTier("GO_PLUS");
            }
        } else {
            if (user.getRole() == Role.USER) {
                user.setRole(Role.ARTIST);
            }
            if (user.getStageName() == null || user.getStageName().isBlank()) {
                user.setStageName(user.getFullName() != null && !user.getFullName().isBlank()
                        ? user.getFullName()
                        : user.getUsername());
            }
            user.setSubscriptionTier("ARTIST_PRO");
        }

        LocalDateTime baseExpiry = (user.getSubscriptionExpiresAt() != null && user.getSubscriptionExpiresAt().isAfter(now))
                ? user.getSubscriptionExpiresAt()
                : now;
        user.setSubscriptionExpiresAt(isYearly ? baseExpiry.plusYears(1) : baseExpiry.plusMonths(1));
        user.setAutoRenew(true);

        User savedUser = userRepository.save(user);
        String freshToken = jwtService.generateToken(savedUser);
        AuthResponse auth = AuthResponse.builder()
                .token(freshToken)
                .type("Bearer")
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .fullName(savedUser.getFullName())
                .avatarUrl(savedUser.getAvatarUrl())
                .stageName(savedUser.getStageName())
                .role(savedUser.getRole().name())
                .subscriptionTier(savedUser.getSubscriptionTier())
                .build();

        notificationService.notifyUser(
                savedUser,
                isGoPlusPlan ? "Kích hoạt gói Sonora Go+ thành công" : "Kích hoạt gói Artist Pro thành công",
                isGoPlusPlan
                        ? "Tài khoản của bạn đã mở khóa Sonora Go+ (" + tx.getOrderCode() + "): Không quảng cáo, Nghe Offline, Full Catalog, Hi-Res & DJ Deck!"
                        : "Tài khoản của bạn đã được nâng cấp lên ARTIST PRO (" + tx.getOrderCode() + "). Toàn bộ Artist Studio & AI Mastering/Distribution đã sẵn sàng!",
                "SUBSCRIPTION",
                isGoPlusPlan ? "/library" : "/studio/analytics"
        );

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("auth", auth);
        res.put("transaction", mapper.toTransactionDto(tx));
        res.put("subscriptionTier", savedUser.getSubscriptionTier());
        res.put("subscriptionExpiresAt", savedUser.getSubscriptionExpiresAt());
        res.put("autoRenew", savedUser.isAutoRenew());
        return res;
    }

    @Transactional
    public Map<String, Object> cancelAutoRenew(String username) {
        User user = userService.getByUsername(username);
        user.setAutoRenew(false);
        userRepository.save(user);
        return Map.of("autoRenew", false, "message", "Đã hủy tự động gia hạn gói Artist Pro.");
    }
}
