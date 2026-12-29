package com.foodbridge.foodbridge;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintRepo extends JpaRepository<Complaint, Long> {
    List<Complaint> findByEmail(String email);
}
