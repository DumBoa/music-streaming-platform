package com.hyx.music.repository;

import com.hyx.music.entity.SupportTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    List<SupportTicket> findByUserIdOrderByUpdatedAtDesc(Long userId);
    List<SupportTicket> findAllByOrderByUpdatedAtDesc();
}
