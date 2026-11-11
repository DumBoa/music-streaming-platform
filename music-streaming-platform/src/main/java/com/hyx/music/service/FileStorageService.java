package com.hyx.music.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_FOLDERS = Set.of("audio", "images", "covers", "general");
    private static final Set<String> AUDIO_EXTENSIONS = Set.of(".mp3", ".wav", ".ogg", ".flac", ".m4a");
    private static final Set<String> IMAGE_EXTENSIONS = Set.of(".jpg", ".jpeg", ".png", ".webp");

    private static final Map<String, Set<String>> ALLOWED_MIME_TYPES = Map.ofEntries(
            Map.entry(".mp3", Set.of("audio/mpeg", "audio/mp3", "audio/mpeg3", "audio/x-mpeg-3")),
            Map.entry(".wav", Set.of("audio/wav", "audio/wave", "audio/x-wav", "audio/vnd.wave")),
            Map.entry(".ogg", Set.of("audio/ogg", "application/ogg", "audio/vorbis", "audio/opus")),
            Map.entry(".flac", Set.of("audio/flac", "audio/x-flac")),
            Map.entry(".m4a", Set.of("audio/mp4", "audio/x-m4a", "audio/m4a", "audio/aac", "video/mp4")),
            Map.entry(".jpg", Set.of("image/jpeg", "image/jpg", "image/pjpeg")),
            Map.entry(".jpeg", Set.of("image/jpeg", "image/jpg", "image/pjpeg")),
            Map.entry(".png", Set.of("image/png")),
            Map.entry(".webp", Set.of("image/webp"))
    );

    private final Path rootLocation;

    public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.rootLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.rootLocation);
        } catch (IOException e) {
            throw new IllegalStateException("Không thể khởi tạo thư mục lưu trữ file.", e);
        }
    }

    public String storeFile(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File tải lên không được để trống.");
        }

        String safeFolder = (folder == null || folder.isBlank())
                ? "general"
                : folder.trim().toLowerCase(Locale.ROOT);
        if (!ALLOWED_FOLDERS.contains(safeFolder)) {
            throw new IllegalArgumentException("Thư mục lưu trữ không hợp lệ.");
        }

        String originalName = StringUtils.cleanPath(
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "file"
        );
        if (originalName.contains("..")) {
            throw new IllegalArgumentException("Tên file không hợp lệ.");
        }

        String ext = extractExtension(originalName);
        validateExtensionForFolder(ext, safeFolder);
        validateContentType(file.getContentType(), ext);
        validateMagicBytes(file, ext);

        String storedFilename = UUID.randomUUID() + ext;

        try {
            Path targetDir = this.rootLocation.resolve(safeFolder).normalize();
            Files.createDirectories(targetDir);
            Path targetFile = targetDir.resolve(storedFilename).normalize();
            if (!targetFile.startsWith(this.rootLocation)) {
                throw new IllegalArgumentException("Đường dẫn file không hợp lệ.");
            }
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, targetFile, StandardCopyOption.REPLACE_EXISTING);
            }
            return "/uploads/" + safeFolder + "/" + storedFilename;
        } catch (IOException e) {
            throw new IllegalStateException("Lỗi khi lưu file: " + originalName, e);
        }
    }

    private String extractExtension(String filename) {
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex < 0 || dotIndex == filename.length() - 1) {
            throw new IllegalArgumentException("File tải lên phải có phần mở rộng hợp lệ.");
        }
        return filename.substring(dotIndex).toLowerCase(Locale.ROOT);
    }

    private void validateExtensionForFolder(String ext, String safeFolder) {
        boolean allowed = switch (safeFolder) {
            case "audio" -> AUDIO_EXTENSIONS.contains(ext);
            case "covers", "images" -> IMAGE_EXTENSIONS.contains(ext);
            case "general" -> AUDIO_EXTENSIONS.contains(ext) || IMAGE_EXTENSIONS.contains(ext);
            default -> false;
        };
        if (!allowed) {
            throw new IllegalArgumentException("Định dạng file '" + ext + "' không được phép tải lên thư mục '" + safeFolder + "'.");
        }
    }

    private void validateContentType(String rawContentType, String ext) {
        if (rawContentType == null || rawContentType.isBlank()) {
            return;
        }
        String normalized = rawContentType.toLowerCase(Locale.ROOT).split(";")[0].trim();
        if ("application/octet-stream".equals(normalized)) {
            // Fall through to strict magic-bytes inspection for generic binary uploads
            return;
        }
        Set<String> allowedMimes = ALLOWED_MIME_TYPES.getOrDefault(ext, Set.of());
        if (!allowedMimes.contains(normalized)) {
            throw new IllegalArgumentException("Content-Type '" + normalized + "' không khớp với định dạng '" + ext + "'.");
        }
    }

    private void validateMagicBytes(MultipartFile file, String ext) {
        byte[] header = new byte[16];
        int bytesRead;
        try (InputStream in = file.getInputStream()) {
            bytesRead = in.readNBytes(header, 0, header.length);
        } catch (IOException e) {
            throw new IllegalArgumentException("Không thể đọc nội dung file tải lên.");
        }
        if (bytesRead < 3 || !matchesMagicSignature(header, bytesRead, ext)) {
            throw new IllegalArgumentException("Nội dung file không đúng chữ ký định dạng '" + ext + "'.");
        }
    }

    private boolean matchesMagicSignature(byte[] b, int len, String ext) {
        return switch (ext) {
            case ".mp3" -> (len >= 3 && b[0] == 'I' && b[1] == 'D' && b[2] == '3')
                    || ((b[0] & 0xFF) == 0xFF && (b[1] & 0xE0) == 0xE0);
            case ".wav" -> len >= 12
                    && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                    && b[8] == 'W' && b[9] == 'A' && b[10] == 'V' && b[11] == 'E';
            case ".ogg" -> len >= 4
                    && b[0] == 'O' && b[1] == 'g' && b[2] == 'g' && b[3] == 'S';
            case ".flac" -> len >= 4
                    && b[0] == 'f' && b[1] == 'L' && b[2] == 'a' && b[3] == 'C';
            case ".m4a" -> len >= 8
                    && b[4] == 'f' && b[5] == 't' && b[6] == 'y' && b[7] == 'p';
            case ".jpg", ".jpeg" -> len >= 3
                    && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF;
            case ".png" -> len >= 8
                    && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G'
                    && b[4] == 0x0D && b[5] == 0x0A && b[6] == 0x1A && b[7] == 0x0A;
            case ".webp" -> len >= 12
                    && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                    && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P';
            default -> false;
        };
    }

    public Path resolveLocalPath(String fileUrl) {
        if (fileUrl == null || fileUrl.isBlank()) return null;
        int idx = fileUrl.indexOf("/uploads/");
        if (idx < 0) return null;
        String rel = fileUrl.substring(idx + "/uploads/".length());
        Path resolved = this.rootLocation.resolve(rel).normalize();
        if (!resolved.startsWith(this.rootLocation) || !Files.exists(resolved)) {
            return null;
        }
        return resolved;
    }
}
