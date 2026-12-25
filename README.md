# Nexgile FactoryIQ
Needs JDK 17+, Maven, Node 18+, MySQL 8 (running).

1. `cd backend`, set DB_PASSWORD to your MySQL root password, run `mvn spring-boot:run`
2. `cd frontend`, run `npm install` then `npm run dev`
3. Open http://localhost:5173

Logins: admin / admin123 (all data), user / user123 (Acme Aerospace only).

Demo scope: sample data; sessions are in memory; no ERP/MES integrations, predictive insights or file uploads.
