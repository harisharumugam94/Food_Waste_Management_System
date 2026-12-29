package com.foodbridge.foodbridge;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class FoodRequest {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Version public Long version;
    @ManyToOne public Food food;
    public Long ngoId, volunteerId;
    public String ngoName, ngoPhone, delivery, dropAddress, dropLink, rejectReason, status = "PENDING";
    public int quantity, people;
    public Boolean dropped; // true after the delivery code is checked
    public LocalDateTime approvedAt;
    @JsonIgnore public String pickupCode, dropCode;
}
