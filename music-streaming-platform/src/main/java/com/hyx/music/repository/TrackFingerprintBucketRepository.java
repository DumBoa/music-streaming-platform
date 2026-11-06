package com.hyx.music.repository;

import com.hyx.music.entity.TrackFingerprintBucket;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface TrackFingerprintBucketRepository extends JpaRepository<TrackFingerprintBucket, Long> {

    void deleteByTrackId(Long trackId);

    List<TrackFingerprintBucket> findByTrackId(Long trackId);

    @Query("""
        SELECT b.trackId, COUNT(b)
        FROM TrackFingerprintBucket b
        WHERE b.subHash IN :hashes AND b.trackId <> :excludeTrackId
        GROUP BY b.trackId
        ORDER BY COUNT(b) DESC
    """)
    List<Object[]> findCandidateTrackIds(
            @Param("hashes") Collection<Integer> hashes,
            @Param("excludeTrackId") Long excludeTrackId,
            Pageable pageable
    );
}
