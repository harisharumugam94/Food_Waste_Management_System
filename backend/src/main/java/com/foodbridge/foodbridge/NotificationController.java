package com.foodbridge.foodbridge;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.web.bind.annotation.*;

@RestController
public class NotificationController {
    record Note(String id, String text) {}

    private final UserRepo users;
    private final FoodRepo foods;
    private final RequestRepo requests;
    private final ComplaintRepo complaints;

    NotificationController(UserRepo u, FoodRepo f, RequestRepo r, ComplaintRepo c) {
        users = u; foods = f; requests = r; complaints = c;
    }

    @GetMapping("/api/notifications")
    List<Note> list(Principal p) {
        var notes = new ArrayList<Note>();
        var found = users.findByEmail(p.getName());

        if (found.isEmpty()) { // admin
            for (var u : users.findByStatus("PENDING"))
                notes.add(new Note("user" + u.id, "New user needs approval: " + u.name));
            for (var c : complaints.findAll())
                if (c.reply == null) notes.add(new Note("complaint" + c.id, "Complaint from " + c.name));
            return notes;
        }

        var u = found.get();
        if (!u.status.equals("APPROVED")) return notes;
        var now = LocalDateTime.now();
        var soon = now.plusHours(2);
        var available = foods.findByExpiryAfterAndQuantityGreaterThanOrderByExpiry(now, 0);

        for (var r : requests.findAll()) {
            String food = r.food.name;
            String key = r.id + r.status + (r.volunteerId != null);

            if (u.role.equals("DONOR") && r.food.donorId.equals(u.id)) {
                if (r.status.equals("PENDING")) notes.add(new Note(key, r.ngoName + " requested " + food));
                if (r.status.equals("APPROVED") && r.volunteerId != null) notes.add(new Note(key, "A volunteer accepted " + food));
                if (r.status.equals("PICKED_UP")) notes.add(new Note(key, food + " was picked up"));
                if (r.status.equals("DELIVERED")) notes.add(new Note(key, food + " was delivered"));
            }
            if (u.role.equals("NGO") && r.ngoId.equals(u.id)) {
                if (r.status.equals("APPROVED")) notes.add(new Note(key, "Request approved: " + food));
                if (r.status.equals("REJECTED")) notes.add(new Note(key, "Request rejected: " + food));
                if (r.status.equals("PICKED_UP")) notes.add(new Note(key, food + " is on the way"));
            }
            if (u.role.equals("VOLUNTEER") && Boolean.TRUE.equals(u.available) && r.volunteerId == null
                    && r.status.equals("APPROVED") && "VOLUNTEER".equals(r.delivery))
                notes.add(new Note(key, "Pickup available: " + food + " from " + r.food.donorName));
        }

        for (var f : available) {
            if (u.role.equals("NGO")) notes.add(new Note("new" + f.id, "New food: " + f.name));
            boolean expiring = f.expiry.isBefore(soon);
            if (expiring && (u.role.equals("NGO") || (u.role.equals("DONOR") && f.donorId.equals(u.id))))
                notes.add(new Note("exp" + f.id, f.name + " expires within 2 hours"));
        }
        return notes;
    }
}
