package com.hyx.music.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileRequest {
    private String fullName;
    private String avatarUrl;
    private String bio;
    private String stageName;
    private String bannerUrl;
    private Map<String, String> socialLinks;
    private Boolean notifyEnabled;
}
