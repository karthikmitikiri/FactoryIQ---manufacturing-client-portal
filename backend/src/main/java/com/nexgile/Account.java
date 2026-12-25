package com.nexgile;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;

@RestController
@RequestMapping("/api")
public class Account {
  private final Users users;
  private final BCryptPasswordEncoder enc = new BCryptPasswordEncoder();
  private Api api;

  Account(Users u, Api a) {
    users = u;
    api = a;
  }

  record Form(String username, String password, String customer, String recovery, String fullName, String email,
      String phone, String designation) {
  }

  private void check(Form f) {
    if (f.username() == null || f.username().isBlank() || f.password() == null || f.password().length() < 6
        || f.recovery() == null || f.recovery().isBlank())
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
  }

  @PostMapping("/register")
  Map<String, String> register(@RequestBody Form f) {
    check(f);
    if (!List.of("Acme Aerospace", "Volt Motors", "MediCore").contains(f.customer()))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    if (users.existsById(f.username()))
      throw new ResponseStatusException(HttpStatus.CONFLICT);
    var u = new AppUser(f.username(), enc.encode(f.password()), "CUSTOMER", f.customer());
    if (f.fullName() == null || f.fullName().isBlank() || f.email() == null || !f.email().matches("\\S+@\\S+\\.\\S+")
        || f.phone() == null || !f.phone().matches("[+0-9 ]{10,15}"))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    u.fullName = f.fullName();
    u.email = f.email();
    u.phone = f.phone();
    u.designation = f.designation();
    u.recovery = enc.encode(f.recovery().trim().toLowerCase());
    users.save(u);
    return Map.of("status", "ok");
  }

  @PostMapping("/reset")
  Map<String, String> reset(@RequestBody Form f) {
    check(f);
    var u = users.findById(f.username())
        .filter(x -> x.recovery != null && enc.matches(f.recovery().trim().toLowerCase(), x.recovery))
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN));
    u.password = enc.encode(f.password());
    users.save(u);
    return Map.of("status", "ok");
  }

  @GetMapping("/profile")
  Map<String, String> profile(@RequestHeader("X-Token") String t) {
    var u = users.findById(api.auth(t).username).orElseThrow();
    var m = new LinkedHashMap<String, String>();
    m.put("Name", u.fullName);
    m.put("Email", u.email);
    m.put("Contact number", u.phone);
    m.put("Company", u.customer);
    m.put("Designation", u.designation);
    m.put("Username", u.username);
    m.put("Role", u.role.equals("ADMIN") ? "Administrator" : "Client");
    return m;
  }
}
