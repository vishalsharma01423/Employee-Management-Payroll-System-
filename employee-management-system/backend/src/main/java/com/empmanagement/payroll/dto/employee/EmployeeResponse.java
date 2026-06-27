package com.empmanagement.payroll.dto.employee;

import com.empmanagement.payroll.enums.EmploymentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String designation;
    private Long departmentId;
    private String departmentName;
    private LocalDate dateOfJoining;
    private EmploymentStatus status;
    private String address;
}
