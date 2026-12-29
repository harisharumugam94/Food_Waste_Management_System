package com.foodbridge.foodbridge;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class FoodController {
    private final FoodRepo foods;
    private final RequestRepo requests;
    private final UserRepo users;

    FoodController(FoodRepo f, RequestRepo r, UserRepo u) { foods = f; requests = r; users = u; }

    private void check(boolean ok, String msg) {
        if (!ok) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
    }

    private User me(Principal p, String... roles) {
        var u = users.findByEmail(p.getName()).orElse(null);
        check(u != null && u.status.equals("APPROVED") && List.of(roles).contains(u.role), "Not allowed");
        return u;
    }

    @GetMapping("/foods")
    List<Food> list(Principal p) {
        me(p, "DONOR", "NGO");
        return foods.findByExpiryAfterAndQuantityGreaterThanOrderByExpiry(LocalDateTime.now(), 0);
    }

    @PostMapping("/foods")
    Food add(Principal p, @RequestBody Food f) {
        var u = me(p, "DONOR");
        check(f.name != null && !f.name.isBlank() && f.quantity > 0, "Name and quantity are required");
        check(f.expiry != null && f.expiry.isAfter(LocalDateTime.now()), "Expiry must be in the future");
        f.id = null; f.version = null; f.cancelled = null; f.donorId = u.id; f.donorName = u.name;
        return foods.save(f);
    }

    @PostMapping("/foods/{id}/requests")
    void request(Principal p, @PathVariable Long id, @RequestBody FoodRequest in) {
        var u = me(p, "NGO");
        var f = foods.findById(id).orElseThrow();
        check(f.expiry.isAfter(LocalDateTime.now()), "Food has expired");
        check(in.quantity > 0 && in.quantity <= f.quantity, "Only " + f.quantity + " available");
        var r = new FoodRequest();
        r.dropLink = in.dropLink;
        r.food = f; r.ngoId = u.id; r.ngoName = u.name; r.ngoPhone = u.phone;
        r.quantity = in.quantity; r.people = in.people; r.delivery = in.delivery; r.dropAddress = in.dropAddress;
        requests.save(r);
    }

    @GetMapping("/requests")
    List<FoodRequest> mine(Principal p) {
        var u = me(p, "DONOR", "NGO");
        return requests.findAll().stream()
            .filter(r -> u.role.equals("DONOR") ? r.food.donorId.equals(u.id) : r.ngoId.equals(u.id))
            .toList();
    }

    @Transactional
    @PostMapping("/requests/{id}/{action}")
    void act(Principal p, @PathVariable Long id, @PathVariable String action) {
        var u = me(p, "DONOR", "NGO");
        var r = requests.findById(id).orElseThrow();
        boolean donor = r.food.donorId.equals(u.id), pending = r.status.equals("PENDING");
        switch (action) {
            case "approve" -> {
                check(donor && pending && r.food.expiry.isAfter(LocalDateTime.now()) && r.food.quantity >= r.quantity, "Cannot approve");
                r.food.quantity -= r.quantity;
                r.status = "APPROVED";
                r.approvedAt = LocalDateTime.now();
            }
            case "reject" -> { check(donor && pending, "Cannot reject"); r.status = "REJECTED"; }
            case "received" -> {
                boolean delivered = r.status.equals("PICKED_UP") && Boolean.TRUE.equals(r.dropped);
                boolean selfPickup = r.status.equals("APPROVED") && "SELF".equals(r.delivery);
                check(r.ngoId.equals(u.id) && (delivered || selfPickup), "Not ready to receive");
                r.status = "DELIVERED";
            }
            default -> check(false, "Unknown action");
        }
    }
}
