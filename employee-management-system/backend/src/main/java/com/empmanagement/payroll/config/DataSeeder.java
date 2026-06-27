package com.empmanagement.payroll.config;

import com.empmanagement.payroll.entity.User;
import com.empmanagement.payroll.enums.Role;
import com.empmanagement.payroll.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds a default ADMIN account on application startup so there is always
 * a way to log in and start creating departments/employees/users.
 *
 * Default credentials (CHANGE IMMEDIATELY in any non-local environment):
 *   username: admin
 *   password: Admin@123
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.existsByUsername("admin")) {
            return;
        }

        User admin = User.builder()
                .username("admin")
                .email("admin@payroll.local")
                .password(passwordEncoder.encode("Admin@123"))
                .role(Role.ADMIN)
                .enabled(true)
                .build();

        userRepository.save(admin);
        log.info("Seeded default admin account -> username: admin, password: Admin@123 (please change this)");
    }
}
