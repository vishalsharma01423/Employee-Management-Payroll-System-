package com.empmanagement.payroll.enums;

/**
 * Roles used for role-based access control (RBAC) across the application.
 * ADMIN   - full access: manage employees, departments, salaries, and users
 * HR      - manage employees, departments, and salaries (no user/role management)
 * EMPLOYEE- read-only access limited to their own profile and payslips
 */
public enum Role {
    ADMIN,
    HR,
    EMPLOYEE
}
