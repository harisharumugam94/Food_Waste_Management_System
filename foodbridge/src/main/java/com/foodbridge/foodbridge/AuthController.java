package com.foodbridge.foodbridge;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestController @RequestMapping("/api/auth")
public class AuthController {
  record Register(@NotBlank String name, @Pattern(regexp = "\\d{10}", message = "Phone must be 10 digits") @NotNull String phone,
    @NotBlank String address, @Email @NotBlank String email, @Size(min = 6, message = "Password needs 6+ characters") @NotNull String password,
    @Pattern(regexp = "DONOR|NGO|VOLUNTEER", message = "Invalid role") @NotNull String role, String organisation, String regNumber) {}
  private final UserRepo users; private final AdminRepo admins; private final PasswordEncoder encoder;
  private final Jwt jwt; private final JavaMailSender mail;
  AuthController(UserRepo u, AdminRepo a, PasswordEncoder e, Jwt j, JavaMailSender m) { users = u; admins = a; encoder = e; jwt = j; mail = m; }
  private ResponseStatusException bad(String msg) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, msg); }

  @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
  @ResponseStatus(HttpStatus.BAD_REQUEST)
  Map<String, String> invalid(org.springframework.web.bind.MethodArgumentNotValidException e) {
    return Map.of("message", e.getBindingResult().getFieldErrors().get(0).getDefaultMessage());
  }

  @PostMapping("/register")
  Map<String, String> register(@Valid @RequestBody Register r) {
    String email = r.email().toLowerCase();
    if (users.findByEmail(email).isPresent() || admins.findByEmail(email).isPresent()) throw bad("Email already registered");
    if (users.findByPhone(r.phone()).isPresent()) throw bad("Phone already registered");
    var u = new User();
    u.name = r.name(); u.phone = r.phone(); u.address = r.address(); u.email = email; u.role = r.role();
    u.organisation = r.organisation(); u.regNumber = r.regNumber(); u.password = encoder.encode(r.password());
    users.save(u);
    return Map.of("message", "Registered. Wait for admin approval.");
  }

  @PostMapping("/login")
  Map<String, String> login(@RequestBody Map<String, String> body) {
    String id = body.getOrDefault("identifier", "").trim().toLowerCase(), pw = body.getOrDefault("password", "");
    var admin = admins.findByEmail(id);
    if (admin.isPresent() && encoder.matches(pw, admin.get().password))
      return Map.of("token", jwt.create(id, "ADMIN"), "role", "ADMIN", "name", "Admin");
    var u = users.findByEmail(id).or(() -> users.findByPhone(id))
      .filter(x -> encoder.matches(pw, x.password)).orElseThrow(() -> bad("Wrong login details"));
    if (u.status.equals("BLOCKED")) throw bad("Account is blocked");
    if (u.status.equals("PENDING")) throw bad("Account is waiting for admin approval");
    if (u.status.equals("REJECTED")) throw bad("Account rejected: " + u.rejectReason);
    return Map.of("token", jwt.create(u.email, u.role), "role", u.role, "name", u.name);
  }

  @PostMapping("/forgot")
  Map<String, String> forgot(@RequestBody Map<String, String> body) {
    users.findByEmail(body.getOrDefault("email", "").trim().toLowerCase()).ifPresent(u -> {
      u.resetToken = UUID.randomUUID().toString(); u.resetExpiry = LocalDateTime.now().plusMinutes(30); users.save(u);
      String link = "http://localhost:5173/reset?token=" + u.resetToken;
      try { var m = new SimpleMailMessage(); m.setTo(u.email); m.setSubject("Reset your password"); m.setText(link); mail.send(m); }
      catch (Exception e) { System.out.println("Mail not set up. Reset link: " + link); }
    });
    return Map.of("message", "If the email exists, a reset link was sent.");
  }

  @PostMapping("/reset")
  Map<String, String> reset(@RequestBody Map<String, String> body) {
    String pw = body.getOrDefault("password", "");
    if (pw.length() < 6) throw bad("Password needs 6+ characters");
    var u = users.findByResetToken(body.getOrDefault("token", ""))
      .filter(x -> x.resetExpiry.isAfter(LocalDateTime.now())).orElseThrow(() -> bad("Link is invalid or expired"));
    u.password = encoder.encode(pw); u.resetToken = null; users.save(u);
    return Map.of("message", "Password changed. Please log in.");
  }
}
