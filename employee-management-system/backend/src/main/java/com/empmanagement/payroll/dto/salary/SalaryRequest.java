package com.empmanagement.payroll.dto.salary;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.YearMonth;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SalaryRequest {

    @NotNull
    private Long employeeId;

    @NotNull
    private YearMonth payPeriod;

    @NotNull
    @DecimalMin(value = "0.0")
    private BigDecimal basicSalary;

    @DecimalMin(value = "0.0")
    private BigDecimal allowances;

    @DecimalMin(value = "0.0")
    private BigDecimal deductions;
}
