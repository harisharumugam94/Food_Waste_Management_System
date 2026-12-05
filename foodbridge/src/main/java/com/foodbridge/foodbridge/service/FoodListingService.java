package com.foodbridge.foodbridge.service;

import com.foodbridge.foodbridge.dto.FoodListingRequest;
import com.foodbridge.foodbridge.dto.FoodListingResponse;
import com.foodbridge.foodbridge.entity.FoodListing;
import com.foodbridge.foodbridge.entity.ListingStatus;
import com.foodbridge.foodbridge.entity.Role;
import com.foodbridge.foodbridge.entity.User;
import com.foodbridge.foodbridge.repository.FoodListingRepository;
import com.foodbridge.foodbridge.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FoodListingService {

    private final FoodListingRepository listingRepository;
    private final UserRepository userRepository;

    public FoodListingResponse create(FoodListingRequest request) {
        User donor = userRepository.findById(request.getDonorId())
                .orElseThrow(() -> new RuntimeException(
                        "Donor not found with id " + request.getDonorId()));

        // Business rule: only a DONOR can post food
        if (donor.getRole() != Role.DONOR) {
            throw new RuntimeException("Only users with DONOR role can post food");
        }

        FoodListing listing = FoodListing.builder()
                .foodName(request.getFoodName())
                .description(request.getDescription())
                .quantity(request.getQuantity())
                .unit(request.getUnit())
                .location(request.getLocation())
                .expiryTime(request.getExpiryTime())
                .status(ListingStatus.AVAILABLE)
                .donor(donor)
                .build();

        return toResponse(listingRepository.save(listing));
    }

    public List<FoodListingResponse> getAvailable() {
        return listingRepository.findByStatus(ListingStatus.AVAILABLE)
                .stream().map(this::toResponse).toList();
    }

    public List<FoodListingResponse> getByDonor(Long donorId) {
        return listingRepository.findByDonorId(donorId)
                .stream().map(this::toResponse).toList();
    }

    public FoodListingResponse getById(Long id) {
        FoodListing listing = listingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Listing not found with id " + id));
        return toResponse(listing);
    }

    public void delete(Long id) {
        if (!listingRepository.existsById(id)) {
            throw new RuntimeException("Listing not found with id " + id);
        }
        listingRepository.deleteById(id);
    }

    private FoodListingResponse toResponse(FoodListing f) {
        return new FoodListingResponse(
                f.getId(), f.getFoodName(), f.getDescription(), f.getQuantity(),
                f.getUnit(), f.getLocation(), f.getExpiryTime(), f.getStatus(),
                f.getDonor().getId(), f.getDonor().getName());
    }
}