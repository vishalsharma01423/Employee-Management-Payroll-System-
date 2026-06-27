package com.empmanagement.payroll.repository;

import com.empmanagement.payroll.entity.Salary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

public interface SalaryRepository extends JpaRepository<Salary, Long> {

    List<Salary> findByEmployeeId(Long employeeId);

    Optional<Salary> findByEmployeeIdAndPayPeriod(Long employeeId, YearMonth payPeriod);

    List<Salary> findByPayPeriod(YearMonth payPeriod);

    boolean existsByEmployeeIdAndPayPeriod(Long employeeId, YearMonth payPeriod);
}
