package com.hyx.music.service;

import com.hyx.music.dto.LyricLine;
import com.hyx.music.dto.MusicDtos.TrackDto;
import com.hyx.music.entity.*;
import com.hyx.music.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class JamendoImportService {

    @Value("${jamendo.client-id:47650980}")
    private String clientId;

    private final TrackRepository trackRepository;
    private final UserRepository userRepository;
    private final AlbumRepository albumRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final MusicMapper mapper;
    private final LiveDiscoveryService liveDiscoveryService;

    private final RestClient restClient = RestClient.create();

    @SuppressWarnings("unchecked")
    @Transactional
    public Map<String, Object> importTracks(String tag, String search, int limit) {
        int safeLimit = Math.max(1, Math.min(limit, 30));

        UriComponentsBuilder uriBuilder = UriComponentsBuilder
                .fromUriString("https://api.jamendo.com/v3.0/tracks/")
                .queryParam("client_id", clientId)
                .queryParam("format", "json")
                .queryParam("limit", safeLimit)
                .queryParam("audioformat", "mp32")
                .queryParam("include", "musicinfo")
                .queryParam("order", "popularity_month");

        if (tag != null && !tag.isBlank()) {
            uriBuilder.queryParam("tags", tag.trim().toLowerCase());
        }
        if (search != null && !search.isBlank()) {
            uriBuilder.queryParam("namesearch", search.trim());
        }

        Map<String, Object> response = restClient.get()
                .uri(uriBuilder.build().toUri())
                .retrieve()
                .body(Map.class);

        if (response == null || !(response.get("results") instanceof List<?> results)) {
            throw new IllegalStateException("Không nhận được dữ liệu từ Jamendo API.");
        }

        List<Category> genreCategories = categoryRepository.findByTypeOrderByIdAsc("GENRE");
        Category defaultGenre = genreCategories.isEmpty() ? null : genreCategories.get(0);
        Category defaultMood = categoryRepository.findByTypeOrderByIdAsc("MOOD").stream().findFirst().orElse(null);

        int importedCount = 0;
        int refreshedCount = 0;
        List<TrackDto> importedTracks = new ArrayList<>();

        for (Object item : results) {
            if (!(item instanceof Map<?, ?> raw)) continue;
            String jamId = str(raw.get("id"));
            String title = str(raw.get("name"));
            String audioUrl = str(raw.get("audio"));
            if (jamId == null || title == null || audioUrl == null || audioUrl.isBlank()) continue;

            String catalogCode = "JAM-" + jamId;
            Optional<Track> existingOpt = trackRepository.findByCatalogCode(catalogCode);
            if (existingOpt.isPresent()) {
                Track existing = existingOpt.get();
                existing.setAudioUrl(audioUrl);
                trackRepository.save(existing);
                refreshedCount++;
                importedTracks.add(mapper.toTrackDto(existing));
                continue;
            }

            String artistName = Optional.ofNullable(str(raw.get("artist_name"))).orElse("Jamendo Artist");
            String artistSlug = Optional.ofNullable(str(raw.get("artist_idstr")))
                    .orElse(artistName.toLowerCase().replaceAll("[^a-z0-9]+", "_"));
            String username = "jam_" + (artistSlug.length() > 40 ? artistSlug.substring(0, 40) : artistSlug);

            String coverUrl = Optional.ofNullable(str(raw.get("album_image")))
                    .filter(s -> !s.isBlank())
                    .orElse(str(raw.get("image")));

            User artist = userRepository.findByUsername(username).orElseGet(() -> userRepository.save(
                    User.builder()
                            .username(username)
                            .email(username + "@jamendo.sonora.audio")
                            .password(passwordEncoder.encode("123456"))
                            .fullName(artistName)
                            .stageName(artistName)
                            .role(Role.ARTIST)
                            .enabled(true)
                            .isVerified(true)
                            .bio("Nghệ sĩ Creative Commons đồng bộ từ mạng lưới Jamendo Open Music.")
                            .avatarUrl(coverUrl)
                            .subscriptionTier("ARTIST_PRO")
                            .notifyEnabled(false)
                            .build()
            ));

            String albumTitle = str(raw.get("album_name"));
            Album album = null;
            if (albumTitle != null && !albumTitle.isBlank()) {
                List<Album> artistAlbums = albumRepository.findByArtistIdOrderByCreatedAtDesc(artist.getId());
                album = artistAlbums.stream()
                        .filter(a -> albumTitle.equalsIgnoreCase(a.getTitle()))
                        .findFirst()
                        .orElseGet(() -> albumRepository.save(Album.builder()
                                .artist(artist)
                                .title(albumTitle)
                                .albumType("ALBUM")
                                .coverUrl(coverUrl)
                                .releaseYear(LocalDate.now().getYear())
                                .releaseDate(LocalDate.now())
                                .genreName(tag != null && !tag.isBlank() ? tag.toUpperCase() : "Jamendo CC")
                                .description("Album phát hành dưới giấy phép Creative Commons trên Jamendo.")
                                .isPublished(true)
                                .build()));
            }

            int duration = raw.get("duration") instanceof Number n ? n.intValue() : 180;
            LocalDate releaseDate = LocalDate.now();
            Integer releaseYear = releaseDate.getYear();
            String relStr = str(raw.get("releasedate"));
            if (relStr != null && relStr.length() >= 4) {
                try {
                    releaseDate = LocalDate.parse(relStr);
                    releaseYear = releaseDate.getYear();
                } catch (Exception ignored) {}
            }

            boolean isInstrumental = false;
            String genresTag = "";
            if (raw.get("musicinfo") instanceof Map<?, ?> mi) {
                isInstrumental = "instrumental".equalsIgnoreCase(str(mi.get("vocalinstrumental")));
                if (mi.get("tags") instanceof Map<?, ?> tagsMap) {
                    genresTag = Optional.ofNullable(str(tagsMap.get("genres"))).orElse("");
                }
            }

            Category matchedGenre = matchGenre(genreCategories, tag, genresTag, defaultGenre);

            Track saved = trackRepository.save(Track.builder()
                    .title(title)
                    .artist(artist)
                    .album(album)
                    .genre(matchedGenre)
                    .mood(defaultMood)
                    .coverUrl(coverUrl)
                    .audioUrl(audioUrl)
                    .duration(duration)
                    .releaseYear(releaseYear)
                    .releaseDate(releaseDate)
                    .formatLabel("Jamendo CC MP3 Stream")
                    .isInstrumental(isInstrumental)
                    .catalogCode(catalogCode)
                    .credits("Creative Commons License • Jamendo Artist: " + artistName +
                            (genresTag.isBlank() ? "" : " • Tags: " + genresTag))
                    .lyrics(List.of(
                            new LyricLine(0, "♪ Đang phát trực tuyến từ Jamendo Creative Commons ♪"),
                            new LyricLine(8, title + " — " + artistName)
                    ))
                    .status("PUBLISHED")
                    .build());

            importedCount++;
            importedTracks.add(mapper.toTrackDto(saved));
            if (album != null) {
                liveDiscoveryService.hydrateAlbumIfNeeded(album);
            }
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("importedCount", importedCount);
        out.put("refreshedCount", refreshedCount);
        out.put("tracks", importedTracks);
        return out;
    }

    private Category matchGenre(List<Category> categories, String requestedTag, String jamGenres, Category fallback) {
        String combined = ((requestedTag != null ? requestedTag : "") + " " + jamGenres).toLowerCase();
        for (Category c : categories) {
            String nameLower = c.getName().toLowerCase();
            if ((combined.contains("jazz") && nameLower.contains("jazz"))
                    || ((combined.contains("indie") || combined.contains("lofi") || combined.contains("acoustic")) && nameLower.contains("indie"))
                    || ((combined.contains("electronic") || combined.contains("synth") || combined.contains("ambient")) && nameLower.contains("electronic"))
                    || ((combined.contains("piano") || combined.contains("classical")) && nameLower.contains("classical"))) {
                return c;
            }
        }
        return fallback;
    }

    private String str(Object o) {
        return o != null ? String.valueOf(o) : null;
    }
}
