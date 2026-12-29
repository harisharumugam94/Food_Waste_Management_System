package com.foodbridge.foodbridge;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity @Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public String name, address, role, organisation, regNumber, rejectReason;
    @Column(unique = true) public String email;
    @Column(unique = true) public String phone;
    public String status = "PENDING";
    @JsonIgnore public String password, resetToken;
    @JsonIgnore public LocalDateTime resetExpiry;
    public LocalDateTime createdAt = LocalDateTime.now();
    public Boolean available; // volunteer ON/OFF
}
