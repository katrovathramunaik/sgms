package com.example.sgms.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reports")
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @Column(name = "report_pdf", length = 500)
    private String reportPdf;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(name = "actual_participants")
    private Integer actualParticipants;

    @Column(name = "actual_expenditure", precision = 10, scale = 2)
    private java.math.BigDecimal actualExpenditure;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submitted_by", nullable = false)
    private User submittedBy;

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

    public String getReportPdf() {
        return reportPdf;
    }

    public void setReportPdf(String reportPdf) {
        this.reportPdf = reportPdf;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public Integer getActualParticipants() {
        return actualParticipants;
    }

    public void setActualParticipants(Integer actualParticipants) {
        this.actualParticipants = actualParticipants;
    }

    public java.math.BigDecimal getActualExpenditure() {
        return actualExpenditure;
    }

    public void setActualExpenditure(java.math.BigDecimal actualExpenditure) {
        this.actualExpenditure = actualExpenditure;
    }

    public User getSubmittedBy() {
        return submittedBy;
    }

    public void setSubmittedBy(User submittedBy) {
        this.submittedBy = submittedBy;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
