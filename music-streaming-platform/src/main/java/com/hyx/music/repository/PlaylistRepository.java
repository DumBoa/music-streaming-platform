package com.hyx.music.repository;

import com.hyx.music.entity.Playlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PlaylistRepository extends JpaRepository<Playlist, Long> {
    List<Playlist> findByIsOfficialTrueOrderByCreatedAtDesc();
    List<Playlist> findByOwnerIdOrderByUpdatedAtDesc(Long ownerId);
    List<Playlist> findByIsPublicTrueOrderByFollowersCountDesc();
}
