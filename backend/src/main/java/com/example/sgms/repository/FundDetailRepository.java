package com.example.sgms.repository;

import com.example.sgms.entity.FundDetail;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FundDetailRepository extends JpaRepository<FundDetail, Long> {
    java.util.List<FundDetail> findByBillSettlementId(Long billSettlementId);
}
