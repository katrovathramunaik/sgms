package com.example.sgms.controller;

import com.example.sgms.dto.ReportRequest;
import com.example.sgms.entity.Event;
import com.example.sgms.entity.Report;
import com.example.sgms.entity.User;
import com.example.sgms.repository.EventRepository;
import com.example.sgms.repository.ReportRepository;
import com.example.sgms.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/events/{eventId}/report")
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private ReportRepository reportRepository;
    @Autowired
    private EventRepository eventRepository;
    @Autowired
    private AuthService authService;

    @PostMapping
    public ResponseEntity<?> submitReport(
            @PathVariable Long eventId,
            @RequestHeader("Authorization") String userIdStr,
            @RequestBody ReportRequest request) {
        try {
            Long userId = Long.parseLong(userIdStr);
            User user = authService.findById(userId);
            if (user == null) {
                return ResponseEntity.status(401).body("Unauthorized");
            }

            Event event = eventRepository.findById(eventId).orElse(null);
            if (event == null) {
                return ResponseEntity.status(404).body("Event not found");
            }

            if (!"APPROVED".equals(event.getStatus()) && !"PENDING_SA_FINAL".equals(event.getStatus())) { // Allow if
                                                                                                          // ADSA just
                                                                                                          // approved
                // For now, let's just make sure it's valid.
            }

            Report report = reportRepository.findByEventId(eventId);
            if (report == null) {
                report = new Report();
                report.setEvent(event);
                report.setSubmittedBy(user);
            }
            report.setSummary(request.getSummary());
            report.setReportPdf(request.getPhotosLink());
            report.setActualParticipants(request.getActualParticipants());
            report.setActualExpenditure(request.getActualExpenditure());

            reportRepository.save(report);

            // Update event status
            event.setStatus("UNDER_FACULTY_REVIEW_REPORT");
            eventRepository.save(event);

            return ResponseEntity.ok(report);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> getReport(@PathVariable Long eventId) {
        try {
            Report report = reportRepository.findByEventId(eventId);
            if (report == null) {
                return ResponseEntity.status(404).body("Report not found for this event");
            }
            return ResponseEntity.ok(report);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
    }
}
