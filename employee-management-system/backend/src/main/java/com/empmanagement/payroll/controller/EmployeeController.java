package com.empmanagement.payroll.controller;

import com.empmanagement.payroll.dto.employee.EmployeeRequest;
import com.empmanagement.payroll.dto.employee.EmployeeResponse;
import com.empmanagement.payroll.entity.User;
import com.empmanagement.payroll.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<EmployeeResponse> create(@Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(employeeService.create(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<EmployeeResponse>> getAll(@RequestParam(required = false) String search,
                                                          @RequestParam(required = false) Long departmentId) {
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(employeeService.search(search));
        }
        if (departmentId != null) {
            return ResponseEntity.ok(employeeService.getByDepartment(departmentId));
        }
        return ResponseEntity.ok(employeeService.getAll());
    }

    /**
     * ADMIN/HR can view any employee. An EMPLOYEE can only view their own profile
     * (enforced by comparing the path id to the id linked on their account).
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'EMPLOYEE')")
    public ResponseEntity<EmployeeResponse> getById(@PathVariable Long id,
                                                     @AuthenticationPrincipal User currentUser) {
        assertSelfOrPrivileged(id, currentUser);
        return ResponseEntity.ok(employeeService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<EmployeeResponse> update(@PathVariable Long id,
                                                    @Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(employeeService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        employeeService.delete(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Throws AccessDeniedException unless the caller is ADMIN/HR or is the
     * EMPLOYEE requesting their own record.
     */
    private void assertSelfOrPrivileged(Long requestedEmployeeId, User currentUser) {
        boolean isPrivileged = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_HR"));
        if (isPrivileged) {
            return;
        }
        if (currentUser.getEmployee() == null || !currentUser.getEmployee().getId().equals(requestedEmployeeId)) {
            throw new AccessDeniedException("You can only access your own employee record");
        }
    }
}
