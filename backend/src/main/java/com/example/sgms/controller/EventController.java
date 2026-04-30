package com.example.sgms.controller;

import com.example.sgms.dto.EventRequest;
import com.example.sgms.dto.WorkflowRequest;
import com.example.sgms.entity.Event;
import com.example.sgms.entity.User;
import com.example.sgms.service.AuthService;
import com.example.sgms.service.EventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "*")
public class EventController {

    @Autowired
    private EventService eventService;

    @Autowired
    private AuthService authService;

    @GetMapping
    public ResponseEntity<?> getEventsForUser(@RequestHeader("Authorization") String userIdStr) {
        try {
            Long userId = Long.parseLong(userIdStr);
            User user = authService.findById(userId);
            return ResponseEntity.ok(eventService.getEventsForRole(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Public endpoint - no auth required - used by board.html to show approved
    // events
    @GetMapping("/public")
    public ResponseEntity<?> getApprovedEventsByBoard(@RequestParam(required = false) Long boardId) {
        try {
            java.util.List<Event> events = eventService.getApprovedEventsForBoard(boardId);
            return ResponseEntity.ok(events);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Check if a preliminary proposal is approved and within deadline for final
    // submission
    @GetMapping("/{id}/final-proposal-eligible")
    public ResponseEntity<?> isFinalProposalEligible(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(eventService.checkFinalProposalEligibility(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/my-approvals")
    public ResponseEntity<?> getMyApprovals(@RequestHeader("Authorization") String userIdStr) {
        try {
            Long userId = Long.parseLong(userIdStr);
            return ResponseEntity.ok(eventService.getEventsInteractedByUser(userId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> createEvent(@RequestHeader("Authorization") String userIdStr,
            @RequestBody EventRequest request) {
        try {
            Long userId = Long.parseLong(userIdStr);
            Event event = eventService.createEvent(request, userId);
            return ResponseEntity.ok(event);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateEvent(@RequestHeader("Authorization") String userIdStr,
            @PathVariable Long id, @RequestBody EventRequest request) {
        try {
            Long userId = Long.parseLong(userIdStr);
            Event event = eventService.updateEvent(id, request, userId);
            return ResponseEntity.ok(event);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getEventDetails(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(eventService.getEventById(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<?> getEventHistory(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getEventHistory(id));
    }

    @PostMapping("/{id}/workflow")
    public ResponseEntity<?> processWorkflow(
            @RequestHeader("Authorization") String userIdStr,
            @PathVariable Long id,
            @RequestBody WorkflowRequest request) {
        try {
            Long userId = Long.parseLong(userIdStr);
            Event event = eventService.processWorkflow(id, request, userId);
            return ResponseEntity.ok(event);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{id}/bills")
    public ResponseEntity<?> submitBill(@PathVariable Long id, @RequestBody java.util.Map<String, String> payload) {
        try {
            java.math.BigDecimal amount = new java.math.BigDecimal(payload.get("amount"));
            return ResponseEntity
                    .ok(eventService.addBill(id, payload.get("description"), amount, payload.get("receiptUrl")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{id}/bills")
    public ResponseEntity<?> getEventBills(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getBillsForEvent(id));
    }

    @PutMapping("/bills/{billId}/status")
    public ResponseEntity<?> updateBillStatus(@PathVariable Long billId,
            @RequestBody java.util.Map<String, String> payload) {
        try {
            return ResponseEntity.ok(eventService.updateBillStatus(billId, payload.get("status")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
