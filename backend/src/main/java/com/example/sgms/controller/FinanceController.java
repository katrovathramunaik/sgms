package com.example.sgms.controller;

import com.example.sgms.entity.BillSettlement;
import com.example.sgms.entity.Event;
import com.example.sgms.entity.FinanceRecord;
import com.example.sgms.entity.User;
import com.example.sgms.repository.BillSettlementRepository;
import com.example.sgms.repository.EventRepository;
import com.example.sgms.repository.FinanceRecordRepository;
import com.example.sgms.repository.BoardBudgetRepository;
import com.example.sgms.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/finance")
@CrossOrigin(origins = "*")
public class FinanceController {

    @Autowired
    private EventRepository eventRepository;
    @Autowired
    private BillSettlementRepository settlementRepository;
    @Autowired
    private FinanceRecordRepository financeRepository;
    @Autowired
    private BoardBudgetRepository boardBudgetRepository;
    @Autowired
    private AuthService authService;

    @GetMapping("/boards")
    public ResponseEntity<?> getBoardBudgets(@RequestHeader("Authorization") String userIdStr) {
        try {
            Long userId = Long.parseLong(userIdStr);
            User user = authService.findById(userId);
            if (user == null)
                return ResponseEntity.status(401).body("Unauthorized");

            java.util.List<com.example.sgms.entity.BoardBudget> budgets = boardBudgetRepository.findAll();
            java.util.List<BillSettlement> settlements = settlementRepository.findAll();

            // Compute used budget dynamically from COMPLETED settlements per board
            java.util.Map<Long, BigDecimal> usedByBoard = new java.util.HashMap<>();
            for (BillSettlement s : settlements) {
                if (!"COMPLETED".equals(s.getStatus()) && !"VERIFIED_AND_CLOSED".equals(s.getStatus()))
                    continue;
                Event ev = s.getEvent();
                if (ev == null || ev.getBoard() == null)
                    continue;
                BigDecimal inst = ev.getInstituteFunds();
                if (inst == null)
                    inst = BigDecimal.ZERO;
                Long bId = ev.getBoard().getId();
                usedByBoard.merge(bId, inst, BigDecimal::add);
            }

            java.util.List<java.util.Map<String, Object>> out = new java.util.ArrayList<>();
            for (com.example.sgms.entity.BoardBudget bb : budgets) {
                java.util.Map<String, Object> row = new java.util.HashMap<>();
                BigDecimal total = bb.getTotalBudget() != null ? bb.getTotalBudget() : BigDecimal.ZERO;
                BigDecimal used = usedByBoard.getOrDefault(bb.getBoard().getId(), BigDecimal.ZERO);
                BigDecimal remaining = total.subtract(used);
                row.put("id", bb.getId());
                row.put("board", bb.getBoard());
                row.put("totalBudget", total);
                row.put("usedBudget", used);
                row.put("remainingBudget", remaining);
                out.add(row);
            }
            return ResponseEntity.ok(out);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/settlements")
    public ResponseEntity<?> getAllSettlements(@RequestHeader("Authorization") String userIdStr) {
        try {
            Long userId = Long.parseLong(userIdStr);
            User user = authService.findById(userId);
            if (user == null) {
                return ResponseEntity.status(401).body("Unauthorized");
            }

            java.util.List<BillSettlement> allSettlements = settlementRepository.findAll();
            java.util.List<BillSettlement> filtered = new java.util.ArrayList<>();

            for (BillSettlement s : allSettlements) {
                String uRole = user.getRole();
                if ("FACULTY_COORDINATOR".equals(uRole)) {
                    if (s.getEvent().getBoard().getId().equals(user.getBoard().getId())) {
                        filtered.add(s);
                    }
                } else if ("CLUB_COORDINATOR".equals(uRole)) {
                    if (s.getEvent().getCreatedBy().getId().equals(user.getId())) {
                        filtered.add(s);
                    }
                } else if ("GS".equals(uRole)) {
                    if (s.getEvent().getBoard().getId().equals(user.getBoard().getId())) {
                        filtered.add(s);
                    }
                } else {
                    // SA_OFFICE, ADSA, FINANCE_OFFICE, PRESIDENT, VICE_PRESIDENT
                    filtered.add(s);
                }
            }
            return ResponseEntity.ok(filtered);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    public static class SettlementWorkflowRequest {
        private String action;
        private String remarks;

        public String getAction() {
            return action;
        }

        public void setAction(String action) {
            this.action = action;
        }

        public String getRemarks() {
            return remarks;
        }

        public void setRemarks(String remarks) {
            this.remarks = remarks;
        }
    }

    @PostMapping("/settlements/{id}/workflow")
    public ResponseEntity<?> updateSettlementWorkflow(@PathVariable Long id,
            @RequestHeader("Authorization") String userIdStr, @RequestBody SettlementWorkflowRequest request) {
        try {
            Long userId = Long.parseLong(userIdStr);
            User user = authService.findById(userId);

            BillSettlement bs = settlementRepository.findById(id).orElse(null);
            if (bs == null)
                return ResponseEntity.status(404).body("Settlement Not Found");

            Event ev = bs.getEvent();

            if ("REJECT".equals(request.getAction())) {
                ev.setStatus("SETTLEMENT_REJECTED");
                bs.setStatus("REJECTED");
                if (request.getRemarks() != null)
                    bs.setRemarks(request.getRemarks());
            } else if ("REQUEST_MODIFICATION".equals(request.getAction())) {
                ev.setStatus("SETTLEMENT_MODIFICATION_REQUIRED");
                bs.setStatus("MODIFICATION_REQUIRED");
                if (request.getRemarks() != null)
                    bs.setRemarks(request.getRemarks());
            } else if ("APPROVE".equals(request.getAction())) {
                if ("FACULTY_COORDINATOR".equals(user.getRole())) {
                    ev.setStatus("SETTLEMENT_SA_VERIFICATION_PENDING");
                    bs.setStatus("SA_VERIFICATION_PENDING");
                } else if ("SA_OFFICE".equals(user.getRole())) {
                    if ("SETTLEMENT_SA_FINAL_APPROVAL_PENDING".equals(ev.getStatus())) {
                        ev.setStatus("SETTLEMENT_FINANCE_PENDING");
                        bs.setStatus("FINANCE_PENDING");
                    } else {
                        ev.setStatus("SETTLEMENT_ADSA_VERIFICATION_PENDING");
                        bs.setStatus("ADSA_VERIFICATION_PENDING");
                    }
                } else if ("ADSA".equals(user.getRole())) {
                    ev.setStatus("SETTLEMENT_SA_FINAL_APPROVAL_PENDING");
                    bs.setStatus("SA_FINAL_APPROVAL_PENDING");
                } else if ("FINANCE_OFFICE".equals(user.getRole())) {
                    ev.setStatus("COMPLETED");
                    bs.setStatus("COMPLETED");
                    bs.setReimbursementDate(java.time.LocalDate.now());
                }
                if (request.getRemarks() != null)
                    bs.setRemarks(request.getRemarks());
            }

            eventRepository.save(ev);
            settlementRepository.save(bs);

            return ResponseEntity.ok(bs);

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    @PostMapping("/settlements/{settlementId}/process")
    public ResponseEntity<?> processSettlement(
            @RequestHeader("Authorization") String userIdStr,
            @PathVariable Long settlementId,
            @RequestBody Map<String, String> payload) {
        try {
            Long userId = Long.parseLong(userIdStr);
            User user = authService.findById(userId);
            if (user == null || !"FINANCE_OFFICE".equals(user.getRole())) {
                return ResponseEntity.status(403).body("Not authorized as Finance Office.");
            }

            BillSettlement settlement = settlementRepository.findById(settlementId).orElse(null);
            if (settlement == null) {
                return ResponseEntity.status(404).body("Settlement not found");
            }

            String action = payload.get("action"); // "APPROVE" or "REJECT"
            String remarks = payload.get("remarks");

            Event event = settlement.getEvent();

            if ("REJECT".equals(action)) {
                settlement.setStatus("CHANGES_REQUESTED_BY_FINANCE");
                settlementRepository.save(settlement);
                event.setStatus("SETTLEMENT_REJECTED");
                eventRepository.save(event);
                return ResponseEntity.ok(settlement);
            }

            // APPROVE logic
            settlement.setStatus("VERIFIED_AND_CLOSED");
            settlementRepository.save(settlement);

            FinanceRecord record = new FinanceRecord();
            record.setSettlement(settlement);
            record.setProcessedBy(user);
            record.setTransactionReference(payload.get("transactionReference"));
            record.setRemarks(remarks);
            record.setPaymentDate(LocalDate.now());

            BigDecimal balance = settlement.getBalance();
            if (balance.compareTo(BigDecimal.ZERO) < 0) {
                record.setType("REIMBURSEMENT");
                record.setAmount(balance.abs());
                record.setStatus("FUNDS_DISBURSED");
            } else if (balance.compareTo(BigDecimal.ZERO) > 0) {
                record.setType("RECOVERY");
                record.setAmount(balance);
                record.setStatus("FUNDS_RECOVERED");
            } else {
                record.setType("SETTLED");
                record.setAmount(BigDecimal.ZERO);
                record.setStatus("CLOSED");
            }

            financeRepository.save(record);

            // Final Action: Complete Event
            event.setStatus("COMPLETED");
            eventRepository.save(event);

            return ResponseEntity.ok(record);

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
    }
}
