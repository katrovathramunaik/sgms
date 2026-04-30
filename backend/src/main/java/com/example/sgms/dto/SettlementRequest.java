package com.example.sgms.dto;

import java.util.List;

public class SettlementRequest {
    private List<FundDto> funds;
    private List<ExpenseDto> expenses;
    private String documentsLink;
    private String reportLink;
    private Double advanceTaken;

    public List<FundDto> getFunds() {
        return funds;
    }

    public void setFunds(List<FundDto> funds) {
        this.funds = funds;
    }

    public List<ExpenseDto> getExpenses() {
        return expenses;
    }

    public void setExpenses(List<ExpenseDto> expenses) {
        this.expenses = expenses;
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

    public Double getAdvanceTaken() {
        return advanceTaken;
    }

    public void setAdvanceTaken(Double advanceTaken) {
        this.advanceTaken = advanceTaken;
    }

    public static class FundDto {
        private String source;
        private Double amount;

        public String getSource() {
            return source;
        }

        public void setSource(String source) {
            this.source = source;
        }

        public Double getAmount() {
            return amount;
        }

        public void setAmount(Double amount) {
            this.amount = amount;
        }
    }

    public static class ExpenseDto {
        private String category;
        private String itemName;
        private Double amount;
        private String vendorInfo;
        private String paymentStatus;
        private String proofType;
        private String receiptUrl;

        public String getItemName() {
            return itemName;
        }

        public void setItemName(String itemName) {
            this.itemName = itemName;
        }

        public Double getAmount() {
            return amount;
        }

        public void setAmount(Double amount) {
            this.amount = amount;
        }

        public String getVendorInfo() {
            return vendorInfo;
        }

        public void setVendorInfo(String vendorInfo) {
            this.vendorInfo = vendorInfo;
        }

        public String getCategory() {
            return category;
        }

        public void setCategory(String category) {
            this.category = category;
        }

        public String getPaymentStatus() {
            return paymentStatus;
        }

        public void setPaymentStatus(String paymentStatus) {
            this.paymentStatus = paymentStatus;
        }

        public String getProofType() {
            return proofType;
        }

        public void setProofType(String proofType) {
            this.proofType = proofType;
        }

        public String getReceiptUrl() {
            return receiptUrl;
        }

        public void setReceiptUrl(String receiptUrl) {
            this.receiptUrl = receiptUrl;
        }
    }
}
