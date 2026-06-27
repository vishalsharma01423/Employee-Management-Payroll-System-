package com.empmanagement.payroll.controller;

import com.empmanagement.payroll.dto.salary.SalaryRequest;
import com.empmanagement.payroll.dto.salary.SalaryResponse;
import com.empmanagement.payroll.entity.User;
import com.empmanagement.payroll.service.SalaryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/salaries")
@RequiredArgsConstructor
public class SalaryController {

    private final SalaryService salaryService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<SalaryResponse> create(@Valid @RequestBody SalaryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(salaryService.create(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<SalaryResponse>> getAll(@RequestParam(required = false) YearMonth payPeriod) {
        if (payPeriod != null) {
            return ResponseEntity.ok(salaryService.getByPayPeriod(payPeriod));
        }
        return ResponseEntity.ok(salaryService.getAll());
    }

    /**
     * ADMIN/HR can view any employee's salary history.
     * EMPLOYEE can only view their own (employeeId must match their linked profile).
     */
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'EMPLOYEE')")
    public ResponseEntity<List<SalaryResponse>> getByEmployee(@PathVariable Long employeeId,
                                                               @AuthenticationPrincipal User currentUser) {
        assertSelfOrPrivileged(employeeId, currentUser);
        return ResponseEntity.ok(salaryService.getByEmployee(employeeId));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'EMPLOYEE')")
    public ResponseEntity<SalaryResponse> getById(@PathVariable Long id,
                                                   @AuthenticationPrincipal User currentUser) {
        boolean isPrivileged = isPrivileged(currentUser);
        if (!isPrivileged) {
            Long employeeId = currentUser.getEmployee() != null ? currentUser.getEmployee().getId() : null;
            if (employeeId == null || !salaryService.belongsToEmployee(id, employeeId)) {
                throw new AccessDeniedException("You can only access your own salary records");
            }
        }
        return ResponseEntity.ok(salaryService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<SalaryResponse> update(@PathVariable Long id, @Valid @RequestBody SalaryRequest request) {
        return ResponseEntity.ok(salaryService.update(id, request));
    }

    @PatchMapping("/{id}/mark-paid")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<SalaryResponse> markAsPaid(@PathVariable Long id) {
        return ResponseEntity.ok(salaryService.markAsPaid(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        salaryService.delete(id);
        return ResponseEntity.noContent().build();
    }

    private void assertSelfOrPrivileged(Long requestedEmployeeId, User currentUser) {
        if (isPrivileged(currentUser)) {
            return;
        }
        if (currentUser.getEmployee() == null || !currentUser.getEmployee().getId().equals(requestedEmployeeId)) {
            throw new AccessDeniedException("You can only access your own salary records");
        }
    }

    private boolean isPrivileged(User currentUser) {
        return currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_HR"));
    }
}
