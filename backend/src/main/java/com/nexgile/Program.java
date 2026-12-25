package com.nexgile;

import jakarta.persistence.*;

@Entity
public class Program {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;
  public String name, customer, site, owner, stage, health;
  public int progress, planned, actual;

  public Program() {
  }

  Program(String n, String c, String s, String o, String st, String h, int pr, int pl, int a) {
    name = n;
    customer = c;
    site = s;
    owner = o;
    stage = st;
    health = h;
    progress = pr;
    planned = pl;
    actual = a;
  }
}
