package com.hyx.music.service;

import com.hyx.music.entity.Track;
import com.hyx.music.entity.TrackFingerprintBucket;
import com.hyx.music.repository.TrackFingerprintBucketRepository;
import com.hyx.music.repository.TrackRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.URI;
import java.net.URLConnection;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class AudioFingerprintService {

    @Value("${chromaprint.fpcalc.path:tools/fpcalc.exe}")
    private String fpcalcConfigPath;

    @Value("${chromaprint.max-seconds:120}")
    private int maxSeconds;

    private final FileStorageService fileStorageService;
    private final TrackRepository trackRepository;
    private final TrackFingerprintBucketRepository bucketRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public record FingerprintScanResult(
            boolean available,
            int[] rawFingerprint,
            String serializedFingerprint,
            int detectedDuration,
            Track matchedTrack,
            double similarityPercent
    ) {}

    public boolean isFpcalcAvailable() {
        return resolveFpcalcExecutable() != null;
    }

    private String resolveFpcalcExecutable() {
        List<Path> candidates = new ArrayList<>();
        if (fpcalcConfigPath != null && !fpcalcConfigPath.isBlank()) {
            candidates.add(Paths.get(fpcalcConfigPath));
        }
        candidates.add(Paths.get("tools", "fpcalc.exe"));
        candidates.add(Paths.get("music-streaming-platform", "tools", "fpcalc.exe"));
        candidates.add(Paths.get("tools", "fpcalc"));

        for (Path p : candidates) {
            if (Files.isRegularFile(p)) {
                return p.toAbsolutePath().normalize().toString();
            }
        }
        return null;
    }

    @SuppressWarnings("unchecked")
    public FingerprintData computeFingerprint(String audioUrl) {
        String exe = resolveFpcalcExecutable();
        if (exe == null) {
            log.warn("fpcalc executable not found at {}", fpcalcConfigPath);
            return null;
        }
        if (audioUrl == null || audioUrl.isBlank()) {
            return null;
        }

        Path tempDownload = null;
        try {
            Path localPath = fileStorageService.resolveLocalPath(audioUrl);
            if (localPath == null && (audioUrl.startsWith("http://") || audioUrl.startsWith("https://"))) {
                tempDownload = downloadSampleToTemp(audioUrl);
                localPath = tempDownload;
            }
            if (localPath == null || !Files.exists(localPath)) {
                return null;
            }

            ProcessBuilder pb = new ProcessBuilder(
                    exe,
                    "-raw",
                    "-json",
                    "-length", String.valueOf(maxSeconds),
                    localPath.toAbsolutePath().toString()
            );
            pb.redirectErrorStream(true);
            Process process = pb.start();
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            boolean finished = process.waitFor(15, TimeUnit.SECONDS);
            if (!finished) {
                process.destroyForcibly();
                log.warn("fpcalc timed out for {}", audioUrl);
                return null;
            }
            if (process.exitValue() != 0) {
                log.warn("fpcalc exited with {} for {}: {}", process.exitValue(), audioUrl, output);
                return null;
            }

            int jsonStart = output.indexOf('{');
            if (jsonStart < 0) return null;
            Map<String, Object> json = objectMapper.readValue(output.substring(jsonStart), Map.class);
            int dur = json.get("duration") instanceof Number n ? n.intValue() : 0;
            if (!(json.get("fingerprint") instanceof List<?> rawList) || rawList.isEmpty()) {
                return null;
            }
            int[] fp = new int[rawList.size()];
            for (int i = 0; i < rawList.size(); i++) {
                fp[i] = ((Number) rawList.get(i)).intValue();
            }
            return new FingerprintData(fp, serialize(fp), dur);
        } catch (Exception e) {
            log.warn("Chromaprint error for {}: {}", audioUrl, e.getMessage());
            return null;
        } finally {
            if (tempDownload != null) {
                try {
                    Files.deleteIfExists(tempDownload);
                } catch (Exception ignored) {}
            }
        }
    }

    public record FingerprintData(int[] raw, String serialized, int duration) {}

    public FingerprintScanResult analyzeAndMatch(String audioUrl, Long excludeTrackId) {
        FingerprintData data = computeFingerprint(audioUrl);
        if (data == null || data.raw().length == 0) {
            return new FingerprintScanResult(isFpcalcAvailable(), new int[0], null, 0, null, 0.0);
        }

        int[] query = data.raw();
        List<Track> candidates = findCandidates(query, excludeTrackId);

        Track bestTrack = null;
        double bestSimilarity = 0.0;

        for (Track candidate : candidates) {
            if (candidate.getAudioFingerprint() == null || candidate.getAudioFingerprint().isBlank()) continue;
            int[] ref = deserialize(candidate.getAudioFingerprint());
            if (ref.length == 0) continue;
            double sim = computeMaxSimilarity(query, ref);
            if (sim > bestSimilarity) {
                bestSimilarity = sim;
                bestTrack = candidate;
            }
        }

        double rounded = Math.round(bestSimilarity * 10.0) / 10.0;
        return new FingerprintScanResult(true, query, data.serialized(), data.duration(), bestTrack, rounded);
    }

    @Transactional
    public void saveBuckets(Long trackId, int[] fp) {
        if (trackId == null || fp == null || fp.length == 0) return;
        bucketRepository.deleteByTrackId(trackId);
        List<TrackFingerprintBucket> rows = new ArrayList<>();
        for (int i = 0; i < fp.length; i += 2) {
            int val = fp[i];
            int band0 = (val >>> 16) & 0xFFFF;
            int band1 = 0x10000 | (val & 0xFFFF);
            rows.add(TrackFingerprintBucket.builder().trackId(trackId).subHash(band0).frameOffset(i).build());
            rows.add(TrackFingerprintBucket.builder().trackId(trackId).subHash(band1).frameOffset(i).build());
        }
        bucketRepository.saveAll(rows);
    }

    @Transactional
    public void deleteBuckets(Long trackId) {
        if (trackId != null) {
            bucketRepository.deleteByTrackId(trackId);
        }
    }

    @Transactional
    public Map<String, Object> indexAllMissingTracks() {
        List<Track> all = trackRepository.findAll();
        int indexed = 0;
        int failed = 0;
        int alreadyHas = 0;

        for (Track t : all) {
            if (t.getAudioFingerprint() != null && !t.getAudioFingerprint().isBlank()) {
                alreadyHas++;
                continue;
            }
            FingerprintData data = computeFingerprint(t.getAudioUrl());
            if (data != null && data.raw().length > 0) {
                t.setAudioFingerprint(data.serialized());
                if (t.getModerationNote() == null || t.getModerationNote().isBlank()) {
                    t.setModerationNote("Chromaprint: Đã tạo dấu vân tay tham chiếu (" + data.raw().length + " frames).");
                }
                trackRepository.save(t);
                saveBuckets(t.getId(), data.raw());
                indexed++;
            } else {
                failed++;
            }
        }
        return Map.of(
                "fpcalcAvailable", isFpcalcAvailable(),
                "indexedCount", indexed,
                "alreadyIndexedCount", alreadyHas,
                "failedCount", failed,
                "totalTracks", all.size()
        );
    }

    private List<Track> findCandidates(int[] query, Long excludeTrackId) {
        long safeExclude = excludeTrackId != null ? excludeTrackId : -1L;
        Set<Integer> queryHashes = new HashSet<>();
        for (int i = 0; i < query.length; i += 2) {
            queryHashes.add((query[i] >>> 16) & 0xFFFF);
            queryHashes.add(0x10000 | (query[i] & 0xFFFF));
        }

        LinkedHashSet<Long> candidateIds = new LinkedHashSet<>();
        if (!queryHashes.isEmpty()) {
            List<Object[]> hits = bucketRepository.findCandidateTrackIds(
                    queryHashes, safeExclude, PageRequest.of(0, 12)
            );
            for (Object[] row : hits) {
                if (row[0] instanceof Number n) {
                    candidateIds.add(n.longValue());
                }
            }
        }

        // Always include recently blacklisted/removed tracks with fingerprints so re-uploads never slip past
        List<Track> allWithFp = trackRepository.findAll().stream()
                .filter(t -> !Objects.equals(t.getId(), safeExclude))
                .filter(t -> t.getAudioFingerprint() != null && !t.getAudioFingerprint().isBlank())
                .toList();

        List<Track> result = new ArrayList<>();
        Map<Long, Track> byId = new HashMap<>();
        for (Track t : allWithFp) {
            byId.put(t.getId(), t);
        }
        for (Long id : candidateIds) {
            Track t = byId.get(id);
            if (t != null) result.add(t);
        }
        for (Track t : allWithFp) {
            if ("REMOVED".equals(t.getStatus()) && !candidateIds.contains(t.getId())) {
                result.add(t);
            }
        }
        // Small-catalog fallback so < 40 tracks always evaluate cleanly
        if (result.size() < 8 && allWithFp.size() <= 40) {
            for (Track t : allWithFp) {
                if (!result.contains(t)) result.add(t);
            }
        }
        return result;
    }

    private double computeMaxSimilarity(int[] query, int[] ref) {
        int minOverlap = Math.min(24, Math.min(query.length, ref.length));
        if (minOverlap <= 0) return 0.0;

        // Build inverted map of sub-hashes for fast alignment offsets
        Map<Integer, List<Integer>> refIndex = new HashMap<>();
        for (int j = 0; j < ref.length; j += 2) {
            int b0 = (ref[j] >>> 16) & 0xFFFF;
            int b1 = 0x10000 | (ref[j] & 0xFFFF);
            refIndex.computeIfAbsent(b0, k -> new ArrayList<>()).add(j);
            refIndex.computeIfAbsent(b1, k -> new ArrayList<>()).add(j);
        }

        Map<Integer, Integer> offsetVotes = new HashMap<>();
        for (int i = 0; i < query.length; i += 2) {
            int b0 = (query[i] >>> 16) & 0xFFFF;
            int b1 = 0x10000 | (query[i] & 0xFFFF);
            for (int key : new int[]{b0, b1}) {
                List<Integer> positions = refIndex.get(key);
                if (positions == null || positions.size() > 25) continue;
                for (int j : positions) {
                    int off = i - j;
                    offsetVotes.merge(off, 1, Integer::sum);
                }
            }
        }

        List<Integer> offsetsToTest = new ArrayList<>();
        offsetsToTest.add(0);
        offsetVotes.entrySet().stream()
                .sorted(Map.Entry.<Integer, Integer>comparingByValue().reversed())
                .limit(36)
                .forEach(e -> {
                    if (e.getKey() != 0) offsetsToTest.add(e.getKey());
                });

        // If very few bucket votes, include coarse step sweep so 30s previews inside long mixes still match
        if (offsetsToTest.size() < 8) {
            for (int off = -ref.length + minOverlap; off <= query.length - minOverlap; off += 8) {
                offsetsToTest.add(off);
            }
        }

        double bestNormalized = 0.0;
        for (int off : offsetsToTest) {
            int qStart = Math.max(0, off);
            int rStart = Math.max(0, -off);
            int overlap = Math.min(query.length - qStart, ref.length - rStart);
            if (overlap < minOverlap) continue;

            long matchedBits = 0;
            for (int k = 0; k < overlap; k++) {
                matchedBits += 32 - Integer.bitCount(query[qStart + k] ^ ref[rStart + k]);
            }
            double rawRatio = matchedBits / (32.0 * overlap);
            // Chromaprint unrelated random baseline is 0.50 -> normalize to 0..100%
            double normalized = Math.max(0.0, Math.min(100.0, ((rawRatio - 0.50) / 0.50) * 100.0));
            if (normalized > bestNormalized) {
                bestNormalized = normalized;
            }
        }
        return bestNormalized;
    }

    private Path downloadSampleToTemp(String urlStr) {
        Path tmp = null;
        try {
            URI currentUri = parseAndValidateExternalUri(urlStr);
            if (currentUri == null) {
                return null;
            }

            HttpURLConnection conn = null;
            for (int redirects = 0; redirects < 3; redirects++) {
                URLConnection rawConn = currentUri.toURL().openConnection();
                if (rawConn instanceof HttpURLConnection httpConn) {
                    httpConn.setInstanceFollowRedirects(false);
                    httpConn.setConnectTimeout(4000);
                    httpConn.setReadTimeout(6000);
                    httpConn.setRequestProperty("User-Agent", "SonoraAudioIndexer/1.0");
                    int status = httpConn.getResponseCode();
                    if (status >= 300 && status < 400) {
                        String location = httpConn.getHeaderField("Location");
                        httpConn.disconnect();
                        if (location == null || location.isBlank()) {
                            return null;
                        }
                        URI nextUri = currentUri.resolve(location.trim());
                        if (!isSafeExternalUri(nextUri)) {
                            log.warn("Blocked unsafe SSRF redirect target: {}", nextUri);
                            return null;
                        }
                        currentUri = nextUri;
                        continue;
                    }
                    conn = httpConn;
                    break;
                } else {
                    return null;
                }
            }
            if (conn == null) {
                return null;
            }

            try {
                String path = currentUri.getPath() != null ? currentUri.getPath().toLowerCase(Locale.ROOT) : "";
                String ext = path.contains(".m4a") ? ".m4a" : path.contains(".ogg") ? ".ogg" : ".mp3";
                tmp = Files.createTempFile("sonora_fp_", ext);
                try (InputStream in = conn.getInputStream();
                     var out = Files.newOutputStream(tmp)) {
                    byte[] buf = new byte[8192];
                    int read;
                    long total = 0;
                    long maxBytes = 4L * 1024 * 1024; // up to 4MB sample
                    while ((read = in.read(buf)) != -1) {
                        out.write(buf, 0, read);
                        total += read;
                        if (total >= maxBytes) break;
                    }
                }
                return tmp;
            } finally {
                conn.disconnect();
            }
        } catch (Exception e) {
            if (tmp != null) {
                try {
                    Files.deleteIfExists(tmp);
                } catch (Exception ignored) {}
            }
            log.debug("Failed downloading audio sample for fingerprint {}: {}", urlStr, e.getMessage());
            return null;
        }
    }

    private URI parseAndValidateExternalUri(String urlStr) {
        if (urlStr == null || urlStr.isBlank()) {
            return null;
        }
        try {
            URI uri = URI.create(urlStr.trim());
            if (!isSafeExternalUri(uri)) {
                log.warn("Blocked potentially unsafe external audio URI: {}", urlStr);
                return null;
            }
            return uri;
        } catch (IllegalArgumentException e) {
            log.warn("Invalid external audio URI: {}", urlStr);
            return null;
        }
    }

    private boolean isSafeExternalUri(URI uri) {
        if (uri == null) return false;
        String scheme = uri.getScheme();
        if (scheme == null || (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme))) {
            return false;
        }
        if (uri.getUserInfo() != null) {
            return false;
        }
        String host = uri.getHost();
        if (host == null || host.isBlank()) {
            return false;
        }
        String lowerHost = host.toLowerCase(Locale.ROOT);
        if ("localhost".equals(lowerHost)
                || lowerHost.endsWith(".localhost")
                || lowerHost.endsWith(".local")
                || lowerHost.endsWith(".internal")) {
            return false;
        }
        try {
            InetAddress[] addresses = InetAddress.getAllByName(host);
            if (addresses.length == 0) {
                return false;
            }
            for (InetAddress addr : addresses) {
                if (isBlockedAddress(addr)) {
                    return false;
                }
            }
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean isBlockedAddress(InetAddress addr) {
        if (addr.isAnyLocalAddress()
                || addr.isLoopbackAddress()
                || addr.isLinkLocalAddress()
                || addr.isSiteLocalAddress()
                || addr.isMulticastAddress()) {
            return true;
        }
        byte[] raw = addr.getAddress();
        if (raw.length == 4) {
            int b0 = raw[0] & 0xFF;
            int b1 = raw[1] & 0xFF;
            if (b0 == 0 || b0 == 10 || b0 == 127) return true;
            if (b0 == 100 && (b1 >= 64 && b1 <= 127)) return true; // CGNAT 100.64.0.0/10
            if (b0 == 169 && b1 == 254) return true;               // Link-local 169.254.0.0/16
            if (b0 == 172 && (b1 >= 16 && b1 <= 31)) return true;  // RFC1918 172.16.0.0/12
            if (b0 == 192 && b1 == 168) return true;               // RFC1918 192.168.0.0/16
        } else if (raw.length == 16) {
            int b0 = raw[0] & 0xFF;
            if ((b0 & 0xFE) == 0xFC) return true; // IPv6 Unique Local Address fc00::/7
        }
        return false;
    }

    private String serialize(int[] fp) {
        StringBuilder sb = new StringBuilder(fp.length * 8);
        for (int i = 0; i < fp.length; i++) {
            if (i > 0) sb.append(',');
            sb.append(fp[i]);
        }
        return sb.toString();
    }

    private int[] deserialize(String s) {
        if (s == null || s.isBlank()) return new int[0];
        String[] parts = s.split(",");
        int[] out = new int[parts.length];
        int count = 0;
        for (String p : parts) {
            try {
                out[count++] = Integer.parseInt(p.trim());
            } catch (NumberFormatException ignored) {}
        }
        return count == out.length ? out : Arrays.copyOf(out, count);
    }
}
