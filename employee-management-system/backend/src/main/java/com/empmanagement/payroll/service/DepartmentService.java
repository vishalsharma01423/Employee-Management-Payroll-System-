package com.empmanagement.payroll.service;

import com.empmanagement.payroll.dto.department.DepartmentRequest;
import com.empmanagement.payroll.dto.department.DepartmentResponse;
import com.empmanagement.payroll.entity.Department;
import com.empmanagement.payroll.entity.Employee;
import com.empmanagement.payroll.exception.DuplicateResourceException;
import com.empmanagement.payroll.exception.ResourceNotFoundException;
import com.empmanagement.payroll.repository.DepartmentRepository;
import com.empmanagement.payroll.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional
    public DepartmentResponse create(DepartmentRequest request) {
        if (departmentRepository.existsByNameIgnoreCase(request.getName())) {
            throw new DuplicateResourceException("Department already exists: " + request.getName());
        }

        Employee head = resolveHead(request.getDepartmentHeadId());

        Department department = Department.builder()
                .name(request.getName())
                .description(request.getDescription())
                .departmentHead(head)
                .build();

        return toResponse(departmentRepository.save(department));
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAll() {
        return departmentRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public DepartmentResponse getById(Long id) {
        return toResponse(findDepartmentOrThrow(id));
    }

    @Transactional
    public DepartmentResponse update(Long id, DepartmentRequest request) {
        Department department = findDepartmentOrThrow(id);

        if (!department.getName().equalsIgnoreCase(request.getName())
                && departmentRepository.existsByNameIgnoreCase(request.getName())) {
            throw new DuplicateResourceException("Department already exists: " + request.getName());
        }

        department.setName(request.getName());
        department.setDescription(request.getDescription());
        department.setDepartmentHead(resolveHead(request.getDepartmentHeadId()));

        return toResponse(departmentRepository.save(department));
    }

    @Transactional
    public void delete(Long id) {
        Department department = findDepartmentOrThrow(id);
        departmentRepository.delete(department);
    }

    private Employee resolveHead(Long employeeId) {
        if (employeeId == null) {
            return null;
        }
        return employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));
    }

    private Department findDepartmentOrThrow(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
    }

    private DepartmentResponse toResponse(Department d) {
        return DepartmentResponse.builder()
                .id(d.getId())
                .name(d.getName())
                .description(d.getDescription())
                .departmentHeadId(d.getDepartmentHead() != null ? d.getDepartmentHead().getId() : null)
                .departmentHeadName(d.getDepartmentHead() != null
                        ? d.getDepartmentHead().getFirstName() + " " + d.getDepartmentHead().getLastName()
                        : null)
                // Counted via a direct query instead of d.getEmployees().size() -- the latter
                // touches a LAZY collection, which throws LazyInitializationException once the
                // Hibernate session has closed (we run with open-in-view: false).
                .employeeCount((int) employeeRepository.countByDepartmentId(d.getId()))
                .build();
    }
}
