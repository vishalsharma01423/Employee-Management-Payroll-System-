package com.empmanagement.payroll.service;

import com.empmanagement.payroll.dto.employee.EmployeeRequest;
import com.empmanagement.payroll.dto.employee.EmployeeResponse;
import com.empmanagement.payroll.entity.Department;
import com.empmanagement.payroll.entity.Employee;
import com.empmanagement.payroll.enums.EmploymentStatus;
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
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;

    @Transactional
    public EmployeeResponse create(EmployeeRequest request) {
        if (employeeRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Employee already exists with email: " + request.getEmail());
        }

        Department department = resolveDepartment(request.getDepartmentId());

        Employee employee = Employee.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .designation(request.getDesignation())
                .department(department)
                .dateOfJoining(request.getDateOfJoining())
                .status(request.getStatus() != null ? request.getStatus() : EmploymentStatus.ACTIVE)
                .address(request.getAddress())
                .build();

        return toResponse(employeeRepository.save(employee));
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> getAll() {
        return employeeRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getById(Long id) {
        return toResponse(findEmployeeOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> search(String keyword) {
        return employeeRepository.search(keyword).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> getByDepartment(Long departmentId) {
        return employeeRepository.findByDepartmentId(departmentId).stream().map(this::toResponse).toList();
    }

    @Transactional
    public EmployeeResponse update(Long id, EmployeeRequest request) {
        Employee employee = findEmployeeOrThrow(id);

        if (!employee.getEmail().equalsIgnoreCase(request.getEmail())
                && employeeRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Employee already exists with email: " + request.getEmail());
        }

        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setEmail(request.getEmail());
        employee.setPhoneNumber(request.getPhoneNumber());
        employee.setDesignation(request.getDesignation());
        employee.setDepartment(resolveDepartment(request.getDepartmentId()));
        employee.setDateOfJoining(request.getDateOfJoining());
        if (request.getStatus() != null) {
            employee.setStatus(request.getStatus());
        }
        employee.setAddress(request.getAddress());

        return toResponse(employeeRepository.save(employee));
    }

    @Transactional
    public void delete(Long id) {
        Employee employee = findEmployeeOrThrow(id);
        employeeRepository.delete(employee);
    }

    private Department resolveDepartment(Long departmentId) {
        if (departmentId == null) {
            return null;
        }
        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + departmentId));
    }

    private Employee findEmployeeOrThrow(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
    }

    private EmployeeResponse toResponse(Employee e) {
        return EmployeeResponse.builder()
                .id(e.getId())
                .firstName(e.getFirstName())
                .lastName(e.getLastName())
                .email(e.getEmail())
                .phoneNumber(e.getPhoneNumber())
                .designation(e.getDesignation())
                .departmentId(e.getDepartment() != null ? e.getDepartment().getId() : null)
                .departmentName(e.getDepartment() != null ? e.getDepartment().getName() : null)
                .dateOfJoining(e.getDateOfJoining())
                .status(e.getStatus())
                .address(e.getAddress())
                .build();
    }
}
