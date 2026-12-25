package com.nexgile;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api")
public class Api {
  private final Users users;
  private final Programs programs;
  private final Items items;
  @org.springframework.beans.factory.annotation.Autowired
  private Entries history;
  private final Map<String, AppUser> sessions = new ConcurrentHashMap<>();

  Api(Users u, Programs p, Items i) {
    users = u;
    programs = p;
    items = i;
  }

  record Login(String username, String password) {
  }

  @PostMapping("/login")
  Map<String, String> login(@RequestBody Login l) {
    var u = users.findById(l.username()).filter(x -> new BCryptPasswordEncoder().matches(l.password(), x.password))
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    var t = UUID.randomUUID().toString();
    sessions.put(t, u);
    return Map.of("token", t, "name", u.username, "role", u.role, "customer", u.customer);
  }

  AppUser auth(String t) {
    var u = t == null ? null : sessions.get(t);
    if (u == null)
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    return u;
  }

  private boolean admin(AppUser u) {
    return u.role.equals("ADMIN");
  }

  private List<Program> visible(AppUser u) {
    return programs.findAll().stream().filter(p -> admin(u) || p.customer.equals(u.customer)).toList();
  }

  @GetMapping("/data")
  Map<String, Object> data(@RequestHeader(value = "X-Token", required = false) String t) {
    var p = visible(auth(t));
    var ids = p.stream().map(x -> x.id).toList();
    return Map.of("programs", p, "items", items.findAll().stream().filter(x -> ids.contains(x.programId)).toList());
  }

  @PostMapping("/items")
  Item create(@RequestHeader("X-Token") String t, @RequestBody Item i) {
    var u = auth(t);
    if (i.title == null || i.title.isBlank() || visible(u).stream().noneMatch(p -> p.id.equals(i.programId)))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    if (!admin(u) && !List.of("SERVICE", "QUALITY").contains(i.module))
      throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    i.id = null;
    i.status = "Open";
    log(u, i.programId, "Added " + i.title);
    return items.save(i);
  }

  @PutMapping("/items/{id}")
  Item status(@RequestHeader("X-Token") String t, @PathVariable Long id, @RequestBody Item body) {
    var u = auth(t);
    if (!admin(u))
      throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    var i = items.findById(id).orElseThrow();
    log(u, i.programId, i.title + ": " + i.status + " to " + body.status);
    i.status = body.status;
    return items.save(i);
  }

  private void log(AppUser u, Long program, String text) {
    var e = new Entry();
    e.kind = "HISTORY";
    e.programId = program;
    e.title = text;
    e.author = u.username;
    history.save(e);
  }
}
