package com.foodbridge.foodbridge;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface FoodRepo extends JpaRepository<Food, Long> {
  List<Food> findByExpiryAfterAndQuantityGreaterThanOrderByExpiry(LocalDateTime now, int min);
}
