package com.foodbridge.foodbridge;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/donor/foods")
public class DonorController {
    private final UserRepo users;
    private final FoodRepo foods;
    private final RequestRepo requests;

    DonorController(UserRepo u, FoodRepo f, RequestRepo r) {
        users = u; foods = f; requests = r;
    }

    private void check(boolean ok, String msg) {
        if (!ok) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
    }

    private User donor(Principal p) {
        var u = users.findByEmail(p.getName()).orElse(null);
        check(u != null && u.role.equals("DONOR") && u.status.equals("APPROVED"), "Not allowed");
        return u;
    }

    // A donor can only change their own food
    private Food own(Principal p, Long id) {
        var u = donor(p);
        var f = foods.findById(id).orElse(null);
        check(f != null && f.donorId.equals(u.id), "Food not found");
        check(!Boolean.TRUE.equals(f.cancelled), "This donation is cancelled");
        return f;
    }

    @GetMapping
    List<Food> mine(Principal p) {
        var u = donor(p);
        return foods.findAll().stream().filter(f -> f.donorId.equals(u.id)).toList();
    }

    @PostMapping("/{id}")
    void quantity(Principal p, @PathVariable Long id, @RequestBody Map<String, Integer> body) {
        var f = own(p, id);
        Integer q = body.get("quantity");
        check(q != null && q > 0, "Quantity must be more than 0");
        check(f.expiry.isAfter(LocalDateTime.now()), "Food has expired");
        f.quantity = q;
        foods.save(f);
    }

    @Transactional
    @PostMapping("/{id}/cancel")
    void cancel(Principal p, @PathVariable Long id, @RequestBody Map<String, String> body) {
        var f = own(p, id);
        f.cancelled = true;
        f.quantity = 0;
        requests.findAll().stream()
            .filter(r -> r.food.id.equals(id) && r.status.equals("PENDING"))
            .forEach(r -> r.status = "REJECTED");
        foods.save(f);
    }

    @PostMapping("/{id}/photo")
    void photo(Principal p, @PathVariable Long id, @RequestBody Map<String, String> body) {
        var f = own(p, id);
        String photo = body.getOrDefault("photo", "");
        check(photo.isEmpty() || (photo.startsWith("data:image/") && photo.length() < 500_000), "Choose a smaller image");
        f.photo = photo.isEmpty() ? null : photo;
        foods.save(f);
    }
}
