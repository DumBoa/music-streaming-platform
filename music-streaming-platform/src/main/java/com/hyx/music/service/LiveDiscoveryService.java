package com.hyx.music.service;

import com.hyx.music.dto.LyricLine;
import com.hyx.music.dto.MusicDtos.TrackDto;
import com.hyx.music.entity.*;
import com.hyx.music.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.atomic.AtomicBoolean;

@Service
@RequiredArgsConstructor
@Slf4j
public class LiveDiscoveryService {

    @Value("${jamendo.client-id:47650980}")
    private String jamendoClientId;

    private final TrackRepository trackRepository;
    private final UserRepository userRepository;
    private final AlbumRepository albumRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final MusicMapper mapper;
    private final TransactionTemplate transactionTemplate;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestClient restClient = buildRestClient();
    private final AtomicBoolean albumSeedAttempted = new AtomicBoolean(false);

    private static RestClient buildRestClient() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(4500);
        factory.setReadTimeout(6000);
        return RestClient.builder().requestFactory(factory).build();
    }

    @EventListener(ApplicationReadyEvent.class)
    public void warmUpMultiTrackAlbumsOnStartup() {
        CompletableFuture.runAsync(() -> {
            try {
                transactionTemplate.executeWithoutResult(status -> ensureMultiTrackAlbumsReady());
            } catch (Exception e) {
                log.warn("Background multi-track album warmup skipped: {}", e.getMessage());
            }
        });
    }

    /**
     * Ensures the database has published albums with >= 2 tracks by hydrating existing single-track
     * albums and fetching curated multi-track albums from iTunes VN & Jamendo if needed.
     */
    @Transactional
    public void ensureMultiTrackAlbumsReady() {
        List<Album> published = albumRepository.findByIsPublishedTrueOrderByCreatedAtDesc();
        long multiTrackCount = countMultiTrackAlbums(published);
        if (multiTrackCount >= 4) {
            return;
        }
        if (!albumSeedAttempted.compareAndSet(false, true) && multiTrackCount > 0) {
            return;
        }

        // 1. Hydrate existing published albums that currently have <= 1 track
        int hydratedAttempts = 0;
        for (Album album : published) {
            if (hydratedAttempts >= 8) break;
            List<Track> currentTracks = trackRepository.findByAlbumIdAndStatusOrderByIdAsc(album.getId(), "PUBLISHED");
            if (currentTracks.size() <= 1) {
                hydratedAttempts++;
                try {
                    hydrateAlbumIfNeeded(album);
                } catch (Exception e) {
                    log.debug("Could not hydrate album {}: {}", album.getTitle(), e.getMessage());
                }
            }
        }

        multiTrackCount = countMultiTrackAlbums(albumRepository.findByIsPublishedTrueOrderByCreatedAtDesc());

        // 2. Seed real multi-track Vietnamese albums from iTunes VN if still < 6
        if (multiTrackCount < 6) {
            for (String term : List.of("album nhạc việt", "Hoàng Dũng", "Vũ.", "Đen Vâu")) {
                if (countMultiTrackAlbums(albumRepository.findByIsPublishedTrueOrderByCreatedAtDesc()) >= 6) break;
                importMultiTrackItunesAlbums(term, 2);
            }
        }

        // 3. Seed real multi-track Creative Commons full-stream albums from Jamendo if still < 8
        if (countMultiTrackAlbums(albumRepository.findByIsPublishedTrueOrderByCreatedAtDesc()) < 8) {
            importMultiTrackJamendoAlbums(3);
        }
    }

    private long countMultiTrackAlbums(List<Album> albums) {
        if (albums == null || albums.isEmpty()) return 0;
        List<Long> ids = albums.stream().map(Album::getId).filter(Objects::nonNull).toList();
        if (ids.isEmpty()) return 0;
        Map<Long, Long> counts = new HashMap<>();
        for (Track t : trackRepository.findWithRelationsByAlbumIdInAndStatusOrderByIdAsc(ids, "PUBLISHED")) {
            if (t.getAlbum() != null) {
                counts.merge(t.getAlbum().getId(), 1L, Long::sum);
            }
        }
        return counts.values().stream().filter(c -> c >= 2).count();
    }

    /**
     * Hydrates sibling tracks for an album that currently has <= 1 track.
     */
    @Transactional
    public void hydrateAlbumIfNeeded(Album album) {
        if (album == null || album.getId() == null) return;
        List<Track> existing = trackRepository.findByAlbumIdAndStatusOrderByIdAsc(album.getId(), "PUBLISHED");
        if (existing.size() >= 2) return;

        String artistUsername = album.getArtist() != null ? album.getArtist().getUsername() : "";
        String artistName = album.getArtist() != null ? mapper.displayArtistName(album.getArtist()) : "";
        boolean hasJamTrack = existing.stream().anyMatch(t -> t.getCatalogCode() != null && t.getCatalogCode().startsWith("JAM-"));

        if (artistUsername.startsWith("jam_") || hasJamTrack) {
            hydrateJamendoAlbum(album, artistName);
        } else {
            hydrateItunesAlbum(album, artistName);
        }
    }

    @SuppressWarnings("unchecked")
    private void hydrateJamendoAlbum(Album album, String artistName) {
        try {
            URI uri = UriComponentsBuilder
                    .fromUriString("https://api.jamendo.com/v3.0/albums/tracks/")
                    .queryParam("client_id", jamendoClientId)
                    .queryParam("format", "json")
                    .queryParam("namesearch", album.getTitle())
                    .queryParam("limit", 5)
                    .queryParam("audioformat", "mp32")
                    .queryParam("imagesize", 600)
                    .build()
                    .encode()
                    .toUri();
            String body = restClient.get().uri(uri).retrieve().body(String.class);
            if (body == null || body.isBlank()) return;
            Map<String, Object> json = objectMapper.readValue(body, Map.class);
            if (!(json.get("results") instanceof List<?> results)) return;

            for (Object item : results) {
                if (!(item instanceof Map<?, ?> rawAlbum)) continue;
                String name = str(rawAlbum.get("name"));
                if (name == null || !name.equalsIgnoreCase(album.getTitle())) continue;
                if (rawAlbum.get("tracks") instanceof List<?> rawTracks && rawTracks.size() >= 2) {
                    saveJamendoAlbumTracks(album, rawAlbum, rawTracks, artistName);
                    break;
                }
            }
        } catch (Exception e) {
            log.debug("Jamendo album hydration failed for {}: {}", album.getTitle(), e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private void hydrateItunesAlbum(Album album, String artistName) {
        try {
            String query = (artistName != null && !artistName.isBlank())
                    ? artistName + " " + album.getTitle()
                    : album.getTitle();
            URI uri = UriComponentsBuilder
                    .fromUriString("https://itunes.apple.com/search")
                    .queryParam("term", query)
                    .queryParam("country", "VN")
                    .queryParam("entity", "album")
                    .queryParam("limit", 6)
                    .build()
                    .encode()
                    .toUri();
            String body = restClient.get().uri(uri).retrieve().body(String.class);
            if (body == null || body.isBlank()) return;
            Map<String, Object> json = objectMapper.readValue(body, Map.class);
            if (!(json.get("results") instanceof List<?> results)) return;

            for (Object item : results) {
                if (!(item instanceof Map<?, ?> raw)) continue;
                String colName = str(raw.get("collectionName"));
                int tc = raw.get("trackCount") instanceof Number n ? n.intValue() : 0;
                Long colId = raw.get("collectionId") instanceof Number n ? n.longValue() : null;
                if (colId != null && tc >= 2 && colName != null &&
                        (colName.equalsIgnoreCase(album.getTitle())
                                || colName.toLowerCase().contains(album.getTitle().toLowerCase())
                                || album.getTitle().toLowerCase().contains(colName.toLowerCase()))) {
                    lookupAndAttachItunesAlbumTracks(colId, album);
                    break;
                }
            }
        } catch (Exception e) {
            log.debug("iTunes album hydration failed for {}: {}", album.getTitle(), e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    public void importMultiTrackItunesAlbums(String term, int maxAlbums) {
        try {
            URI uri = UriComponentsBuilder
                    .fromUriString("https://itunes.apple.com/search")
                    .queryParam("term", term)
                    .queryParam("country", "VN")
                    .queryParam("entity", "album")
                    .queryParam("limit", 25)
                    .build()
                    .encode()
                    .toUri();
            String body = restClient.get().uri(uri).retrieve().body(String.class);
            if (body == null || body.isBlank()) return;
            Map<String, Object> json = objectMapper.readValue(body, Map.class);
            if (!(json.get("results") instanceof List<?> results)) return;

            int imported = 0;
            for (Object item : results) {
                if (imported >= maxAlbums) break;
                if (!(item instanceof Map<?, ?> raw)) continue;

                int trackCount = raw.get("trackCount") instanceof Number n ? n.intValue() : 0;
                Long collectionId = raw.get("collectionId") instanceof Number n ? n.longValue() : null;
                String albumTitle = str(raw.get("collectionName"));
                String artistName = str(raw.get("artistName"));
                if (collectionId == null || trackCount < 4 || albumTitle == null || albumTitle.isBlank()) continue;
                if (albumTitle.toLowerCase().contains("- single")) continue;
                if (artistName == null || artistName.isBlank() || "Various Artists".equalsIgnoreCase(artistName)) continue;

                String coverUrl = Optional.ofNullable(str(raw.get("artworkUrl100")))
                        .map(u -> u.replace("100x100bb", "600x600bb"))
                        .orElse("https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop");
                String genreName = Optional.ofNullable(str(raw.get("primaryGenreName"))).orElse("V-Pop");
                int releaseYear = parseYear(str(raw.get("releaseDate")));

                User artist = findOrCreateExternalArtist("itunes_", artistName, coverUrl, "Apple iTunes VN");
                List<Album> artistAlbums = albumRepository.findByArtistIdOrderByCreatedAtDesc(artist.getId());
                Album album = artistAlbums.stream()
                        .filter(a -> albumTitle.equalsIgnoreCase(a.getTitle()))
                        .findFirst()
                        .orElseGet(() -> albumRepository.save(Album.builder()
                                .artist(artist)
                                .title(albumTitle.length() > 195 ? albumTitle.substring(0, 195) : albumTitle)
                                .albumType(trackCount <= 6 ? "EP" : "ALBUM")
                                .coverUrl(coverUrl)
                                .releaseYear(releaseYear)
                                .releaseDate(LocalDate.of(releaseYear, 1, 1))
                                .genreName(genreName)
                                .description("Album phát hành chính thức từ " + artistName + " (" + trackCount + " tác phẩm).")
                                .isPublished(true)
                                .build()));

                int added = lookupAndAttachItunesAlbumTracks(collectionId, album);
                if (added > 0 || trackRepository.findByAlbumIdAndStatusOrderByIdAsc(album.getId(), "PUBLISHED").size() >= 2) {
                    imported++;
                }
            }
        } catch (Exception e) {
            log.warn("Multi-track iTunes album import failed: {}", e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private int lookupAndAttachItunesAlbumTracks(Long collectionId, Album album) {
        try {
            URI uri = UriComponentsBuilder
                    .fromUriString("https://itunes.apple.com/lookup")
                    .queryParam("id", collectionId)
                    .queryParam("entity", "song")
                    .queryParam("country", "VN")
                    .build()
                    .encode()
                    .toUri();
            String body = restClient.get().uri(uri).retrieve().body(String.class);
            if (body == null || body.isBlank()) return 0;
            Map<String, Object> json = objectMapper.readValue(body, Map.class);
            if (!(json.get("results") instanceof List<?> results)) return 0;

            List<Category> genres = categoryRepository.findByTypeOrderByIdAsc("GENRE");
            Category defaultMood = categoryRepository.findByTypeOrderByIdAsc("MOOD").stream().findFirst().orElse(null);

            int added = 0;
            for (Object item : results) {
                if (!(item instanceof Map<?, ?> raw)) continue;
                if (!"track".equalsIgnoreCase(str(raw.get("wrapperType")))) continue;
                String previewUrl = str(raw.get("previewUrl"));
                String title = str(raw.get("trackName"));
                if (previewUrl == null || previewUrl.isBlank() || title == null || title.isBlank()) continue;

                long rawTrackId = raw.get("trackId") instanceof Number n ? n.longValue() : Math.abs(title.hashCode());
                String catalogCode = "ITUNES-" + rawTrackId;

                Optional<Track> existingOpt = trackRepository.findByCatalogCode(catalogCode);
                if (existingOpt.isPresent()) {
                    Track existing = existingOpt.get();
                    if (existing.getAlbum() == null) {
                        existing.setAlbum(album);
                        trackRepository.save(existing);
                        added++;
                    }
                    continue;
                }

                String coverUrl = Optional.ofNullable(str(raw.get("artworkUrl100")))
                        .map(u -> u.replace("100x100bb", "600x600bb"))
                        .orElse(album.getCoverUrl());
                String genreText = Optional.ofNullable(str(raw.get("primaryGenreName"))).orElse(album.getGenreName());
                Category matchedGenre = matchGenre(genres, genreText != null ? genreText : "");
                int releaseYear = parseYear(str(raw.get("releaseDate")));
                String artistName = Optional.ofNullable(str(raw.get("artistName")))
                        .orElse(mapper.displayArtistName(album.getArtist()));

                trackRepository.save(Track.builder()
                        .title(title.length() > 195 ? title.substring(0, 195) : title)
                        .artist(album.getArtist())
                        .album(album)
                        .genre(matchedGenre)
                        .mood(defaultMood)
                        .coverUrl(coverUrl)
                        .audioUrl(previewUrl)
                        .duration(30)
                        .releaseYear(releaseYear)
                        .releaseDate(LocalDate.now())
                        .formatLabel("iTunes VN • 30s Preview")
                        .isInstrumental(false)
                        .catalogCode(catalogCode)
                        .credits("Apple iTunes VN • " + artistName + " — Album: " + album.getTitle())
                        .lyrics(List.of(
                                new LyricLine(0, "♪ " + title + " — " + artistName + " ♪"),
                                new LyricLine(5, "Album: " + album.getTitle())
                        ))
                        .status("PUBLISHED")
                        .build());
                added++;
            }
            return added;
        } catch (Exception e) {
            log.warn("iTunes album lookup failed for {}: {}", collectionId, e.getMessage());
            return 0;
        }
    }

    @SuppressWarnings("unchecked")
    public void importMultiTrackJamendoAlbums(int maxAlbums) {
        try {
            URI uri = UriComponentsBuilder
                    .fromUriString("https://api.jamendo.com/v3.0/albums/tracks/")
                    .queryParam("client_id", jamendoClientId)
                    .queryParam("format", "json")
                    .queryParam("limit", 45)
                    .queryParam("offset", 40)
                    .queryParam("audioformat", "mp32")
                    .queryParam("order", "popularity_total")
                    .queryParam("imagesize", 600)
                    .build()
                    .encode()
                    .toUri();
            String body = restClient.get().uri(uri).retrieve().body(String.class);
            if (body == null || body.isBlank()) return;
            Map<String, Object> json = objectMapper.readValue(body, Map.class);
            if (!(json.get("results") instanceof List<?> results)) return;

            int imported = 0;
            for (Object item : results) {
                if (imported >= maxAlbums) break;
                if (!(item instanceof Map<?, ?> rawAlbum)) continue;
                if (!(rawAlbum.get("tracks") instanceof List<?> rawTracks) || rawTracks.size() < 3) continue;

                String albumTitle = str(rawAlbum.get("name"));
                String artistName = Optional.ofNullable(str(rawAlbum.get("artist_name"))).orElse("Jamendo Artist");
                String coverUrl = Optional.ofNullable(str(rawAlbum.get("image")))
                        .filter(s -> !s.isBlank())
                        .orElse("https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop");
                if (albumTitle == null || albumTitle.isBlank()) continue;

                int releaseYear = parseYear(str(rawAlbum.get("releasedate")));
                User artist = findOrCreateExternalArtist("jam_", artistName, coverUrl, "Jamendo CC");

                List<Album> artistAlbums = albumRepository.findByArtistIdOrderByCreatedAtDesc(artist.getId());
                Album album = artistAlbums.stream()
                        .filter(a -> albumTitle.equalsIgnoreCase(a.getTitle()))
                        .findFirst()
                        .orElseGet(() -> albumRepository.save(Album.builder()
                                .artist(artist)
                                .title(albumTitle.length() > 195 ? albumTitle.substring(0, 195) : albumTitle)
                                .albumType(rawTracks.size() <= 5 ? "EP" : "ALBUM")
                                .coverUrl(coverUrl)
                                .releaseYear(releaseYear)
                                .releaseDate(LocalDate.of(releaseYear, 1, 1))
                                .genreName("Indie & CC")
                                .description("Album Creative Commons đầy đủ từ Jamendo (" + rawTracks.size() + " bản thu).")
                                .isPublished(true)
                                .build()));

                int savedCount = saveJamendoAlbumTracks(album, rawAlbum, rawTracks, artistName);
                if (savedCount > 0 || trackRepository.findByAlbumIdAndStatusOrderByIdAsc(album.getId(), "PUBLISHED").size() >= 2) {
                    imported++;
                }
            }
        } catch (Exception e) {
            log.warn("Multi-track Jamendo album import failed: {}", e.getMessage());
        }
    }

    private int saveJamendoAlbumTracks(Album album, Map<?, ?> rawAlbum, List<?> rawTracks, String artistName) {
        List<Category> genres = categoryRepository.findByTypeOrderByIdAsc("GENRE");
        Category defaultGenre = genres.isEmpty() ? null : genres.get(0);
        Category defaultMood = categoryRepository.findByTypeOrderByIdAsc("MOOD").stream().findFirst().orElse(null);
        int releaseYear = parseYear(str(rawAlbum.get("releasedate")));
        String albumCover = Optional.ofNullable(str(rawAlbum.get("image")))
                .filter(s -> !s.isBlank())
                .orElse(album.getCoverUrl());

        int added = 0;
        for (Object tObj : rawTracks) {
            if (!(tObj instanceof Map<?, ?> rawTrack)) continue;
            String jamId = str(rawTrack.get("id"));
            String title = str(rawTrack.get("name"));
            String audioUrl = str(rawTrack.get("audio"));
            if (jamId == null || title == null || audioUrl == null || audioUrl.isBlank()) continue;

            String catalogCode = "JAM-" + jamId;
            Optional<Track> existingOpt = trackRepository.findByCatalogCode(catalogCode);
            if (existingOpt.isPresent()) {
                Track existing = existingOpt.get();
                if (existing.getAlbum() == null) {
                    existing.setAlbum(album);
                    trackRepository.save(existing);
                    added++;
                }
                continue;
            }

            int duration = 180;
            Object durObj = rawTrack.get("duration");
            if (durObj instanceof Number n) {
                duration = n.intValue();
            } else if (durObj != null) {
                try {
                    duration = Integer.parseInt(String.valueOf(durObj));
                } catch (Exception ignored) {}
            }

            trackRepository.save(Track.builder()
                    .title(title.length() > 195 ? title.substring(0, 195) : title)
                    .artist(album.getArtist())
                    .album(album)
                    .genre(defaultGenre)
                    .mood(defaultMood)
                    .coverUrl(albumCover)
                    .audioUrl(audioUrl)
                    .duration(duration)
                    .releaseYear(releaseYear)
                    .releaseDate(LocalDate.of(releaseYear, 1, 1))
                    .formatLabel("Jamendo • Full Stream")
                    .isInstrumental(false)
                    .catalogCode(catalogCode)
                    .credits("Creative Commons via Jamendo • " + artistName + " — Album: " + album.getTitle())
                    .lyrics(List.of(
                            new LyricLine(0, "♪ " + title + " — " + artistName + " ♪"),
                            new LyricLine(6, "Album: " + album.getTitle())
                    ))
                    .status("PUBLISHED")
                    .build());
            added++;
        }
        return added;
    }

    private User findOrCreateExternalArtist(String prefix, String artistName, String avatarUrl, String sourceLabel) {
        String slug = artistName.toLowerCase().replaceAll("[^a-z0-9]+", "_").replaceAll("^_+|_+$", "");
        if (slug.isBlank()) slug = "artist_" + Math.abs(artistName.hashCode());
        String username = prefix + (slug.length() > 38 ? slug.substring(0, 38) : slug);
        return userRepository.findByUsername(username).orElseGet(() -> userRepository.save(
                User.builder()
                        .username(username)
                        .email(username + "@external.sonora.audio")
                        .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                        .fullName(artistName)
                        .stageName(artistName)
                        .role(Role.ARTIST)
                        .enabled(false)
                        .isVerified(true)
                        .bio("Nghệ sĩ được đồng bộ từ nguồn phát trực tuyến (" + sourceLabel + ").")
                        .avatarUrl(avatarUrl)
                        .subscriptionTier("ARTIST_PRO")
                        .notifyEnabled(false)
                        .build()
        ));
    }

    private int parseYear(String dateStr) {
        int current = LocalDate.now().getYear();
        if (dateStr != null && dateStr.length() >= 4) {
            try {
                int parsed = Integer.parseInt(dateStr.substring(0, 4));
                if (parsed >= 1950 && parsed <= current + 1) return parsed;
            } catch (Exception ignored) {}
        }
        return current;
    }

    @SuppressWarnings("unchecked")
    public List<TrackDto> fetchItunesVnTracks(String term, int limit, int offset) {
        String cleanTerm = (term != null && !term.isBlank()) ? term.trim() : "v-pop";
        try {
            URI uri = UriComponentsBuilder
                    .fromUriString("https://itunes.apple.com/search")
                    .queryParam("term", cleanTerm)
                    .queryParam("country", "VN")
                    .queryParam("entity", "song")
                    .queryParam("limit", Math.min(Math.max(limit, 1), 25))
                    .queryParam("offset", Math.max(offset, 0))
                    .build()
                    .encode()
                    .toUri();

            String body = restClient.get().uri(uri).retrieve().body(String.class);
            if (body == null || body.isBlank()) return List.of();

            Map<String, Object> json = objectMapper.readValue(body, Map.class);
            if (!(json.get("results") instanceof List<?> results)) return List.of();

            List<TrackDto> tracks = new ArrayList<>();
            for (Object item : results) {
                if (!(item instanceof Map<?, ?> raw)) continue;
                String previewUrl = str(raw.get("previewUrl"));
                String title = str(raw.get("trackName"));
                if (previewUrl == null || previewUrl.isBlank() || title == null) continue;

                long rawTrackId = raw.get("trackId") instanceof Number n ? n.longValue() : Math.abs(title.hashCode());
                String catalogCode = "ITUNES-" + rawTrackId;

                Optional<Track> existing = trackRepository.findByCatalogCode(catalogCode);
                if (existing.isPresent()) {
                    TrackDto dto = mapper.toTrackDto(existing.get());
                    dto.setAudioUrl(previewUrl);
                    tracks.add(dto);
                    continue;
                }

                String artistName = Optional.ofNullable(str(raw.get("artistName"))).orElse("V-Pop Artist");
                String albumName = Optional.ofNullable(str(raw.get("collectionName"))).orElse("Single");
                String artwork = Optional.ofNullable(str(raw.get("artworkUrl100")))
                        .map(u -> u.replace("100x100bb", "600x600bb"))
                        .orElse("https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop");
                String genreName = Optional.ofNullable(str(raw.get("primaryGenreName"))).orElse("V-Pop");
                int releaseYear = parseYear(str(raw.get("releaseDate")));

                long syntheticId = -Math.abs(rawTrackId);
                if (syntheticId == 0) syntheticId = -1L;

                tracks.add(TrackDto.builder()
                        .id(syntheticId)
                        .title(title)
                        .artist(artistName)
                        .artistId(0L)
                        .album(albumName)
                        .albumId(null)
                        .coverUrl(artwork)
                        .audioUrl(previewUrl)
                        .duration(30)
                        .releaseYear(releaseYear)
                        .plays(0L)
                        .likesCount(0L)
                        .commentsCount(0L)
                        .genre(genreName)
                        .mood("V-Pop Live")
                        .formatLabel("iTunes VN • 30s Preview")
                        .isInstrumental(false)
                        .catalogCode(catalogCode)
                        .credits("Apple iTunes VN • " + artistName + " (" + genreName + ")")
                        .lyrics(List.of(
                                new LyricLine(0, "♪ Đang phát bản nghe thử 30s từ iTunes VN ♪"),
                                new LyricLine(5, title + " — " + artistName)
                        ))
                        .status("LIVE_EXTERNAL")
                        .build());
            }
            return tracks;
        } catch (Exception e) {
            log.warn("iTunes VN live search failed: {}", e.getMessage());
            return List.of();
        }
    }

    @SuppressWarnings("unchecked")
    public List<TrackDto> fetchJamendoTracks(String term, String tag, int limit, int offset) {
        try {
            UriComponentsBuilder builder = UriComponentsBuilder
                    .fromUriString("https://api.jamendo.com/v3.0/tracks/")
                    .queryParam("client_id", jamendoClientId)
                    .queryParam("format", "json")
                    .queryParam("limit", Math.min(Math.max(limit, 1), 25))
                    .queryParam("offset", Math.max(offset, 0))
                    .queryParam("audioformat", "mp32")
                    .queryParam("include", "musicinfo")
                    .queryParam("order", "popularity_month");

            if (term != null && !term.isBlank()) {
                builder.queryParam("namesearch", term.trim());
            }
            if (tag != null && !tag.isBlank()) {
                builder.queryParam("tags", tag.trim().toLowerCase());
            }

            String body = restClient.get().uri(builder.build().encode().toUri()).retrieve().body(String.class);
            if (body == null || body.isBlank()) return List.of();

            Map<String, Object> json = objectMapper.readValue(body, Map.class);
            if (!(json.get("results") instanceof List<?> results)) return List.of();

            List<TrackDto> tracks = new ArrayList<>();
            for (Object item : results) {
                if (!(item instanceof Map<?, ?> raw)) continue;
                String jamIdStr = str(raw.get("id"));
                String title = str(raw.get("name"));
                String audioUrl = str(raw.get("audio"));
                if (jamIdStr == null || title == null || audioUrl == null || audioUrl.isBlank()) continue;

                String catalogCode = "JAM-" + jamIdStr;
                Optional<Track> existing = trackRepository.findByCatalogCode(catalogCode);
                if (existing.isPresent()) {
                    TrackDto dto = mapper.toTrackDto(existing.get());
                    dto.setAudioUrl(audioUrl);
                    tracks.add(dto);
                    continue;
                }

                String artistName = Optional.ofNullable(str(raw.get("artist_name"))).orElse("Jamendo Artist");
                String albumName = Optional.ofNullable(str(raw.get("album_name"))).orElse("Single");
                String coverUrl = Optional.ofNullable(str(raw.get("album_image")))
                        .filter(s -> !s.isBlank())
                        .orElse(Optional.ofNullable(str(raw.get("image")))
                                .orElse("https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop"));

                int duration = raw.get("duration") instanceof Number n ? n.intValue() : 180;
                int releaseYear = parseYear(str(raw.get("releasedate")));

                boolean isInstrumental = false;
                String genreLabel = "Indie & CC";
                if (raw.get("musicinfo") instanceof Map<?, ?> mi) {
                    isInstrumental = "instrumental".equalsIgnoreCase(str(mi.get("vocalinstrumental")));
                    if (mi.get("tags") instanceof Map<?, ?> tagsMap) {
                        String g = str(tagsMap.get("genres"));
                        if (g != null && !g.isBlank()) {
                            genreLabel = g.split("\\s+")[0].toUpperCase();
                        }
                    }
                }

                long parsedJamId;
                try {
                    parsedJamId = Long.parseLong(jamIdStr);
                } catch (Exception e) {
                    parsedJamId = Math.abs(jamIdStr.hashCode());
                }
                long syntheticId = -(2_000_000_000L + parsedJamId);

                tracks.add(TrackDto.builder()
                        .id(syntheticId)
                        .title(title)
                        .artist(artistName)
                        .artistId(0L)
                        .album(albumName)
                        .albumId(null)
                        .coverUrl(coverUrl)
                        .audioUrl(audioUrl)
                        .duration(duration)
                        .releaseYear(releaseYear)
                        .plays(0L)
                        .likesCount(0L)
                        .commentsCount(0L)
                        .genre(genreLabel)
                        .mood("Creative Commons")
                        .formatLabel("Jamendo • Full Stream")
                        .isInstrumental(isInstrumental)
                        .catalogCode(catalogCode)
                        .credits("Creative Commons via Jamendo • " + artistName)
                        .lyrics(List.of(
                                new LyricLine(0, "♪ Đang phát trực tuyến Full Track từ Jamendo CC ♪"),
                                new LyricLine(6, title + " — " + artistName)
                        ))
                        .status("LIVE_EXTERNAL")
                        .build());
            }
            return tracks;
        } catch (Exception e) {
            log.warn("Jamendo live search failed: {}", e.getMessage());
            return List.of();
        }
    }

    /**
     * Lazy Save: persists a live iTunes/Jamendo track into PostgreSQL only when the user interacts with it
     * (like, add to playlist, comment, detail view, report).
     */
    @Transactional
    public TrackDto ensureExternalTrack(Map<String, Object> body) {
        String title = str(body.get("title"));
        String audioUrl = str(body.get("audioUrl"));
        if (title == null || title.isBlank() || audioUrl == null || audioUrl.isBlank()) {
            throw new IllegalArgumentException("Thiếu thông tin bài hát để lưu.");
        }

        String rawCode = str(body.get("catalogCode"));
        final String catalogCode = (rawCode == null || rawCode.isBlank())
                ? "EXT-" + Math.abs((title + audioUrl).hashCode())
                : rawCode;

        Optional<Track> existingOpt = trackRepository.findByCatalogCode(catalogCode);
        if (existingOpt.isPresent()) {
            return mapper.toTrackDto(existingOpt.get());
        }

        String artistName = Optional.ofNullable(str(body.get("artist"))).filter(s -> !s.isBlank()).orElse("Independent Artist");
        String prefix = catalogCode.startsWith("ITUNES-") ? "itunes_" : "jam_";
        String coverUrl = str(body.get("coverUrl"));

        User artist = findOrCreateExternalArtist(
                prefix,
                artistName,
                coverUrl,
                catalogCode.startsWith("ITUNES-") ? "Apple iTunes VN" : "Jamendo CC"
        );

        String albumTitle = str(body.get("album"));
        Album album = null;
        if (albumTitle != null && !albumTitle.isBlank() && !"Single".equalsIgnoreCase(albumTitle)
                && !albumTitle.toLowerCase().endsWith("- single")) {
            List<Album> existingAlbums = albumRepository.findByArtistIdOrderByCreatedAtDesc(artist.getId());
            album = existingAlbums.stream()
                    .filter(a -> albumTitle.equalsIgnoreCase(a.getTitle()))
                    .findFirst()
                    .orElseGet(() -> albumRepository.save(Album.builder()
                            .artist(artist)
                            .title(albumTitle)
                            .albumType("ALBUM")
                            .coverUrl(coverUrl)
                            .releaseYear(body.get("releaseYear") instanceof Number y ? y.intValue() : LocalDate.now().getYear())
                            .releaseDate(LocalDate.now())
                            .genreName(str(body.get("genre")))
                            .description("Phát hành qua nguồn stream ngoài.")
                            .isPublished(true)
                            .build()));
        }

        List<Category> genres = categoryRepository.findByTypeOrderByIdAsc("GENRE");
        String genreText = Optional.ofNullable(str(body.get("genre"))).orElse("");
        Category matchedGenre = matchGenre(genres, genreText);
        Category defaultMood = categoryRepository.findByTypeOrderByIdAsc("MOOD").stream().findFirst().orElse(null);

        int duration = body.get("duration") instanceof Number n ? n.intValue() : 30;
        int releaseYear = body.get("releaseYear") instanceof Number y ? y.intValue() : LocalDate.now().getYear();
        boolean isInstrumental = Boolean.parseBoolean(String.valueOf(body.getOrDefault("isInstrumental", false)));

        Track saved = trackRepository.save(Track.builder()
                .title(title.trim())
                .artist(artist)
                .album(album)
                .genre(matchedGenre)
                .mood(defaultMood)
                .coverUrl(coverUrl)
                .audioUrl(audioUrl)
                .duration(duration)
                .releaseYear(releaseYear)
                .releaseDate(LocalDate.now())
                .formatLabel(Optional.ofNullable(str(body.get("formatLabel"))).orElse("Live Stream"))
                .isInstrumental(isInstrumental)
                .catalogCode(catalogCode)
                .credits(str(body.get("credits")))
                .lyrics(List.of(
                        new LyricLine(0, "♪ " + title + " — " + artistName + " ♪"),
                        new LyricLine(6, "Nguồn phát: " + Optional.ofNullable(str(body.get("formatLabel"))).orElse("External Stream"))
                ))
                .status("PUBLISHED")
                .build());

        if (album != null) {
            hydrateAlbumIfNeeded(album);
        }

        return mapper.toTrackDto(saved);
    }

    /**
     * Imports live iTunes VN preview tracks into PostgreSQL for Admin Official Playlists / Catalog curation.
     */
    @Transactional
    public Map<String, Object> importItunesTracks(String term, int limit) {
        List<TrackDto> fetched = fetchItunesVnTracks(term, limit, 0);
        int importedCount = 0;
        int existingCount = 0;
        for (TrackDto dto : fetched) {
            if (dto.getId() > 0) {
                existingCount++;
                continue;
            }
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("title", dto.getTitle());
            body.put("artist", dto.getArtist());
            body.put("album", dto.getAlbum());
            body.put("coverUrl", dto.getCoverUrl());
            body.put("audioUrl", dto.getAudioUrl());
            body.put("duration", dto.getDuration());
            body.put("releaseYear", dto.getReleaseYear());
            body.put("genre", dto.getGenre());
            body.put("formatLabel", dto.getFormatLabel());
            body.put("isInstrumental", dto.isInstrumental());
            body.put("catalogCode", dto.getCatalogCode());
            body.put("credits", dto.getCredits());
            ensureExternalTrack(body);
            importedCount++;
        }
        return Map.of(
                "importedCount", importedCount,
                "existingCount", existingCount,
                "totalFetched", fetched.size()
        );
    }

    private Category matchGenre(List<Category> genres, String genreText) {
        if (genres.isEmpty()) return null;
        String lower = genreText.toLowerCase();
        for (Category c : genres) {
            if (lower.contains("jazz") && c.getName().toLowerCase().contains("jazz")) return c;
            if ((lower.contains("pop") || lower.contains("indie") || lower.contains("acoustic")) && c.getName().toLowerCase().contains("indie")) return c;
            if ((lower.contains("electronic") || lower.contains("dance") || lower.contains("ambient")) && c.getName().toLowerCase().contains("electronic")) return c;
            if ((lower.contains("classical") || lower.contains("piano")) && c.getName().toLowerCase().contains("classical")) return c;
        }
        return genres.get(0);
    }

    private String str(Object o) {
        return o != null ? String.valueOf(o) : null;
    }
}
