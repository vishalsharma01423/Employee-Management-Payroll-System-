package com.empmanagement.payroll.entity;

import com.empmanagement.payroll.enums.PayrollStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;

/**
 * Represents a single payroll record for one employee for one pay period (month).
 * grossSalary = basicSalary + allowances
 * netSalary   = grossSalary - deductions
 */
@Entity
@Table(name = "salaries", uniqueConstraints = {
        // One payroll record per employee per pay period
        @UniqueConstraint(columnNames = {"employee_id", "pay_period"})
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Salary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    /**
     * The pay period this record covers, e.g. 2026-06 for June 2026.
     */
    @NotNull
    @Column(name = "pay_period", nullable = false)
    private YearMonth payPeriod;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = true)
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal basicSalary;

    @DecimalMin(value = "0.0", inclusive = true)
    @Builder.Default
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal allowances = BigDecimal.ZERO;

    @DecimalMin(value = "0.0", inclusive = true)
    @Builder.Default
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal deductions = BigDecimal.ZERO;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal grossSalary;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal netSalary;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    @Column(nullable = false, length = 20)
    private PayrollStatus status = PayrollStatus.PENDING;

    private LocalDate paymentDate;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        recalculate();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
        recalculate();
    }

    /**
     * Recomputes gross and net salary from basic + allowances - deductions.
     * Called automatically before persisting/updating so the stored totals
     * are always consistent with their components.
     */
    public void recalculate() {
        BigDecimal basic = basicSalary == null ? BigDecimal.ZERO : basicSalary;
        BigDecimal allow = allowances == null ? BigDecimal.ZERO : allowances;
        BigDecimal deduct = deductions == null ? BigDecimal.ZERO : deductions;
        this.grossSalary = basic.add(allow);
        this.netSalary = this.grossSalary.subtract(deduct);
    }
}
