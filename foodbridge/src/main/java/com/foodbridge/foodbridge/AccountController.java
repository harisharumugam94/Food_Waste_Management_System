package com.foodbridge.foodbridge;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class AccountController {
    private final UserRepo users;
    private final FoodRepo foods;
    private final RequestRepo requests;
    private final PasswordEncoder encoder;

    AccountController(UserRepo u, FoodRepo f, RequestRepo r, PasswordEncoder e) {
        users = u; foods = f; requests = r; encoder = e;
    }

    private ResponseStatusException bad(String msg) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
    }

    private User me(Principal p) {
        return users.findByEmail(p.getName()).orElseThrow(() -> bad("No profile for this account"));
    }

    @GetMapping("/overview")
    Map<String, Object> overview(Principal p) {
        var all = requests.findAll();
        var cards = new LinkedHashMap<String, Object>();
        var found = users.findByEmail(p.getName());

        if (found.isEmpty()) { // admin lives in a separate table
            cards.put("Users", users.count());
            cards.put("Pending approvals", users.findByStatus("PENDING").size());
            cards.put("Donations", foods.count());
            cards.put("Requests", all.size());
            cards.put("Deliveries", all.stream().filter(r -> r.status.equals("DELIVERED")).count());
            return cards;
        }

        var u = found.get();
        switch (u.role) {
            case "DONOR" -> {
                var mine = all.stream().filter(r -> r.food.donorId.equals(u.id)).toList();
                var done = mine.stream().filter(r -> r.status.equals("DELIVERED")).toList();
                cards.put("Total donations", foods.findAll().stream().filter(f -> f.donorId.equals(u.id)).count());
                cards.put("Completed", done.size());
                cards.put("Pending requests", mine.stream().filter(r -> r.status.equals("PENDING")).count());
                cards.put("Donated quantity", done.stream().mapToInt(r -> r.quantity).sum());
            }
            case "NGO" -> {
                var mine = all.stream().filter(r -> r.ngoId.equals(u.id)).toList();
                cards.put("Available food", foods.findByExpiryAfterAndQuantityGreaterThanOrderByExpiry(LocalDateTime.now(), 0).size());
                cards.put("Active requests", mine.stream().filter(r -> List.of("PENDING", "APPROVED", "PICKED_UP").contains(r.status)).count());
                cards.put("Received", mine.stream().filter(r -> r.status.equals("DELIVERED")).count());
            }
            default -> {
                var mine = all.stream().filter(r -> u.id.equals(r.volunteerId)).toList();
                cards.put("Assigned", mine.size());
                cards.put("Pending pickups", mine.stream().filter(r -> r.status.equals("APPROVED")).count());
                cards.put("Completed", mine.stream().filter(r -> r.status.equals("DELIVERED")).count());
            }
        }
        return cards;
    }

    @GetMapping("/me")
    User profile(Principal p) {
        return me(p);
    }

    @PostMapping("/me")
    User update(Principal p, @RequestBody Map<String, String> body) {
        var u = me(p);
        String name = body.getOrDefault("name", "").trim();
        String address = body.getOrDefault("address", "").trim();
        if (name.isEmpty() || address.isEmpty()) throw bad("Name and address are required");
        u.name = name;
        u.address = address;
        u.organisation = body.get("organisation");
        return users.save(u);
    }

    @PostMapping("/me/password")
    Map<String, String> password(Principal p, @RequestBody Map<String, String> body) {
        var u = me(p);
        String next = body.getOrDefault("newPassword", "");
        if (!encoder.matches(body.getOrDefault("oldPassword", ""), u.password)) throw bad("Old password is wrong");
        if (next.length() < 6) throw bad("Password needs 6+ characters");
        u.password = encoder.encode(next);
        users.save(u);
        return Map.of("message", "Password changed");
    }
}
