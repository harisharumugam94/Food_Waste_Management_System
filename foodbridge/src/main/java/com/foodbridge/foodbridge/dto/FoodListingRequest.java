package com.foodbridge.foodbridge.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class FoodListingRequest {

    @NotBlank(message = "Food name is required")
    private String foodName;

    private String description;

    @Min(value = 1, message = "Quantity must be at least 1")
    private int quantity;

    private String unit;

    private String location;

    @NotNull(message = "Expiry time is required")
    @Future(message = "Expiry time must be in the future")
    private LocalDateTime expiryTime;

    @NotNull(message = "Donor id is required")
    private Long donorId;
}
