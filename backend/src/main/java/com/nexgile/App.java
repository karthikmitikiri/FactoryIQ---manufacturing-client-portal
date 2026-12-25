package com.nexgile;

import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.util.List;

@SpringBootApplication
public class App {
  public static void main(String[] a) {
    SpringApplication.run(App.class, a);
  }

  @Bean
  CommandLineRunner seed(Users u, Programs p, Items i) {
    return a -> {
      if (u.count() > 0)
        return;
      var enc = new BCryptPasswordEncoder();
      u.save(new AppUser("admin", enc.encode("admin123"), "ADMIN", "Nexgile"));
      u.save(new AppUser("user", enc.encode("user123"), "CUSTOMER", "Acme Aerospace"));
      var s = p.saveAll(List.of(
          new Program("Avionics Control Board", "Acme Aerospace", "Hyderabad", "R. Sharma", "Production", "Green", 82,
              1200, 1164),
          new Program("Sensor Hub Gen 2", "Acme Aerospace", "Pune", "A. Iyer", "NPI", "Yellow", 55, 300, 241),
          new Program("EV Battery Monitor", "Volt Motors", "Chennai", "S. Khan", "Production", "Red", 64, 900, 610),
          new Program("Infusion Pump PCB", "MediCore", "Hyderabad", "P. Das", "R&D", "Green", 25, 50, 48)));
      String[][] d = {
          { "QUALITY", "NCR", "Solder bridging on U14", "Open", "High" },
          { "QUALITY", "CAPA / 8D", "Reflow profile correction", "In progress", "Medium" },
          { "SUPPLY", "PO", "PO-4471 microcontrollers delayed", "Open", "High" },
          { "SUPPLY", "Shipment", "Lot 22 cleared customs", "Closed", "Low" },
          { "SERVICE", "RMA", "Intermittent power fault", "In progress", "Medium" },
          { "SERVICE", "Warranty claim", "Connector replacement", "Open", "Low" },
          { "DOCUMENT", "ECO", "Rev C capacitor change", "In progress", "Medium" },
          { "DOCUMENT", "Certification", "AS9100 renewal due", "Open", "High" } };
      int n = 0;
      for (var x : d)
        i.save(new Item(s.get(n++ % 3).id, x[0], x[1], x[2], x[3], x[4]));
    };
  }
}
