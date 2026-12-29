package com.foodbridge.foodbridge;
import org.springframework.data.jpa.repository.JpaRepository;
public interface RequestRepo extends JpaRepository<FoodRequest, Long> {}
