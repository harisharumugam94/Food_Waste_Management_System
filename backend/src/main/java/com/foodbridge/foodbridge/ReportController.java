package com.foodbridge.foodbridge;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.web.bind.annotation.*;

@RestController
public class ReportController {
    private final FoodRepo foods;
    private final RequestRepo requests;

    ReportController(FoodRepo f, RequestRepo r) { foods = f; requests = r; }

    // Paths starting with /api/admin are already limited to the admin
    @GetMapping("/api/admin/reports")
    Map<String, Object> reports() {
        var allFoods = foods.findAll();
        var all = requests.findAll();
        var done = all.stream().filter(r -> r.status.equals("DELIVERED")).toList();
        var now = LocalDateTime.now();

        // Plates and kg are counted separately
        var saved = done.stream().collect(Collectors.groupingBy(
            r -> String.valueOf(r.food.unit).trim().toLowerCase(), TreeMap::new, Collectors.summingInt(r -> r.quantity)));

        var donations = new LinkedHashMap<String, Long>();
        donations.put("Total posted", (long) allFoods.size());
        donations.put("Available", allFoods.stream().filter(f -> f.quantity > 0 && f.expiry.isAfter(now)).count());
        donations.put("Expired with food left", allFoods.stream().filter(f -> f.quantity > 0 && !f.expiry.isAfter(now)).count());
        donations.put("Cancelled or removed", allFoods.stream().filter(f -> Boolean.TRUE.equals(f.cancelled)).count());

        var distribution = all.stream().collect(Collectors.groupingBy(r -> r.status, TreeMap::new, Collectors.counting()));

        var topDonors = done.stream()
            .collect(Collectors.groupingBy(r -> r.food.donorName, Collectors.summingInt(r -> r.quantity)))
            .entrySet().stream()
            .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
            .limit(5)
            .map(e -> Map.of("name", e.getKey(), "quantity", e.getValue()))
            .toList();

        return Map.of(
            "peopleServed", done.stream().mapToInt(r -> r.people).sum(),
            "deliveries", done.size(),
            "saved", saved,
            "donations", donations,
            "distribution", distribution,
            "topDonors", topDonors);
    }
}
