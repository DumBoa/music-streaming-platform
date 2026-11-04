package com.hyx.music.repository;

import com.hyx.music.entity.UserInteraction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserInteractionRepository extends JpaRepository<UserInteraction, Long> {
    Optional<UserInteraction> findByUserIdAndTargetTypeAndTargetIdAndActionType(
            Long userId, String targetType, Long targetId, String actionType
    );

    List<UserInteraction> findByUserIdAndActionTypeAndTargetTypeOrderByUpdatedAtDesc(
            Long userId, String actionType, String targetType
    );

    List<UserInteraction> findByTargetTypeAndTargetIdAndActionType(
            String targetType, Long targetId, String actionType
    );

    boolean existsByUserIdAndTargetTypeAndTargetIdAndActionType(
            Long userId, String targetType, Long targetId, String actionType
    );

    long countByTargetTypeAndTargetIdAndActionType(
            String targetType, Long targetId, String actionType
    );

    void deleteByTargetTypeAndTargetId(String targetType, Long targetId);

    @Query("SELECT ui.targetId, COUNT(ui) FROM UserInteraction ui " +
           "WHERE ui.targetType = :targetType AND ui.actionType = :actionType AND ui.targetId IN :targetIds " +
           "GROUP BY ui.targetId")
    List<Object[]> countByTargetTypeAndActionTypeAndTargetIds(
            @Param("targetType") String targetType,
            @Param("actionType") String actionType,
            @Param("targetIds") Collection<Long> targetIds
    );

    @Query(
        value = "SELECT CAST(created_at AS DATE) AS d, action_type, COUNT(*) AS cnt " +
                "FROM user_interactions " +
                "WHERE target_type = 'TRACK' AND target_id = :trackId " +
                "  AND action_type IN ('LIKE', 'REPOST') AND created_at >= :since " +
                "GROUP BY CAST(created_at AS DATE), action_type",
        nativeQuery = true
    )
    List<Object[]> countDailyActionsByTrackId(@Param("trackId") Long trackId, @Param("since") LocalDateTime since);

    @Query(
        value = "SELECT CAST(created_at AS DATE) AS d, action_type, COUNT(*) AS cnt " +
                "FROM user_interactions " +
                "WHERE target_type = 'TRACK' AND target_id IN (:trackIds) " +
                "  AND action_type IN ('LIKE', 'REPOST') AND created_at >= :since " +
                "GROUP BY CAST(created_at AS DATE), action_type",
        nativeQuery = true
    )
    List<Object[]> countDailyActionsByTrackIds(@Param("trackIds") Collection<Long> trackIds, @Param("since") LocalDateTime since);
}
