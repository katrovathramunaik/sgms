package com.example.sgms.controller;

import com.example.sgms.dto.SettlementRequest;
import com.example.sgms.entity.*;
import com.example.sgms.repository.*;
import com.example.sgms.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/events/{eventId}/settlements")
@CrossOrigin(origins = "*")
public class SettlementController {

    @Autowired
    private EventRepository eventRepository;
    @Autowired
    private BillSettlementRepository settlementRepository;
    @Autowired
    private FundDetailRepository fundDetailRepository;
    @Autowired
    private ExpenseItemRepository expenseItemRepository;
    @Autowired
    private AuthService authService;

    @PostMapping
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> submitSettlement(
            @PathVariable Long eventId,
            @RequestHeader("Authorization") String userIdStr,
            @RequestBody SettlementRequest request) {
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

            BillSettlement settlement = settlementRepository.findAll().stream()
                    .filter(s -> eventId.equals(s.getEvent().getId())).findFirst().orElse(null);

            if (settlement == null) {
                settlement = new BillSettlement();
                settlement.setEvent(event);
            } else {
                java.util.List<FundDetail> existFunds = fundDetailRepository.findByBillSettlementId(settlement.getId());
                if (existFunds != null)
                    fundDetailRepository.deleteAll(existFunds);

                java.util.List<ExpenseItem> existExps = expenseItemRepository
                        .findByBillSettlementId(settlement.getId());
                if (existExps != null)
                    expenseItemRepository.deleteAll(existExps);
            }

            settlement.setSubmittedBy(user);
            settlement.setDocumentsLink(request.getDocumentsLink());
            settlement.setReportLink(request.getReportLink());
            if (request.getAdvanceTaken() != null) {
                settlement.setAdvanceTaken(java.math.BigDecimal.valueOf(request.getAdvanceTaken()));
            }
            settlement.setStatus("FACULTY_PENDING");

            double totalFunds = 0;
            double totalExpenses = 0;

            BillSettlement savedSettlement = settlementRepository.save(settlement);

            if (request.getFunds() != null) {
                for (SettlementRequest.FundDto f : request.getFunds()) {
                    FundDetail fund = new FundDetail();
                    fund.setBillSettlement(savedSettlement);
                    fund.setSource(f.getSource());
                    fund.setAmount(java.math.BigDecimal.valueOf(f.getAmount()));
                    fundDetailRepository.save(fund);
                    totalFunds += f.getAmount();
                }
            }

            if (request.getExpenses() != null) {
                for (SettlementRequest.ExpenseDto e : request.getExpenses()) {
                    ExpenseItem exp = new ExpenseItem();
                    exp.setBillSettlement(savedSettlement);
                    exp.setItemName(e.getItemName());
                    exp.setAmount(java.math.BigDecimal.valueOf(e.getAmount()));
                    exp.setVendorInfo(e.getVendorInfo());
                    exp.setCategory(e.getCategory() != null ? e.getCategory() : "Miscellaneous");
                    exp.setProofType(e.getProofType() != null ? e.getProofType() : "NONE");
                    exp.setPaymentStatus(e.getPaymentStatus() != null ? e.getPaymentStatus() : "YET_TO_BE_PAID");
                    exp.setReceiptUrl(e.getReceiptUrl());
                    expenseItemRepository.save(exp);
                    totalExpenses += e.getAmount();
                }
            }

            savedSettlement.setTotalCollection(java.math.BigDecimal.valueOf(totalFunds));
            savedSettlement.setTotalExpenditure(java.math.BigDecimal.valueOf(totalExpenses));
            savedSettlement.setBalance(java.math.BigDecimal.valueOf(totalFunds - totalExpenses));

            settlementRepository.save(savedSettlement);

            // Update Event Status
            event.setStatus("SETTLEMENT_FACULTY_VERIFICATION_PENDING");
            eventRepository.save(event);

            return ResponseEntity.ok(savedSettlement);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> getSettlementByEvent(@PathVariable Long eventId) {
        try {
            java.util.List<BillSettlement> all = settlementRepository.findAll();
            for (BillSettlement s : all) {
                if (s.getEvent() != null && eventId.equals(s.getEvent().getId())) {
                    java.util.Map<String, Object> out = new java.util.HashMap<>();
                    out.put("id", s.getId());
                    out.put("status", s.getStatus());
                    out.put("advanceTaken", s.getAdvanceTaken());
                    out.put("totalCollection", s.getTotalCollection());
                    out.put("totalExpenditure", s.getTotalExpenditure());
                    out.put("balance", s.getBalance());
                    out.put("remarks", s.getRemarks());
                    out.put("documentsLink", s.getDocumentsLink());
                    out.put("reportLink", s.getReportLink());
                    out.put("reimbursementDate", s.getReimbursementDate());
                    out.put("funds", fundDetailRepository.findByBillSettlementId(s.getId()));
                    out.put("expenses", expenseItemRepository.findByBillSettlementId(s.getId()));
                    return ResponseEntity.ok(out);
                }
            }
            return ResponseEntity.status(404).body("No settlement for this event");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }
}
