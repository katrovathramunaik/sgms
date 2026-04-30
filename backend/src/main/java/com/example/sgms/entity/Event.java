package com.example.sgms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "events")
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "club_id", nullable = false)
    private Club club;

    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "board_id", nullable = false)
    private Board board;

    @Column(name = "event_date")
    private LocalDate eventDate;

    @Column(name = "event_end_date")
    private LocalDate eventEndDate;

    public LocalDate getEventEndDate() {
        return eventEndDate;
    }

    public void setEventEndDate(LocalDate eventEndDate) {
        this.eventEndDate = eventEndDate;
    }

    @Column(nullable = false)
    private String venue = "";

    @Column(name = "budget_required", nullable = false, precision = 10, scale = 2, columnDefinition = "DECIMAL(10,2) DEFAULT 0")
    private BigDecimal budgetRequired = BigDecimal.ZERO;

    @Column(name = "expected_participants", nullable = false, columnDefinition = "INT DEFAULT 0")
    private Integer expectedParticipants = 0;

    @Column(name = "document_path")
    private String documentPath;

    @Column(name = "report_path")
    private String reportPath;

    @Column(nullable = false)
    private String status;

    // Two-stage proposal fields
    @Column(name = "proposal_type", nullable = false)
    private String proposalType = "PRELIMINARY"; // PRELIMINARY or FINAL

    @Column(name = "final_proposal_deadline")
    private LocalDate finalProposalDeadline;

    @Column(name = "advance_requested", precision = 10, scale = 2, columnDefinition = "DECIMAL(10,2) DEFAULT 0")
    private BigDecimal advanceRequested = BigDecimal.ZERO;

    @Column(name = "category", nullable = false)
    private String category = "REGULAR"; // REGULAR or BIG_FEST

    public BigDecimal getAdvanceRequested() {
        return advanceRequested;
    }

    public void setAdvanceRequested(BigDecimal advanceRequested) {
        this.advanceRequested = advanceRequested;
    }

    @Column(name = "objectives", columnDefinition = "TEXT")
    private String objectives;

    @Column(name = "sponsor_info", columnDefinition = "TEXT")
    private String sponsorInfo;

    @Column(name = "institute_funds", precision = 10, scale = 2)
    private BigDecimal instituteFunds;

    @Column(name = "linked_preliminary_id")
    private Long linkedPreliminaryId;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getProposalType() {
        return proposalType;
    }

    public void setProposalType(String proposalType) {
        this.proposalType = proposalType;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public LocalDate getFinalProposalDeadline() {
        return finalProposalDeadline;
    }

    public void setFinalProposalDeadline(LocalDate finalProposalDeadline) {
        this.finalProposalDeadline = finalProposalDeadline;
    }

    public String getObjectives() {
        return objectives;
    }

    public void setObjectives(String objectives) {
        this.objectives = objectives;
    }

    public String getSponsorInfo() {
        return sponsorInfo;
    }

    public void setSponsorInfo(String sponsorInfo) {
        this.sponsorInfo = sponsorInfo;
    }

    @Column(name = "sponsor_amount", precision = 10, scale = 2)
    private BigDecimal sponsorAmount;

    public BigDecimal getSponsorAmount() {
        return sponsorAmount;
    }

    public void setSponsorAmount(BigDecimal sponsorAmount) {
        this.sponsorAmount = sponsorAmount;
    }

    public BigDecimal getInstituteFunds() {
        return instituteFunds;
    }

    public void setInstituteFunds(BigDecimal instituteFunds) {
        this.instituteFunds = instituteFunds;
    }

    @Column(name = "other_funds", precision = 10, scale = 2)
    private BigDecimal otherFunds;

    public BigDecimal getOtherFunds() {
        return otherFunds;
    }

    public void setOtherFunds(BigDecimal otherFunds) {
        this.otherFunds = otherFunds;
    }

    public Long getLinkedPreliminaryId() {
        return linkedPreliminaryId;
    }

    public void setLinkedPreliminaryId(Long linkedPreliminaryId) {
        this.linkedPreliminaryId = linkedPreliminaryId;
    }

    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "event", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @OrderBy("createdAt ASC")
    private java.util.List<EventWorkflowHistory> history;

    public java.util.List<EventWorkflowHistory> getHistory() {
        return history;
    }

    public void setHistory(java.util.List<EventWorkflowHistory> history) {
        this.history = history;
    }

    @OneToMany(mappedBy = "event", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private java.util.Set<EventSchedule> scheduleItems;

    @Column(name = "funding_requirements", columnDefinition = "TEXT")
    private String fundingRequirements;

    @Column(name = "resources_required", columnDefinition = "TEXT")
    private String resourcesRequired;

    @OneToMany(mappedBy = "event", fetch = FetchType.EAGER)
    private java.util.Set<EventBudget> budgetItems;

    @OneToMany(mappedBy = "event", fetch = FetchType.EAGER)
    private java.util.Set<ApprovedBudgetItem> approvedBudgetItems;

    public java.util.Set<EventBudget> getBudgetItems() {
        return budgetItems;
    }

    public void setBudgetItems(java.util.Set<EventBudget> budgetItems) {
        this.budgetItems = budgetItems;
    }

    public java.util.Set<ApprovedBudgetItem> getApprovedBudgetItems() {
        return approvedBudgetItems;
    }

    public void setApprovedBudgetItems(java.util.Set<ApprovedBudgetItem> approvedBudgetItems) {
        this.approvedBudgetItems = approvedBudgetItems;
    }

    public java.util.Set<EventSchedule> getScheduleItems() {
        return scheduleItems;
    }

    public void setScheduleItems(java.util.Set<EventSchedule> scheduleItems) {
        this.scheduleItems = scheduleItems;
    }

    public String getFundingRequirements() {
        return fundingRequirements;
    }

    public void setFundingRequirements(String fundingRequirements) {
        this.fundingRequirements = fundingRequirements;
    }

    public String getResourcesRequired() {
        return resourcesRequired;
    }

    public void setResourcesRequired(String resourcesRequired) {
        this.resourcesRequired = resourcesRequired;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Club getClub() {
        return club;
    }

    public void setClub(Club club) {
        this.club = club;
    }

    public Board getBoard() {
        return board;
    }

    public void setBoard(Board board) {
        this.board = board;
    }

    public LocalDate getEventDate() {
        return eventDate;
    }

    public void setEventDate(LocalDate eventDate) {
        this.eventDate = eventDate;
    }

    public String getVenue() {
        return venue;
    }

    public void setVenue(String venue) {
        this.venue = venue;
    }

    public BigDecimal getBudgetRequired() {
        return budgetRequired;
    }

    public void setBudgetRequired(BigDecimal budgetRequired) {
        this.budgetRequired = budgetRequired;
    }

    public Integer getExpectedParticipants() {
        return expectedParticipants;
    }

    public void setExpectedParticipants(Integer expectedParticipants) {
        this.expectedParticipants = expectedParticipants;
    }

    public String getDocumentPath() {
        return documentPath;
    }

    public void setDocumentPath(String documentPath) {
        this.documentPath = documentPath;
    }

    public String getReportPath() {
        return reportPath;
    }

    public void setReportPath(String reportPath) {
        this.reportPath = reportPath;
    }

    public User getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(User createdBy) {
        this.createdBy = createdBy;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
