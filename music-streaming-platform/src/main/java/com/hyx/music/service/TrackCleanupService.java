package com.hyx.music.service;

import com.hyx.music.entity.ModerationReport;
import com.hyx.music.entity.Track;
import com.hyx.music.entity.User;
import com.hyx.music.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class TrackCleanupService {

    private final TrackRepository trackRepository;
    private final UserRepository userRepository;
    private final UserInteractionRepository interactionRepository;
    private final CommentRepository commentRepository;
    private final PlaylistTrackRepository playlistTrackRepository;
    private final ModerationReportRepository reportRepository;
    private final TrackPlayEventRepository playEventRepository;
    private final AudioFingerprintService audioFingerprintService;

    /**
     * Safely removes a track along with all foreign-key and interaction references
     * so deleting a track never fails with PostgreSQL constraint violations.
     */
    @Transactional
    public void deleteTrackWithRelations(Track track) {
        if (track == null || track.getId() == null) return;
        Long trackId = track.getId();

        User owner = track.getArtist();
        if (owner != null) {
            boolean ownerChanged = false;
            if (Objects.equals(owner.getPinnedTrackId(), trackId)) {
                owner.setPinnedTrackId(null);
                ownerChanged = true;
            }
            if (owner.getPinnedTrackIds() != null && owner.getPinnedTrackIds().remove(trackId)) {
                owner.setPinnedTrackId(owner.getPinnedTrackIds().isEmpty() ? null : owner.getPinnedTrackIds().get(0));
                ownerChanged = true;
            }
            if (ownerChanged) {
                userRepository.save(owner);
            }
        }

        interactionRepository.deleteByTargetTypeAndTargetId("TRACK", trackId);
        playlistTrackRepository.deleteAllByTrackId(trackId);
        commentRepository.deleteAllByTrackId(trackId);
        playEventRepository.deleteAllByTrackId(trackId);

        List<ModerationReport> linkedReports = reportRepository.findByTrackId(trackId);
        if (!linkedReports.isEmpty()) {
            for (ModerationReport report : linkedReports) {
                report.setTrack(null);
            }
            reportRepository.saveAll(linkedReports);
        }

        audioFingerprintService.deleteBuckets(trackId);
        trackRepository.delete(track);
    }
}
