package com.hyx.music.repository;

import com.hyx.music.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByTrackIdOrderByCreatedAtDesc(Long trackId);
    List<Comment> findByTrackArtistIdOrderByCreatedAtDesc(Long artistId);
    List<Comment> findAllByOrderByCreatedAtDesc();
    void deleteAllByTrackId(Long trackId);
    long countByTrackId(Long trackId);

    @Query("SELECT c.track.id, COUNT(c) FROM Comment c WHERE c.track.id IN :trackIds GROUP BY c.track.id")
    List<Object[]> countCommentsByTrackIds(@Param("trackIds") Collection<Long> trackIds);
}
