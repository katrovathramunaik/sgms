package com.example.sgms.service;

import com.example.sgms.repository.BoardRepository;
import com.example.sgms.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class ReportService {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private BoardRepository boardRepository;

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        long totalEvents = eventRepository.count();
        long approvedEvents = eventRepository.findByStatus("APPROVED").size();
        long rejectedEvents = eventRepository.findByStatus("REJECTED").size();

        stats.put("totalEvents", totalEvents);
        stats.put("approvedEvents", approvedEvents);
        stats.put("rejectedEvents", rejectedEvents);
        stats.put("pendingEvents", totalEvents - approvedEvents - rejectedEvents);

        return stats;
    }
}
