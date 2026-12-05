package com.foodbridge.foodbridge.controller;

import com.foodbridge.foodbridge.dto.FoodListingRequest;
import com.foodbridge.foodbridge.dto.FoodListingResponse;
import com.foodbridge.foodbridge.service.FoodListingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/listings")
@RequiredArgsConstructor
public class FoodListingController {

    private final FoodListingService listingService;

    @PostMapping
    public ResponseEntity<FoodListingResponse> create(@Valid @RequestBody FoodListingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(listingService.create(request));
    }

    @GetMapping
    public List<FoodListingResponse> getAvailable() {
        return listingService.getAvailable();
    }

    @GetMapping("/{id}")
    public FoodListingResponse getById(@PathVariable Long id) {
        return listingService.getById(id);
    }

    @GetMapping("/donor/{donorId}")
    public List<FoodListingResponse> getByDonor(@PathVariable Long donorId) {
        return listingService.getByDonor(donorId);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        listingService.delete(id);
        return ResponseEntity.noContent().build();
    }
}