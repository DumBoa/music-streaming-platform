package com.hyx.music.repository;

import com.hyx.music.entity.Track;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface TrackRepository extends JpaRepository<Track, Long> {
    Optional<Track> findByCatalogCode(String catalogCode);
    List<Track> findByStatusOrderByPlaysCountDesc(String status);
    List<Track> findByStatusOrderByCreatedAtDesc(String status);
    List<Track> findByStatusAndScheduledPublishAtLessThanEqual(String status, LocalDateTime now);
    List<Track> findByArtistIdOrderByCreatedAtDesc(Long artistId);
    List<Track> findByArtistIdAndStatusOrderByPlaysCountDesc(Long artistId, String status);
    List<Track> findByAlbumIdOrderByIdAsc(Long albumId);
    List<Track> findByAlbumIdAndStatusOrderByIdAsc(Long albumId, String status);

    @Query("""
        SELECT t FROM Track t
        LEFT JOIN FETCH t.artist
        LEFT JOIN FETCH t.album
        LEFT JOIN FETCH t.genre
        LEFT JOIN FETCH t.mood
        WHERE t.status = :status
        ORDER BY t.playsCount DESC
    """)
    List<Track> findWithRelationsByStatusOrderByPlaysCountDesc(@Param("status") String status);

    @Query("""
        SELECT t FROM Track t
        LEFT JOIN FETCH t.artist
        LEFT JOIN FETCH t.album
        LEFT JOIN FETCH t.genre
        LEFT JOIN FETCH t.mood
        WHERE t.status = :status
        ORDER BY t.createdAt DESC
    """)
    List<Track> findWithRelationsByStatusOrderByCreatedAtDesc(@Param("status") String status);

    @Query("""
        SELECT t FROM Track t
        LEFT JOIN FETCH t.artist
        LEFT JOIN FETCH t.album
        LEFT JOIN FETCH t.genre
        LEFT JOIN FETCH t.mood
        WHERE t.id IN :ids
    """)
    List<Track> findWithRelationsByIdIn(@Param("ids") Collection<Long> ids);

    @Query("""
        SELECT t FROM Track t
        LEFT JOIN FETCH t.artist
        LEFT JOIN FETCH t.album
        LEFT JOIN FETCH t.genre
        LEFT JOIN FETCH t.mood
        WHERE t.album.id IN :albumIds AND t.status = :status
        ORDER BY t.id ASC
    """)
    List<Track> findWithRelationsByAlbumIdInAndStatusOrderByIdAsc(
            @Param("albumIds") Collection<Long> albumIds,
            @Param("status") String status
    );

    @Query("""
        SELECT t FROM Track t
        LEFT JOIN FETCH t.artist
        LEFT JOIN FETCH t.album
        LEFT JOIN FETCH t.genre
        LEFT JOIN FETCH t.mood
        WHERE t.status = 'PUBLISHED'
          AND (:q IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(t.artist.stageName, t.artist.fullName, t.artist.username)) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(t.catalogCode, '')) LIKE LOWER(CONCAT('%', :q, '%')))
          AND (:genreId IS NULL OR t.genre.id = :genreId)
          AND (:moodId IS NULL OR t.mood.id = :moodId)
        ORDER BY t.playsCount DESC
    """)
    List<Track> searchPublished(@Param("q") String q, @Param("genreId") Long genreId, @Param("moodId") Long moodId);
}
