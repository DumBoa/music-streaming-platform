package com.hyx.music.controller;

import com.hyx.music.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
public class FileController {

    private final FileStorageService fileStorageService;

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "general") String folder
    ) {
        String relativePath = fileStorageService.storeFile(file, folder);
        String fullUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path(relativePath)
                .toUriString();

        return ResponseEntity.ok()
                .header("X-Content-Type-Options", "nosniff")
                .body(Map.of(
                        "url", fullUrl,
                        "path", relativePath,
                        "filename", file.getOriginalFilename() != null ? file.getOriginalFilename() : "file",
                        "size", file.getSize(),
                        "contentType", file.getContentType() != null ? file.getContentType() : "application/octet-stream"
                ));
    }
}
