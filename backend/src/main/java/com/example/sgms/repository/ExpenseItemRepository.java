package com.example.sgms.repository;

import com.example.sgms.entity.ExpenseItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExpenseItemRepository extends JpaRepository<ExpenseItem, Long> {
    java.util.List<ExpenseItem> findByBillSettlementId(Long billSettlementId);
}
