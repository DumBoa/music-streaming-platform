package com.hyx.music.repository;

import com.hyx.music.entity.Role;
import com.hyx.music.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    List<User> findByRole(Role role);

    @Query("""
        SELECT DISTINCT u FROM User u
        WHERE u.enabled = true
          AND (
            u.role = com.hyx.music.entity.Role.ARTIST
            OR EXISTS (SELECT 1 FROM Track t WHERE t.artist.id = u.id AND t.status = 'PUBLISHED')
          )
          AND (
            :q IS NULL
            OR LOWER(COALESCE(u.stageName, u.fullName, u.username)) LIKE LOWER(CONCAT('%', :q, '%'))
            OR LOWER(u.username) LIKE LOWER(CONCAT('%', :q, '%'))
          )
    """)
    List<User> searchCreators(@Param("q") String q);
}
