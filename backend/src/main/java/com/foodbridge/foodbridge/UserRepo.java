package com.foodbridge.foodbridge;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface UserRepo extends JpaRepository<User, Long> {
  Optional<User> findByEmail(String email);
  Optional<User> findByPhone(String phone);
  Optional<User> findByResetToken(String token);
  List<User> findByStatus(String status);
}
