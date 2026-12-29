package com.foodbridge.foodbridge;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class VolunteerController {
    private static final Pattern POINT = Pattern.compile("(?:q=|@)(-?\\d+\\.\\d+),(-?\\d+\\.\\d+)");
    private final UserRepo users;
    private final RequestRepo requests;

    VolunteerController(UserRepo u, RequestRepo r) { users = u; requests = r; }

    private void check(boolean ok, String msg) {
        if (!ok) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
    }

    private User me(Principal p) {
        var u = users.findByEmail(p.getName()).orElse(null);
        check(u != null && u.status.equals("APPROVED"), "Not allowed");
        return u;
    }

    private User volunteer(Principal p) {
        var u = me(p);
        check(u.role.equals("VOLUNTEER"), "Not allowed");
        return u;
    }

    private String code() { return String.valueOf(ThreadLocalRandom.current().nextInt(1000, 10000)); }

    // Straight-line distance in km. Null when the location is not known.
    private Double km(Double lat, Double lng, String link) {
        if (lat == null || lng == null || link == null) return null;
        var m = POINT.matcher(link);
        if (!m.find()) return null;
        double lat2 = Double.parseDouble(m.group(1)), lng2 = Double.parseDouble(m.group(2));
        double a = Math.pow(Math.sin(Math.toRadians(lat2 - lat) / 2), 2)
            + Math.cos(Math.toRadians(lat)) * Math.cos(Math.toRadians(lat2)) * Math.pow(Math.sin(Math.toRadians(lng2 - lng) / 2), 2);
        return Math.round(12742 * Math.asin(Math.sqrt(a)) * 10) / 10.0;
    }

    // 5 km at first, 10 km if nobody accepts in 10 minutes. Unknown distance is shown to everyone.
    private boolean near(FoodRequest r, Double km) {
        boolean waited = r.approvedAt == null || r.approvedAt.isBefore(LocalDateTime.now().minusMinutes(10));
        return km == null || km <= 5 || (waited && km <= 10);
    }

    @GetMapping("/volunteer")
    Map<String, Object> tasks(Principal p, @RequestParam(value = "lat", required = false) Double lat,
                              @RequestParam(value = "lng", required = false) Double lng) {
        var u = volunteer(p);
        boolean on = Boolean.TRUE.equals(u.available);
        var list = new ArrayList<Map<String, Object>>();
        var sorted = requests.findAll().stream()
            .sorted(Comparator.comparing((FoodRequest r) -> r.status.equals("DELIVERED") || r.status.equals("REJECTED"))
                .thenComparing(r -> Objects.requireNonNullElse(km(lat, lng, r.food.mapLink), 9999.0))
                .thenComparing(r -> r.food.expiry))
            .toList();
        for (var r : sorted) {
            boolean mine = u.id.equals(r.volunteerId);
            Double distance = km(lat, lng, r.food.mapLink);
            boolean open = on && r.volunteerId == null && r.status.equals("APPROVED")
                && "VOLUNTEER".equals(r.delivery) && near(r, distance);
            if (mine || open) list.add(view(r, mine, distance));
        }
        return Map.of("available", on, "tasks", list);
    }

    // Addresses and phones are added only after the volunteer accepts
    private Map<String, Object> view(FoodRequest r, boolean mine, Double distance) {
        var m = new HashMap<String, Object>();
        m.put("id", r.id); m.put("food", r.food.name); m.put("quantity", r.quantity + " " + r.food.unit);
        m.put("donor", r.food.donorName); m.put("expiry", r.food.expiry); m.put("km", distance);
        m.put("status", r.status); m.put("mine", mine); m.put("dropped", Boolean.TRUE.equals(r.dropped));
        if (mine) {
            m.put("pickup", r.food.pickupAddress + ", " + r.food.phone);
            m.put("map", r.food.mapLink);
            m.put("drop", r.dropAddress + ", " + r.ngoPhone);
            m.put("dropMap", r.dropLink);
        }
        return m;
    }

    @PostMapping("/volunteer/switch")
    void toggle(Principal p) {
        var u = volunteer(p);
        u.available = !Boolean.TRUE.equals(u.available);
        users.save(u);
    }

    @Transactional
    @PostMapping("/volunteer/{id}/{action}")
    void act(Principal p, @PathVariable Long id, @PathVariable String action, @RequestBody Map<String, String> body) {
        var u = volunteer(p);
        var r = requests.findById(id).orElseThrow();
        boolean mine = u.id.equals(r.volunteerId), approved = r.status.equals("APPROVED");
        String typed = body.getOrDefault("code", "").trim();
        switch (action) {
            case "accept" -> {
                check(Boolean.TRUE.equals(u.available), "Switch yourself ON first");
                check(approved && "VOLUNTEER".equals(r.delivery) && r.volunteerId == null, "Task already taken");
                r.volunteerId = u.id; r.pickupCode = code(); r.dropCode = code();
            }
            case "cancel" -> { check(mine && approved, "Cannot cancel after pickup"); r.volunteerId = null; }
            case "pickup" -> {
                check(mine && approved, "Cannot pick up");
                check(typed.equals(r.pickupCode), "Wrong pickup code");
                r.status = "PICKED_UP";
            }
            case "drop" -> {
                check(mine && r.status.equals("PICKED_UP"), "Cannot deliver");
                check(typed.equals(r.dropCode), "Wrong delivery code");
                r.dropped = true;
            }
            case "spoiled" -> {
                String reason = body.getOrDefault("reason", "").trim();
                check(mine && approved && !reason.isEmpty(), "Give a reason before pickup");
                r.status = "REJECTED"; r.rejectReason = reason;
                r.food.quantity = 0; r.food.cancelled = true;
            }
            default -> check(false, "Unknown action");
        }
    }

    // Donor sees the pickup code, NGO sees the delivery code
    @GetMapping("/codes")
    List<String> codes(Principal p) {
        var u = me(p);
        var list = new ArrayList<String>();
        for (var r : requests.findAll()) {
            if (r.volunteerId == null) continue;
            if (u.id.equals(r.food.donorId) && r.status.equals("APPROVED"))
                list.add("Pickup code for " + r.food.name + ": " + r.pickupCode);
            if (u.id.equals(r.ngoId) && r.status.equals("PICKED_UP") && !Boolean.TRUE.equals(r.dropped))
                list.add("Delivery code for " + r.food.name + ": " + r.dropCode);
        }
        return list;
    }
}
