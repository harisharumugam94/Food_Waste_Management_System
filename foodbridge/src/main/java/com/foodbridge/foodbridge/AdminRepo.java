package com.foodbridge.foodbridge;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AdminRepo extends JpaRepository<Admin, Long> { Optional<Admin> findByEmail(String email); }
