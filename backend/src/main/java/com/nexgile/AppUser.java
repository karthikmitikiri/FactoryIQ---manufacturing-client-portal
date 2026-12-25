package com.nexgile;

import jakarta.persistence.*;

@Entity
public class AppUser {
  @Id
  public String username;
  public String password, role, customer, recovery, fullName, email, phone, designation;

  public AppUser() {
  }

  AppUser(String u, String p, String r, String c) {
    username = u;
    password = p;
    role = r;
    customer = c;
  }
}
