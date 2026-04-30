package com.example.sgms.repository;

import com.example.sgms.entity.FinanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FinanceRecordRepository extends JpaRepository<FinanceRecord, Long> {
    FinanceRecord findBySettlementId(Long settlementId);
}
