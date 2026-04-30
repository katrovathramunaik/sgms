package com.example.sgms.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class EventRequest {
    private String title;
    private String description;
    private Long clubId;
    private LocalDate eventDate;
    private LocalDate eventEndDate;

    public LocalDate getEventEndDate() {
        return eventEndDate;
    }

    public void setEventEndDate(LocalDate eventEndDate) {
        this.eventEndDate = eventEndDate;
    }

    private String venue;
    private List<BudgetItemRequest> budgetItems;
    private Integer expectedParticipants;
    private String documentPath;
    private List<EventScheduleRequest> scheduleItems;
    private String fundingRequirements;
    private String resourcesRequired;
    // Two-stage proposal fields
    private String proposalType; // PRELIMINARY or FINAL
    private LocalDate finalProposalDeadline;
    private String objectives;
    private String sponsorInfo;
    private java.math.BigDecimal sponsorAmount;
    private java.math.BigDecimal instituteFunds;
    private java.math.BigDecimal advanceRequested;
    private java.math.BigDecimal otherFunds;
    private Long linkedPreliminaryId;
    private String category;

    public java.math.BigDecimal getOtherFunds() {
        return otherFunds;
    }

    public void setOtherFunds(java.math.BigDecimal otherFunds) {
        this.otherFunds = otherFunds;
    }

    public java.math.BigDecimal getAdvanceRequested() {
        return advanceRequested;
    }

    public void setAdvanceRequested(java.math.BigDecimal advanceRequested) {
        this.advanceRequested = advanceRequested;
    }

    // Getters and Setters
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

    public Long getClubId() {
        return clubId;
    }

    public void setClubId(Long clubId) {
        this.clubId = clubId;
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

    public List<BudgetItemRequest> getBudgetItems() {
        return budgetItems;
    }

    public void setBudgetItems(List<BudgetItemRequest> budgetItems) {
        this.budgetItems = budgetItems;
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

    public List<EventScheduleRequest> getScheduleItems() {
        return scheduleItems;
    }

    public void setScheduleItems(List<EventScheduleRequest> scheduleItems) {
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

    public String getProposalType() {
        return proposalType;
    }

    public void setProposalType(String proposalType) {
        this.proposalType = proposalType;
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

    public java.math.BigDecimal getSponsorAmount() {
        return sponsorAmount;
    }

    public void setSponsorAmount(java.math.BigDecimal sponsorAmount) {
        this.sponsorAmount = sponsorAmount;
    }

    public java.math.BigDecimal getInstituteFunds() {
        return instituteFunds;
    }

    public void setInstituteFunds(java.math.BigDecimal instituteFunds) {
        this.instituteFunds = instituteFunds;
    }

    public Long getLinkedPreliminaryId() {
        return linkedPreliminaryId;
    }

    public void setLinkedPreliminaryId(Long linkedPreliminaryId) {
        this.linkedPreliminaryId = linkedPreliminaryId;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }
}
