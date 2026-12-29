package com.foodbridge.foodbridge;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
@Component
public class Jwt {
  private final SecretKey key;
  public Jwt(@Value("${jwt.secret}") String secret) { key = Keys.hmacShaKeyFor(secret.getBytes()); }
  public String create(String email, String role) {
    return Jwts.builder().subject(email).claim("role", role)
      .expiration(new Date(System.currentTimeMillis() + 86_400_000)).signWith(key).compact();
  }
  public Claims read(String token) { return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload(); }
}
