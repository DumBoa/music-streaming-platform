package com.hyx.music.repository;

import com.hyx.music.entity.TrackPlayEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Repository
public interface TrackPlayEventRepository extends JpaRepository<TrackPlayEvent, Long> {

    boolean existsByTrackIdAndListenerKeyAndCreatedAtAfter(Long trackId, String listenerKey, LocalDateTime cutoff);

    void deleteAllByTrackId(Long trackId);

    @Query(
        value = "SELECT CAST(created_at AS DATE) AS d, COUNT(*) AS cnt " +
                "FROM track_play_events " +
                "WHERE track_id = :trackId AND created_at >= :since " +
                "GROUP BY CAST(created_at AS DATE) " +
                "ORDER BY d ASC",
        nativeQuery = true
    )
    List<Object[]> countDailyPlaysByTrackId(@Param("trackId") Long trackId, @Param("since") LocalDateTime since);

    @Query(
        value = "SELECT CAST(created_at AS DATE) AS d, COUNT(*) AS cnt " +
                "FROM track_play_events " +
                "WHERE track_id IN (:trackIds) AND created_at >= :since " +
                "GROUP BY CAST(created_at AS DATE) " +
                "ORDER BY d ASC",
        nativeQuery = true
    )
    List<Object[]> countDailyPlaysByTrackIds(@Param("trackIds") Collection<Long> trackIds, @Param("since") LocalDateTime since);

    @Query("SELECT e.source, COUNT(e) FROM TrackPlayEvent e WHERE e.trackId = :trackId AND e.createdAt >= :since GROUP BY e.source ORDER BY COUNT(e) DESC")
    List<Object[]> countSourcesByTrackId(@Param("trackId") Long trackId, @Param("since") LocalDateTime since);

    @Query("SELECT e.source, COUNT(e) FROM TrackPlayEvent e WHERE e.trackId IN :trackIds AND e.createdAt >= :since GROUP BY e.source ORDER BY COUNT(e) DESC")
    List<Object[]> countSourcesByTrackIds(@Param("trackIds") Collection<Long> trackIds, @Param("since") LocalDateTime since);

    @Query("SELECT e.region, COUNT(e) FROM TrackPlayEvent e WHERE e.trackId = :trackId AND e.createdAt >= :since GROUP BY e.region ORDER BY COUNT(e) DESC")
    List<Object[]> countRegionsByTrackId(@Param("trackId") Long trackId, @Param("since") LocalDateTime since);

    @Query("SELECT e.region, COUNT(e) FROM TrackPlayEvent e WHERE e.trackId IN :trackIds AND e.createdAt >= :since GROUP BY e.region ORDER BY COUNT(e) DESC")
    List<Object[]> countRegionsByTrackIds(@Param("trackIds") Collection<Long> trackIds, @Param("since") LocalDateTime since);
}
