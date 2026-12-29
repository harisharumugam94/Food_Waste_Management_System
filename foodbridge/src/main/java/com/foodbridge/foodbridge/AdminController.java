package com.foodbridge.foodbridge;
import java.util.*;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/admin")
public class AdminController {
  private final UserRepo users;
  AdminController(UserRepo u) { users = u; }
  @GetMapping("/pending") List<User> pending() { return users.findByStatus("PENDING"); }
  @PostMapping("/users/{id}")
  User decide(@PathVariable Long id, @RequestBody Map<String, String> body) {
    var u = users.findById(id).orElseThrow();
    boolean ok = "APPROVED".equals(body.get("status"));
    u.status = ok ? "APPROVED" : "REJECTED";
    u.rejectReason = ok ? null : body.get("reason");
    return users.save(u);
  }
}
