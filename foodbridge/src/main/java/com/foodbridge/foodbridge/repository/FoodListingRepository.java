package com.foodbridge.foodbridge.repository;

import com.foodbridge.foodbridge.entity.FoodListing;
import com.foodbridge.foodbridge.entity.ListingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FoodListingRepository extends JpaRepository<FoodListing, Long> {
    List<FoodListing> findByStatus(ListingStatus status);
    List<FoodListing> findByDonorId(Long donorId);
}
