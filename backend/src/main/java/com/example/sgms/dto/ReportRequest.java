package com.example.sgms.dto;

public class ReportRequest {
    private String summary;
    private String photosLink;
    private Integer actualParticipants;
    private java.math.BigDecimal actualExpenditure;

    // Getters and Setters
    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getPhotosLink() {
        return photosLink;
    }

    public void setPhotosLink(String photosLink) {
        this.photosLink = photosLink;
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
}
