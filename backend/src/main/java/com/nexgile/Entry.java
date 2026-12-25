package com.nexgile;

import jakarta.persistence.*;

@Entity
public class Entry {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;
  public Long programId;
  public String kind, title, status, author;
  @Column(columnDefinition = "LONGTEXT")
  public String detail;
  public java.time.LocalDate start, due;
  public int qty, target;
  public java.time.LocalDateTime created = java.time.LocalDateTime.now();
}
