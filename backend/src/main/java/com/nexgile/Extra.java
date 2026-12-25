package com.nexgile;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/entries")
public class Extra {
  private final Entries entries;
  private final Api api;
  private final Programs programs;

  Extra(Entries e, Api a, Programs p) {
    entries = e;
    api = a;
    programs = p;
  }

  @SuppressWarnings("unchecked")
  private List<Long> allowed(String t) {
    return ((List<Program>) api.data(t).get("programs")).stream().map(p -> p.id).toList();
  }

  @GetMapping
  List<Entry> all(@RequestHeader("X-Token") String t) {
    var ids = allowed(t);
    seed();
    return entries.findAll().stream().filter(e -> ids.contains(e.programId)).toList();
  }

  @PostMapping
  Entry add(@RequestHeader("X-Token") String t, @RequestBody Entry e) {
    var u = api.auth(t);
    if (e.title == null || e.title.isBlank() || !allowed(t).contains(e.programId))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    if (!u.role.equals("ADMIN") && !List.of("COMMENT", "FILE").contains(e.kind))
      throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    e.id = null;
    e.author = u.username;
    e.created = java.time.LocalDateTime.now();
    return entries.save(e);
  }

  private synchronized void seed() {
    if (entries.count() > 0)
      return;
    var d = LocalDate.now();
    int n = 0;
    for (var p : programs.findAll()) {
      make(p.id, "MILESTONE", "Design review", "Done", d.minusDays(30), d.minusDays(20), 0, 0, "");
      make(p.id, "MILESTONE", "Prototype build", "In progress", d.minusDays(20), d.plusDays(n % 2 == 0 ? 10 : -3), 0, 0,
          n % 2 == 0 ? "" : "Component shortage");
      make(p.id, "MILESTONE", "Qualification", "Open", d.plusDays(10), d.plusDays(35), 0, 0, "");
      make(p.id, "WORKORDER", "WO-" + (1001 + n), "In progress", null, null, p.actual, p.planned,
          "Line " + (n % 3 + 1) + ", Shift A");
      make(p.id, "DEFECT", List.of("Solder bridge", "Missing part", "Misalignment", "Cold joint").get(n % 4), "Open",
          null, null, 18 - n * 3, 0, "AOI station");
      make(p.id, "INVENTORY", "Microcontroller lot " + (n + 1), "Active", null, null, n % 2 == 0 ? 120 : 900, 500,
          "Bin A-" + n);
      make(p.id, "CERT", "AS9100 certificate", "Active", null, d.plusDays(20 + n * 60), 0, 0, "");
      n++;
    }
  }

  private void make(Long p, String k, String t, String s, LocalDate a, LocalDate b, int q, int m, String det) {
    var e = new Entry();
    e.programId = p;
    e.kind = k;
    e.title = t;
    e.status = s;
    e.start = a;
    e.due = b;
    e.qty = q;
    e.target = m;
    e.detail = det;
    e.author = "system";
    entries.save(e);
  }
}
