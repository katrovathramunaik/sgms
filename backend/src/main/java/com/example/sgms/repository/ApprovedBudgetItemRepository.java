package com.example.sgms.repository;

import com.example.sgms.entity.ApprovedBudgetItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ApprovedBudgetItemRepository extends JpaRepository<ApprovedBudgetItem, Long> {
    List<ApprovedBudgetItem> findByEventId(Long eventId);
}
