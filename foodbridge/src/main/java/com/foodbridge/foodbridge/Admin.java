package com.foodbridge.foodbridge;
import jakarta.persistence.*;
@Entity @Table(name = "admins")
public class Admin {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @Column(unique = true) public String email;
  public String password;
}
