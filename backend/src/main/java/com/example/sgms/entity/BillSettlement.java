package com.example.sgms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "bill_settlements")
public class BillSettlement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submitted_by", nullable = false)
    private User submittedBy;

    @Column(name = "documents_link", length = 500)
    private String documentsLink;

    @Column(name = "report_link", length = 500)
    private String reportLink;

    @Column(name = "total_collection", precision = 10, scale = 2)
    private BigDecimal totalCollection = BigDecimal.ZERO;

    @Column(name = "total_expenditure", precision = 10, scale = 2)
    private BigDecimal totalExpenditure = BigDecimal.ZERO;

    @Column(name = "advance_taken", precision = 10, scale = 2)
    private BigDecimal advanceTaken = BigDecimal.ZERO;

    @Column(name = "reimbursement_date")
    private java.time.LocalDate reimbursementDate;

    @Column(name = "remarks", columnDefinition = "TEXT")
    private String remarks;

    @Column(precision = 10, scale = 2)
    private BigDecimal balance = BigDecimal.ZERO;

    @Column(nullable = false)
    private String status;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Event getEvent() {
        return event;
    }

    public void setEvent(Event event) {
        this.event = event;
    }

    public BigDecimal getTotalCollection() {
        return totalCollection;
    }

    public void setTotalCollection(BigDecimal totalCollection) {
        this.totalCollection = totalCollection;
    }

    public BigDecimal getTotalExpenditure() {
        return totalExpenditure;
    }

    public void setTotalExpenditure(BigDecimal totalExpenditure) {
        this.totalExpenditure = totalExpenditure;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public void setBalance(BigDecimal balance) {
        this.balance = balance;
    }

    public BigDecimal getAdvanceTaken() {
        return advanceTaken;
    }

    public void setAdvanceTaken(BigDecimal advanceTaken) {
        this.advanceTaken = advanceTaken;
    }

    public java.time.LocalDate getReimbursementDate() {
        return reimbursementDate;
    }

    public void setReimbursementDate(java.time.LocalDate reimbursementDate) {
        this.reimbursementDate = reimbursementDate;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public User getSubmittedBy() {
        return submittedBy;
    }

    public void setSubmittedBy(User submittedBy) {
        this.submittedBy = submittedBy;
    }

    public String getDocumentsLink() {
        return documentsLink;
    }

    public void setDocumentsLink(String documentsLink) {
        this.documentsLink = documentsLink;
    }

    public String getReportLink() {
        return reportLink;
    }

    public void setReportLink(String reportLink) {
        this.reportLink = reportLink;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
