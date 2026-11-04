package com.hyx.music.repository;

import com.hyx.music.entity.PlaylistTrack;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlaylistTrackRepository extends JpaRepository<PlaylistTrack, Long> {
    List<PlaylistTrack> findByPlaylistIdOrderByPositionAsc(Long playlistId);
    Optional<PlaylistTrack> findByPlaylistIdAndTrackId(Long playlistId, Long trackId);
    void deleteByPlaylistIdAndTrackId(Long playlistId, Long trackId);
    void deleteAllByTrackId(Long trackId);
    void deleteAllByPlaylistId(Long playlistId);
    int countByPlaylistId(Long playlistId);
}
