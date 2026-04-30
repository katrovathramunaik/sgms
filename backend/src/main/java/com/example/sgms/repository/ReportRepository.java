package com.example.sgms.repository;

import com.example.sgms.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportRepository extends JpaRepository<Report, Long> {
    Report findByEventId(Long eventId);
}
