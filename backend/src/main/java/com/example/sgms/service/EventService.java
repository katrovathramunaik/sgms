package com.example.sgms.service;

import com.example.sgms.dto.EventRequest;
import com.example.sgms.dto.WorkflowRequest;
import com.example.sgms.entity.*;
import com.example.sgms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;
    @Autowired
    private EventWorkflowHistoryRepository historyRepository;
    @Autowired
    private ClubRepository clubRepository;
    @Autowired
    private AuthService authService;
    @Autowired
    private EventBudgetRepository eventBudgetRepository;
    @Autowired
    private ApprovedBudgetItemRepository approvedBudgetItemRepository;
    @Autowired
    private EventScheduleRepository eventScheduleRepository;

    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    public List<Event> getApprovedEventsForBoard(Long boardId) {
        List<String> approvedStatuses = java.util.Arrays.asList(
                "APPROVED", "PRELIM_APPROVED", "COMPLETED",
                "SETTLEMENT_FACULTY_VERIFICATION_PENDING",
                "SETTLEMENT_SA_VERIFICATION_PENDING",
                "SETTLEMENT_ADSA_VERIFICATION_PENDING",
                "SETTLEMENT_SA_FINAL_APPROVAL_PENDING",
                "SETTLEMENT_FINANCE_PENDING");
        List<Event> all = boardId != null
                ? eventRepository.findByBoardId(boardId)
                : eventRepository.findAll();
        return all.stream()
                .filter(e -> approvedStatuses.contains(e.getStatus()))
                .collect(Collectors.toList());
    }

    public java.util.Map<String, Object> checkFinalProposalEligibility(Long prelimId) {
        Event prelim = eventRepository.findById(prelimId)
                .orElseThrow(() -> new RuntimeException("Preliminary Proposal not found."));
        boolean approved = "PRELIM_APPROVED".equals(prelim.getStatus());
        boolean withinDeadline = prelim.getFinalProposalDeadline() == null
                || !java.time.LocalDate.now().isAfter(prelim.getFinalProposalDeadline());
        java.util.Map<String, Object> result = new java.util.LinkedHashMap<>();
        result.put("eligible", approved && withinDeadline);
        result.put("approved", approved);
        result.put("withinDeadline", withinDeadline);
        result.put("deadline", prelim.getFinalProposalDeadline());
        result.put("title", prelim.getTitle());
        return result;
    }

    public List<Event> getEventsForRole(User user) {
        String role = user.getRole();
        switch (role) {
            case "CLUB_COORDINATOR":
                // GS also sees their own submissions
                return eventRepository.findByCreatedById(user.getId());
            case "GS": {
                // GS sees preliminary/final events awaiting GS review (submitted by
                // coordinators)
                // and also their own submissions
                List<Event> gsQueue = eventRepository.findByBoardId(user.getBoard().getId()).stream()
                        .filter(e -> "PRELIM_PENDING_GS".equals(e.getStatus())
                                || "FINAL_PENDING_GS".equals(e.getStatus()))
                        .collect(Collectors.toList());
                List<Event> gsOwn = eventRepository.findByCreatedById(user.getId());
                gsOwn.forEach(e -> {
                    if (!gsQueue.contains(e))
                        gsQueue.add(e);
                });
                return gsQueue;
            }
            case "VICE_PRESIDENT":
                return eventRepository.findAll().stream()
                        .filter(e -> "PRELIM_PENDING_VP".equals(e.getStatus())
                                || "FINAL_PENDING_VP".equals(e.getStatus()))
                        .collect(Collectors.toList());
            case "PRESIDENT":
                return eventRepository.findAll().stream()
                        .filter(e -> "PRELIM_PENDING_PRESIDENT".equals(e.getStatus())
                                || "FINAL_PENDING_PRESIDENT".equals(e.getStatus()))
                        .collect(Collectors.toList());
            case "SA_OFFICE":
                return eventRepository.findAll().stream()
                        .filter(e -> "PRELIM_PENDING_SA".equals(e.getStatus())
                                || "FINAL_PENDING_SA".equals(e.getStatus())
                                || "SETTLEMENT_SA_VERIFICATION_PENDING".equals(e.getStatus())
                                || "SETTLEMENT_SA_FINAL_APPROVAL_PENDING".equals(e.getStatus()))
                        .collect(Collectors.toList());
            case "FACULTY_COORDINATOR":
                return eventRepository.findByBoardId(user.getBoard().getId()).stream()
                        .filter(e -> "PRELIM_PENDING_FACULTY".equals(e.getStatus())
                                || "FINAL_PENDING_FACULTY".equals(e.getStatus())
                                || "SETTLEMENT_FACULTY_VERIFICATION_PENDING".equals(e.getStatus()))
                        .collect(Collectors.toList());
            case "ADSA":
                return eventRepository.findAll().stream()
                        .filter(e -> "PRELIM_PENDING_ADSA".equals(e.getStatus())
                                || "FINAL_PENDING_ADSA".equals(e.getStatus())
                                || "SETTLEMENT_ADSA_VERIFICATION_PENDING".equals(e.getStatus()))
                        .collect(Collectors.toList());
            case "FINANCE_OFFICE":
                return eventRepository.findByStatus("SETTLEMENT_FINANCE_PENDING");
            default:
                return List.of();
        }
    }

    @Transactional
    public Event createEvent(EventRequest request, Long userId) {
        User user = authService.findById(userId);

        // Determine proposal type (default PRELIMINARY)
        String proposalType = (request.getProposalType() != null && !request.getProposalType().isBlank())
                ? request.getProposalType().toUpperCase()
                : "PRELIMINARY";
        boolean isFinal = "FINAL".equals(proposalType);

        String category = (request.getCategory() != null && !request.getCategory().isBlank())
                ? request.getCategory().toUpperCase()
                : "REGULAR";

        // Validate Final proposal
        if (isFinal) {
            Long prelimId = request.getLinkedPreliminaryId();
            if (prelimId == null) {
                throw new RuntimeException("A Final Proposal must reference an approved Preliminary Proposal.");
            }
            Event prelim = eventRepository.findById(prelimId)
                    .orElseThrow(() -> new RuntimeException("Linked Preliminary Proposal not found."));
            if (!"PRELIM_APPROVED".equals(prelim.getStatus())) {
                throw new RuntimeException("The linked Preliminary Proposal is not yet approved.");
            }
            if (prelim.getFinalProposalDeadline() != null
                    && java.time.LocalDate.now().isAfter(prelim.getFinalProposalDeadline())) {
                throw new RuntimeException("The deadline for submitting the Final Proposal has passed.");
            }
        }

        Club club;
        if ("CLUB_COORDINATOR".equals(user.getRole()) && user.getClub() != null) {
            club = user.getClub();
        } else if ("GS".equals(user.getRole()) && user.getBoard() != null) {
            club = clubRepository.findByBoardId(user.getBoard().getId()).stream().findFirst()
                    .orElseThrow(() -> new RuntimeException("No club found for this board to assign event"));
        } else {
            club = clubRepository.findById(request.getClubId())
                    .orElseThrow(() -> new RuntimeException("Club not found"));
        }

        // Determine first status based on submitter role and proposal type
        String prefix = isFinal ? "FINAL" : "PRELIM";
        String initialStatus;
        if ("GS".equals(user.getRole())) {
            initialStatus = prefix + "_PENDING_VP";
        } else {
            initialStatus = prefix + "_PENDING_GS";
        }

        Event event = new Event();
        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setClub(club);
        event.setBoard(club.getBoard());
        event.setEventDate(request.getEventDate());
        event.setEventEndDate(request.getEventEndDate());
        event.setVenue(request.getVenue() != null ? request.getVenue() : "");
        event.setProposalType(proposalType);
        event.setCategory(category);
        event.setObjectives(request.getObjectives());
        event.setFinalProposalDeadline(request.getFinalProposalDeadline());
        event.setSponsorInfo(request.getSponsorInfo());
        event.setInstituteFunds(request.getInstituteFunds());
        if (request.getSponsorAmount() != null) {
            event.setSponsorAmount(request.getSponsorAmount());
        }
        if (request.getOtherFunds() != null) {
            event.setOtherFunds(request.getOtherFunds());
        }
        if (request.getAdvanceRequested() != null) {
            event.setAdvanceRequested(request.getAdvanceRequested());
        }
        event.setLinkedPreliminaryId(request.getLinkedPreliminaryId());

        java.math.BigDecimal totalBudget = java.math.BigDecimal.ZERO;
        if (request.getBudgetItems() != null) {
            for (com.example.sgms.dto.BudgetItemRequest item : request.getBudgetItems()) {
                if (item.getAmount() != null) {
                    totalBudget = totalBudget.add(item.getAmount());
                }
            }
        }
        event.setBudgetRequired(totalBudget);
        event.setExpectedParticipants(
                request.getExpectedParticipants() != null ? request.getExpectedParticipants() : 0);
        event.setDocumentPath(request.getDocumentPath());
        event.setFundingRequirements(request.getFundingRequirements());
        event.setResourcesRequired(request.getResourcesRequired());
        event.setStatus(initialStatus);
        event.setCreatedBy(user);

        Event savedEvent = eventRepository.save(event);

        if (request.getBudgetItems() != null) {
            for (com.example.sgms.dto.BudgetItemRequest itemReq : request.getBudgetItems()) {
                EventBudget eb = new EventBudget();
                eb.setEvent(savedEvent);
                eb.setItemName(itemReq.getItemName());
                eb.setDescription(itemReq.getDescription());
                eb.setAmount(itemReq.getAmount() != null ? itemReq.getAmount() : java.math.BigDecimal.ZERO);
                eventBudgetRepository.save(eb);
            }
        }

        if (request.getScheduleItems() != null) {
            for (com.example.sgms.dto.EventScheduleRequest esReq : request.getScheduleItems()) {
                EventSchedule es = new EventSchedule();
                es.setEvent(savedEvent);
                es.setSubEventName(esReq.getSubEventName());
                es.setTiming(esReq.getTiming());
                es.setVenue(esReq.getVenue());
                es.setDayNumber(esReq.getDayNumber() != null ? esReq.getDayNumber() : 1);
                eventScheduleRepository.save(es);
            }
        }

        logHistory(savedEvent, user, "CREATE", initialStatus, proposalType + " proposal submitted");
        return savedEvent;
    }

    @Transactional
    public Event updateEvent(Long eventId, EventRequest request, Long userId) {
        Event event = getEventById(eventId);
        User user = authService.findById(userId);

        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setEventDate(request.getEventDate());
        event.setEventEndDate(request.getEventEndDate());
        event.setVenue(request.getVenue());
        if (request.getObjectives() != null)
            event.setObjectives(request.getObjectives());
        if (request.getSponsorInfo() != null)
            event.setSponsorInfo(request.getSponsorInfo());
        if (request.getInstituteFunds() != null)
            event.setInstituteFunds(request.getInstituteFunds());
        if (request.getSponsorAmount() != null)
            event.setSponsorAmount(request.getSponsorAmount());
        if (request.getOtherFunds() != null)
            event.setOtherFunds(request.getOtherFunds());
        if (request.getAdvanceRequested() != null)
            event.setAdvanceRequested(request.getAdvanceRequested());
        if (request.getFinalProposalDeadline() != null)
            event.setFinalProposalDeadline(request.getFinalProposalDeadline());

        if (event.getBudgetItems() != null) {
            eventBudgetRepository.deleteAll(event.getBudgetItems());
            event.getBudgetItems().clear();
        }
        if (event.getScheduleItems() != null) {
            eventScheduleRepository.deleteAll(event.getScheduleItems());
            event.getScheduleItems().clear();
        }

        java.math.BigDecimal totalBudget = java.math.BigDecimal.ZERO;
        if (request.getBudgetItems() != null) {
            for (com.example.sgms.dto.BudgetItemRequest item : request.getBudgetItems()) {
                if (item.getAmount() != null) {
                    totalBudget = totalBudget.add(item.getAmount());
                }
            }
        }
        event.setBudgetRequired(totalBudget);
        event.setExpectedParticipants(request.getExpectedParticipants());
        event.setDocumentPath(request.getDocumentPath());
        event.setFundingRequirements(request.getFundingRequirements());
        event.setResourcesRequired(request.getResourcesRequired());

        Event savedEvent = eventRepository.save(event);

        if (request.getBudgetItems() != null) {
            for (com.example.sgms.dto.BudgetItemRequest itemReq : request.getBudgetItems()) {
                EventBudget eb = new EventBudget();
                eb.setEvent(savedEvent);
                eb.setItemName(itemReq.getItemName());
                eb.setDescription(itemReq.getDescription());
                eb.setAmount(itemReq.getAmount() != null ? itemReq.getAmount() : java.math.BigDecimal.ZERO);
                eventBudgetRepository.save(eb);
            }
        }

        if (request.getScheduleItems() != null) {
            for (com.example.sgms.dto.EventScheduleRequest esReq : request.getScheduleItems()) {
                EventSchedule es = new EventSchedule();
                es.setEvent(savedEvent);
                es.setSubEventName(esReq.getSubEventName());
                es.setTiming(esReq.getTiming());
                es.setVenue(esReq.getVenue());
                es.setDayNumber(esReq.getDayNumber() != null ? esReq.getDayNumber() : 1);
                eventScheduleRepository.save(es);
            }
        }

        logHistory(savedEvent, user, "UPDATE", event.getStatus(), "Event Details Modified by Coordinator");
        return savedEvent;
    }

    @Transactional
    public Event processWorkflow(Long eventId, WorkflowRequest request, Long userId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        User user = authService.findById(userId);

        String currentStatus = event.getStatus();
        String nextStatus = currentStatus;

        if (request.getTargetStatus() != null && !request.getTargetStatus().isEmpty()) {
            nextStatus = request.getTargetStatus();
        } else {
            if ("APPROVE".equals(request.getAction()) || "APPROVE_BUDGET".equals(request.getAction())) {
                nextStatus = getNextStage(currentStatus);
            } else if ("REJECT".equals(request.getAction())) {
                nextStatus = "REJECTED";
            } else if ("REQUEST_MODIFICATION".equals(request.getAction())) {
                nextStatus = "MODIFICATION_REQUIRED";
            } else if ("RESUBMIT".equals(request.getAction())) {
                // Resubmit: send back to first approver stage based on proposal type
                if (currentStatus.startsWith("FINAL")) {
                    nextStatus = "GS".equals(user.getRole()) ? "FINAL_PENDING_VP" : "FINAL_PENDING_GS";
                } else {
                    nextStatus = "GS".equals(user.getRole()) ? "PRELIM_PENDING_VP" : "PRELIM_PENDING_GS";
                }
            }
        }

        event.setStatus(nextStatus);
        Event savedEvent = eventRepository.save(event);

        if (request.getApprovedBudgetItems() != null && !request.getApprovedBudgetItems().isEmpty()) {
            for (com.example.sgms.dto.BudgetItemRequest itemReq : request.getApprovedBudgetItems()) {
                ApprovedBudgetItem abi = new ApprovedBudgetItem();
                abi.setEvent(savedEvent);
                abi.setItemName(itemReq.getItemName());
                abi.setApprovedAmount(itemReq.getAmount() != null ? itemReq.getAmount() : java.math.BigDecimal.ZERO);
                approvedBudgetItemRepository.save(abi);
            }
        }

        logHistory(savedEvent, user, request.getAction() != null ? request.getAction() : "UPDATE", nextStatus,
                request.getCommentText());
        return savedEvent;
    }

    private String getNextStage(String currentStage) {
        switch (currentStage) {
            // ── Preliminary Proposal Chain ──────────────────────────────────────
            case "PRELIM_PENDING_GS":
                return "PRELIM_PENDING_VP";
            case "PRELIM_PENDING_VP":
                return "PRELIM_PENDING_PRESIDENT";
            case "PRELIM_PENDING_PRESIDENT":
                return "PRELIM_PENDING_FACULTY";
            case "PRELIM_PENDING_FACULTY":
                return "PRELIM_PENDING_SA";
            case "PRELIM_PENDING_SA":
                return "PRELIM_PENDING_ADSA";
            case "PRELIM_PENDING_ADSA":
                return "PRELIM_APPROVED";
            // ── Final Proposal Chain ────────────────────────────────────────────
            case "FINAL_PENDING_GS":
                return "FINAL_PENDING_VP";
            case "FINAL_PENDING_VP":
                return "FINAL_PENDING_PRESIDENT";
            case "FINAL_PENDING_PRESIDENT":
                return "FINAL_PENDING_FACULTY";
            case "FINAL_PENDING_FACULTY":
                return "FINAL_PENDING_SA";
            case "FINAL_PENDING_SA":
                return "FINAL_PENDING_ADSA";
            case "FINAL_PENDING_ADSA":
                return "APPROVED";
            // ── Legacy single-stage (backward compat) ───────────────────────────
            case "PENDING_GS":
                return "PENDING_FACULTY";
            case "PENDING_FACULTY":
                return "PENDING_SA";
            case "PENDING_SA":
                return "PENDING_ADSA";
            case "PENDING_ADSA":
                return "APPROVED";
            // ── Bill Settlement Chain ───────────────────────────────────────────
            case "SETTLEMENT_FACULTY_VERIFICATION_PENDING":
                return "SETTLEMENT_SA_VERIFICATION_PENDING";
            case "SETTLEMENT_SA_VERIFICATION_PENDING":
                return "SETTLEMENT_ADSA_VERIFICATION_PENDING";
            case "SETTLEMENT_ADSA_VERIFICATION_PENDING":
                return "SETTLEMENT_SA_FINAL_APPROVAL_PENDING";
            case "SETTLEMENT_SA_FINAL_APPROVAL_PENDING":
                return "SETTLEMENT_FINANCE_PENDING";
            case "SETTLEMENT_FINANCE_PENDING":
                return "COMPLETED";
            default:
                return currentStage;
        }
    }

    private void logHistory(Event event, User user, String action, String stage, String comment) {
        EventWorkflowHistory history = new EventWorkflowHistory();
        history.setEvent(event);
        history.setUser(user);
        history.setAction(action);
        history.setStage(stage);
        history.setCommentText(comment);
        historyRepository.save(history);
    }

    public Event getEventById(Long id) {
        return eventRepository.findById(id).orElseThrow(() -> new RuntimeException("Event not found"));
    }

    public List<EventWorkflowHistory> getEventHistory(Long eventId) {
        return historyRepository.findByEventIdOrderByCreatedAtDesc(eventId);
    }

    public List<Event> getEventsInteractedByUser(Long userId) {
        List<EventWorkflowHistory> histories = historyRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return histories.stream()
                .map(EventWorkflowHistory::getEvent)
                .distinct()
                .collect(Collectors.toList());
    }

    @Autowired
    private com.example.sgms.repository.BillRepository billRepository;

    @Transactional
    public Event submitReport(Long eventId, String reportPath) {
        Event event = getEventById(eventId);
        event.setReportPath(reportPath);
        // Change status to indicate report is submitted
        event.setStatus("REPORT_SUBMITTED");
        return eventRepository.save(event);
    }

    @Transactional
    public com.example.sgms.entity.Bill addBill(Long eventId, String description, java.math.BigDecimal amount,
            String receiptUrl) {
        Event event = getEventById(eventId);
        com.example.sgms.entity.Bill bill = new com.example.sgms.entity.Bill();
        bill.setEvent(event);
        bill.setDescription(description);
        bill.setAmount(amount);
        bill.setReceiptUrl(receiptUrl);
        bill.setStatus("PENDING_VERIFICATION");
        return billRepository.save(bill);
    }

    public List<com.example.sgms.entity.Bill> getBillsForEvent(Long eventId) {
        return billRepository.findByEventId(eventId);
    }

    @Transactional
    public com.example.sgms.entity.Bill updateBillStatus(Long billId, String status) {
        com.example.sgms.entity.Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new RuntimeException("Bill not found"));
        bill.setStatus(status);
        return billRepository.save(bill);
    }
}
