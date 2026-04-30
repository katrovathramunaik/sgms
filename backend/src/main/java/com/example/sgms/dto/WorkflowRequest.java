package com.example.sgms.dto;

public class WorkflowRequest {
    private String action; // APPROVE, REJECT, REQUEST_MODIFICATION
    private String commentText;
    private String targetStatus;
    private java.util.List<BudgetItemRequest> approvedBudgetItems;

    // Getters and Setters
    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getCommentText() {
        return commentText;
    }

    public void setCommentText(String commentText) {
        this.commentText = commentText;
    }

    public String getTargetStatus() {
        return targetStatus;
    }

    public void setTargetStatus(String targetStatus) {
        this.targetStatus = targetStatus;
    }

    public java.util.List<BudgetItemRequest> getApprovedBudgetItems() {
        return approvedBudgetItems;
    }

    public void setApprovedBudgetItems(java.util.List<BudgetItemRequest> approvedBudgetItems) {
        this.approvedBudgetItems = approvedBudgetItems;
    }
}
