package com.foodbridge.foodbridge.dto;

import com.foodbridge.foodbridge.entity.ListingStatus;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class FoodListingResponse {
    private Long id;
    private String foodName;
    private String description;
    private int quantity;
    private String unit;
    private String location;
    private LocalDateTime expiryTime;
    private ListingStatus status;
    private Long donorId;
    private String donorName;
}
