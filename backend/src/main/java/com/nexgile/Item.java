package com.nexgile;

import jakarta.persistence.*;

@Entity
public class Item {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;
  public Long programId;
  public String module, type, title, status, priority;
  public java.time.LocalDate created = java.time.LocalDate.now();

  public Item() {
  }

  Item(long p, String m, String t, String ti, String s, String pr) {
    programId = p;
    module = m;
    type = t;
    title = ti;
    status = s;
    priority = pr;
  }
}
