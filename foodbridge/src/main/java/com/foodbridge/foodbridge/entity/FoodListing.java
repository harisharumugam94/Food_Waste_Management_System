package com.foodbridge.foodbridge.entity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "food_listings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FoodListing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String foodName;

    private String description;

    @Column(nullable = false)
    private int quantity;

    private String unit;       // kg, plates, packets

    private String location;

    @Column(nullable = false)
    private LocalDateTime expiryTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ListingStatus status;

    private LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "donor_id", nullable = false)
    private User donor;

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}