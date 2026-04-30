package com.example.sgms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "fund_details")
public class FundDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bill_id", nullable = false)
    private BillSettlement billSettlement;

    @Column(nullable = false)
    private String source;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public BillSettlement getBillSettlement() {
        return billSettlement;
    }

    public void setBillSettlement(BillSettlement billSettlement) {
        this.billSettlement = billSettlement;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
}
