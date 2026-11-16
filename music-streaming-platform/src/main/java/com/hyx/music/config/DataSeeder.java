package com.hyx.music.config;

import com.hyx.music.entity.*;
import com.hyx.music.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final BannerRepository bannerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Override
    @Transactional
    public void run(String... args) {
        try {
            jdbcTemplate.execute("ALTER TABLE tracks DROP CONSTRAINT IF EXISTS tracks_status_check");
            jdbcTemplate.execute(
                    "ALTER TABLE tracks ADD CONSTRAINT tracks_status_check " +
                    "CHECK (status IN ('PUBLISHED', 'PENDING_REVIEW', 'HIDDEN', 'REMOVED'))"
            );
        } catch (Exception e) {
            log.warn("Could not update tracks_status_check constraint: {}", e.getMessage());
        }

        // 1. Seed Demo Users (admin / artist / velvet / user - password: "123456")
        ensureUser(
                "admin",
                "admin@sonora.audio",
                "Quản Trị Viên Sonora",
                Role.ADMIN,
                null,
                "Điều phối kiểm duyệt nội dung và vận hành hệ thống lưu trữ âm thanh Sonora.",
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop",
                null,
                true,
                "ARTIST_PRO"
        );

        ensureUser(
                "artist",
                "artist@sonora.audio",
                "An Vũ",
                Role.ARTIST,
                "An Vũ & The Soundscapes",
                "Nghệ sĩ thu âm độc lập tại Hà Nội, theo đuổi chất âm analog mộc mạc trên băng từ và đĩa than 24-bit/96kHz.",
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop",
                true,
                "ARTIST_PRO"
        );

        ensureUser(
                "velvet",
                "velvet@sonora.audio",
                "Hans Zimmerli",
                Role.ARTIST,
                "The Velvet Quartet",
                "Tứ tấu Jazz thính phòng từ Zurich, chuyên thu âm trực tiếp Direct-to-Tape.",
                "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=400&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?q=80&w=1200&auto=format&fit=crop",
                true,
                "ARTIST_PRO"
        );

        ensureUser(
                "user",
                "user@sonora.audio",
                "Minh Khôi",
                Role.USER,
                null,
                "Người nghe nhạc Hi-Res & sưu tầm playlist đêm muộn.",
                "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=300&auto=format&fit=crop",
                null,
                false,
                "FREE"
        );

        // 2. Seed Base Categories (GENRE & MOOD)
        ensureCategory("GENRE", "jazz-acoustic", "Jazz & Acoustic", "Jazz & Mộc",
                "Giai điệu nhạc cụ mộc, saxophone và thu âm phòng thu ấm áp", "#FF3700", "Disc3",
                "https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=600&auto=format&fit=crop");
        ensureCategory("GENRE", "indie-lofi", "Indie & Lo-Fi", "Indie & Thư giãn",
                "Âm thanh độc lập mộc mạc, nhịp chậm sâu lắng", "#1D4ED8", "Headphones",
                "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop");
        ensureCategory("GENRE", "electronic-synth", "Electronic & Synth", "Điện tử & Synth",
                "Âm thanh tổng hợp hiện đại, synthwave và ambient", "#7C3AED", "Waves",
                "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop");
        ensureCategory("GENRE", "classical-piano", "Classical & Piano", "Cổ điển & Piano",
                "Độc tấu dương cầm và giao hưởng thính phòng", "#047857", "Music2",
                "https://images.unsplash.com/photo-1552422535-c45813c61732?q=80&w=600&auto=format&fit=crop");

        ensureCategory("MOOD", "midnight-chill", "Midnight Chill", "Đêm muộn êm dịu",
                "Phù hợp nghe lúc khuya, đọc sách hoặc thư giãn", "#0D0D0D", "Moon", null);
        ensureCategory("MOOD", "focus-study", "Deep Focus", "Tập trung cao độ",
                "Nhạc không lời giúp giữ nhịp làm việc ổn định", "#B45309", "Sparkles", null);
        ensureCategory("MOOD", "nostalgic", "Nostalgic Tape", "Hoài niệm Analog",
                "Cảm giác băng từ cổ điển, ấm áp và giàu hoài ức", "#BE123C", "Radio", null);

        // 3. Seed 1 generic homepage banner if empty (no fake tracks/albums)
        if (bannerRepository.count() == 0) {
            bannerRepository.save(Banner.builder()
                    .title("SONORA SOUND SYSTEM // KHO NHẠC CREATIVE COMMONS & STUDIO")
                    .subtitle("Khám phá danh mục âm thanh chất lượng cao và các tác phẩm mới phát hành từ cộng đồng nghệ sĩ.")
                    .imageUrl("/sanctuary_turntable.jpg")
                    .targetUrl("/search")
                    .displayOrder(1)
                    .isActive(true)
                    .build());
        }

        log.info("=== SONORA DATA SEEDER: Đã khởi tạo tài khoản mẫu và danh mục gốc (không seed bài hát mẫu). ===");
    }

    private User ensureUser(
            String username, String email, String fullName, Role role,
            String stageName, String bio, String avatarUrl, String bannerUrl,
            boolean verified, String subscriptionTier
    ) {
        return userRepository.findByUsername(username).orElseGet(() -> userRepository.save(
                User.builder()
                        .username(username)
                        .email(email)
                        .password(passwordEncoder.encode("123456"))
                        .fullName(fullName)
                        .role(role)
                        .enabled(true)
                        .stageName(stageName)
                        .bio(bio)
                        .avatarUrl(avatarUrl)
                        .bannerUrl(bannerUrl)
                        .isVerified(verified)
                        .notifyEnabled(true)
                        .subscriptionTier(subscriptionTier)
                        .subscriptionExpiresAt("ARTIST_PRO".equals(subscriptionTier) ? LocalDateTime.now().plusYears(1) : null)
                        .build()
        ));
    }

    private Category ensureCategory(
            String type, String code, String name, String vietnameseName,
            String description, String accentColor, String iconName, String coverUrl
    ) {
        return categoryRepository.findByCode(code).orElseGet(() -> categoryRepository.save(
                Category.builder()
                        .type(type)
                        .code(code)
                        .name(name)
                        .vietnameseName(vietnameseName)
                        .description(description)
                        .accentColor(accentColor)
                        .iconName(iconName)
                        .coverUrl(coverUrl)
                        .build()
        ));
    }
}
