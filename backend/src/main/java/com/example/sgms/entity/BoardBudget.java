package com.example.sgms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "board_budget")
public class BoardBudget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "board_id", nullable = false)
    private Board board;

    @Column(name = "total_budget", precision = 12, scale = 2)
    private BigDecimal totalBudget = BigDecimal.ZERO;

    @Column(name = "used_budget", precision = 12, scale = 2)
    private BigDecimal usedBudget = BigDecimal.ZERO;

    @Column(name = "remaining_budget", precision = 12, scale = 2)
    private BigDecimal remainingBudget = BigDecimal.ZERO;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Board getBoard() {
        return board;
    }

    public void setBoard(Board board) {
        this.board = board;
    }

    public BigDecimal getTotalBudget() {
        return totalBudget;
    }

    public void setTotalBudget(BigDecimal totalBudget) {
        this.totalBudget = totalBudget;
    }

    public BigDecimal getUsedBudget() {
        return usedBudget;
    }

    public void setUsedBudget(BigDecimal usedBudget) {
        this.usedBudget = usedBudget;
    }

    public BigDecimal getRemainingBudget() {
        return remainingBudget;
    }

    public void setRemainingBudget(BigDecimal remainingBudget) {
        this.remainingBudget = remainingBudget;
    }
}
