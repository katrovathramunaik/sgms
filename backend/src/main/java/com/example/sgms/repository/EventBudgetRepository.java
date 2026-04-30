package com.example.sgms.repository;

import com.example.sgms.entity.EventBudget;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EventBudgetRepository extends JpaRepository<EventBudget, Long> {
    List<EventBudget> findByEventId(Long eventId);
}
