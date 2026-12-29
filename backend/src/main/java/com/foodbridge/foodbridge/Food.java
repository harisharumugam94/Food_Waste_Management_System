package com.foodbridge.foodbridge;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Food {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Version public Long version;
    public Long donorId;
    public String donorName, name, category, type, unit, pickupAddress, mapLink, phone;
    public int quantity;
    public LocalDateTime expiry;

    // New in step 3
    public String storage, allergens;
    public Boolean cancelled;
    @Column(columnDefinition = "LONGTEXT") public String photo;
}
