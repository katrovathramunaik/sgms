package com.example.sgms.repository;

import com.example.sgms.entity.BillSettlement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BillSettlementRepository extends JpaRepository<BillSettlement, Long> {
    BillSettlement findByEventId(Long eventId);
}
