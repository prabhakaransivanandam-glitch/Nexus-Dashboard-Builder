package com.dashboard.config;

import com.dashboard.model.User;
import com.dashboard.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.Optional;

/**
 * DataSeeder — runs on every startup.
 * Always ensures admin@nexus.com exists with correct BCrypt password.
 * This fixes the broken-hash problem from schema.sql.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private static final String ADMIN_EMAIL    = "admin@nexus.com";
    private static final String ADMIN_PASSWORD = "Admin@123";

    @Override
    public void run(String... args) {
        Optional<User> existing = userRepository.findByEmail(ADMIN_EMAIL);

        if (existing.isPresent()) {
            // ALWAYS re-encode and update password on startup to fix any bad hash
            User admin = existing.get();
            admin.setPassword(passwordEncoder.encode(ADMIN_PASSWORD));
            admin.setRole("ROLE_ADMIN");
            admin.setActive(true);
            userRepository.save(admin);
            System.out.println("==============================================");
            System.out.println("✅ Admin password RESET on startup.");
            System.out.println("   Email   : " + ADMIN_EMAIL);
            System.out.println("   Password: " + ADMIN_PASSWORD);
            System.out.println("==============================================");
        } else {
            // Create fresh admin
            User admin = new User();
            admin.setFirstName("Super");
            admin.setLastName("Admin");
            admin.setEmail(ADMIN_EMAIL);
            admin.setPassword(passwordEncoder.encode(ADMIN_PASSWORD));
            admin.setPhone("+1-800-000-0001");
            admin.setRole("ROLE_ADMIN");
            admin.setActive(true);
            userRepository.save(admin);
            System.out.println("==============================================");
            System.out.println("✅ Default admin CREATED.");
            System.out.println("   Email   : " + ADMIN_EMAIL);
            System.out.println("   Password: " + ADMIN_PASSWORD);
            System.out.println("==============================================");
        }
    }
}
