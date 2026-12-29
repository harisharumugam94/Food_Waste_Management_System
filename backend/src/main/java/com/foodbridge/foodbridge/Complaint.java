package com.foodbridge.foodbridge;

import jakarta.persistence.*;

@Entity
public class Complaint {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public String email, name, role, reply;
    @Column(length = 1000) public String message;
}
