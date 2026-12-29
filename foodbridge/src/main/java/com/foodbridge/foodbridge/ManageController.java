package com.foodbridge.foodbridge;

import java.security.Principal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class ManageController {
    private final UserRepo users;
    private final FoodRepo foods;
    private final RequestRepo requests;
    private final ComplaintRepo complaints;

    ManageController(UserRepo u, FoodRepo f, RequestRepo r, ComplaintRepo c) {
        users = u; foods = f; requests = r; complaints = c;
    }

    private void check(boolean ok, String msg) {
        if (!ok) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
    }

    // Paths starting with /api/admin are already limited to the admin

    @GetMapping("/admin/users")
    List<User> allUsers() {
        return users.findAll();
    }

    @Transactional
    @PostMapping("/admin/users/{id}/block")
    void block(@PathVariable Long id) {
        var u = users.findById(id).orElseThrow();
        if (u.status.equals("BLOCKED")) {
            u.status = "APPROVED";
            return;
        }
        check(u.status.equals("APPROVED"), "Only approved users can be blocked");
        u.status = "BLOCKED";
        foods.findAll().stream().filter(f -> f.donorId.equals(id)).forEach(this::takeDown);
    }

    @GetMapping("/admin/foods")
    List<Food> allFoods() {
        return foods.findAll().stream().filter(f -> !Boolean.TRUE.equals(f.cancelled)).toList();
    }

    @Transactional
    @PostMapping("/admin/foods/{id}/remove")
    void remove(@PathVariable Long id) {
        takeDown(foods.findById(id).orElseThrow());
    }

    private void takeDown(Food f) {
        f.cancelled = true;
        f.quantity = 0;
        requests.findAll().stream()
            .filter(r -> r.food.id.equals(f.id) && r.status.equals("PENDING"))
            .forEach(r -> r.status = "REJECTED");
    }

    @GetMapping("/admin/complaints")
    List<Complaint> allComplaints() {
        return complaints.findAll();
    }

    @PostMapping("/admin/complaints/{id}")
    void reply(@PathVariable Long id, @RequestBody Map<String, String> body) {
        var c = complaints.findById(id).orElseThrow();
        String reply = body.getOrDefault("reply", "").trim();
        check(!reply.isEmpty() && reply.length() <= 250, "Reply must be 1 to 250 characters");
        c.reply = reply;
        complaints.save(c);
    }

    @GetMapping("/complaints")
    List<Complaint> myComplaints(Principal p) {
        return complaints.findByEmail(p.getName());
    }

    @PostMapping("/complaints")
    void complain(Principal p, @RequestBody Map<String, String> body) {
        var u = users.findByEmail(p.getName()).orElse(null);
        check(u != null && u.status.equals("APPROVED"), "Not allowed");
        String message = body.getOrDefault("message", "").trim();
        check(!message.isEmpty() && message.length() <= 1000, "Write 1 to 1000 characters");
        var c = new Complaint();
        c.email = u.email; c.name = u.name; c.role = u.role; c.message = message;
        complaints.save(c);
    }
}
