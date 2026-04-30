package com.example.sgms.repository;

import com.example.sgms.entity.EventWorkflowHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventWorkflowHistoryRepository extends JpaRepository<EventWorkflowHistory, Long> {
    List<EventWorkflowHistory> findByEventIdOrderByCreatedAtDesc(Long eventId);

    List<EventWorkflowHistory> findByUserIdOrderByCreatedAtDesc(Long userId);
}
