package com.empmanagement.payroll.service;

import com.empmanagement.payroll.dto.salary.SalaryRequest;
import com.empmanagement.payroll.dto.salary.SalaryResponse;
import com.empmanagement.payroll.entity.Employee;
import com.empmanagement.payroll.entity.Salary;
import com.empmanagement.payroll.enums.PayrollStatus;
import com.empmanagement.payroll.exception.DuplicateResourceException;
import com.empmanagement.payroll.exception.ResourceNotFoundException;
import com.empmanagement.payroll.repository.EmployeeRepository;
import com.empmanagement.payroll.repository.SalaryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SalaryService {

    private final SalaryRepository salaryRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional
    public SalaryResponse create(SalaryRequest request) {
        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee not found with id: " + request.getEmployeeId()));

        if (salaryRepository.existsByEmployeeIdAndPayPeriod(request.getEmployeeId(), request.getPayPeriod())) {
            throw new DuplicateResourceException(
                    "Salary record already exists for employee " + request.getEmployeeId()
                            + " for period " + request.getPayPeriod());
        }

        Salary salary = Salary.builder()
                .employee(employee)
                .payPeriod(request.getPayPeriod())
                .basicSalary(request.getBasicSalary())
                .allowances(request.getAllowances() != null ? request.getAllowances() : BigDecimal.ZERO)
                .deductions(request.getDeductions() != null ? request.getDeductions() : BigDecimal.ZERO)
                .status(PayrollStatus.PENDING)
                .build();
        salary.recalculate();

        return toResponse(salaryRepository.save(salary));
    }

    @Transactional(readOnly = true)
    public List<SalaryResponse> getAll() {
        return salaryRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public SalaryResponse getById(Long id) {
        return toResponse(findSalaryOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<SalaryResponse> getByEmployee(Long employeeId) {
        return salaryRepository.findByEmployeeId(employeeId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<SalaryResponse> getByPayPeriod(YearMonth payPeriod) {
        return salaryRepository.findByPayPeriod(payPeriod).stream().map(this::toResponse).toList();
    }

    @Transactional
    public SalaryResponse update(Long id, SalaryRequest request) {
        Salary salary = findSalaryOrThrow(id);

        salary.setBasicSalary(request.getBasicSalary());
        salary.setAllowances(request.getAllowances() != null ? request.getAllowances() : BigDecimal.ZERO);
        salary.setDeductions(request.getDeductions() != null ? request.getDeductions() : BigDecimal.ZERO);
        salary.recalculate();

        return toResponse(salaryRepository.save(salary));
    }

    @Transactional
    public SalaryResponse markAsPaid(Long id) {
        Salary salary = findSalaryOrThrow(id);
        salary.setStatus(PayrollStatus.PAID);
        salary.setPaymentDate(LocalDate.now());
        return toResponse(salaryRepository.save(salary));
    }

    @Transactional
    public void delete(Long id) {
        Salary salary = findSalaryOrThrow(id);
        salaryRepository.delete(salary);
    }

    /**
     * Used by controllers to verify an EMPLOYEE-role caller is only accessing
     * their own salary record (employeeId must match their linked employee profile).
     */
    @Transactional(readOnly = true)
    public boolean belongsToEmployee(Long salaryId, Long employeeId) {
        return salaryRepository.findById(salaryId)
                .map(s -> s.getEmployee().getId().equals(employeeId))
                .orElse(false);
    }

    private Salary findSalaryOrThrow(Long id) {
        return salaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Salary record not found with id: " + id));
    }

    private SalaryResponse toResponse(Salary s) {
        return SalaryResponse.builder()
                .id(s.getId())
                .employeeId(s.getEmployee().getId())
                .employeeName(s.getEmployee().getFirstName() + " " + s.getEmployee().getLastName())
                .payPeriod(s.getPayPeriod())
                .basicSalary(s.getBasicSalary())
                .allowances(s.getAllowances())
                .deductions(s.getDeductions())
                .grossSalary(s.getGrossSalary())
                .netSalary(s.getNetSalary())
                .status(s.getStatus())
                .paymentDate(s.getPaymentDate())
                .build();
    }
}
