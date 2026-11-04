package com.hyx.music.repository;

import com.hyx.music.entity.Album;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlbumRepository extends JpaRepository<Album, Long> {
    List<Album> findByArtistIdOrderByCreatedAtDesc(Long artistId);
    List<Album> findByIsPublishedTrueOrderByCreatedAtDesc();
    List<Album> findByTitleContainingIgnoreCaseAndIsPublishedTrue(String title);
}
