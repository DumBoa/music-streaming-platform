package com.hyx.music.repository;

import com.hyx.music.entity.ModerationReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ModerationReportRepository extends JpaRepository<ModerationReport, Long> {
    List<ModerationReport> findAllByOrderByUpdatedAtDesc();
    List<ModerationReport> findByTargetUserIdOrderByUpdatedAtDesc(Long targetUserId);
    List<ModerationReport> findByTrackId(Long trackId);
    long countByStatusIn(List<String> statuses);
}
