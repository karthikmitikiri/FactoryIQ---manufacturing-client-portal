# FactoryIQ
# Manufacturing Client Portal

A full-stack prototype that lets a manufacturer and its client companies track programs from R&D through production and after-sales. Built with AI assistance, using sample data.

## Features
- Sign in, registration, password reset and user profile
- Role-based access: admins see everything, clients see only their company's data
- Dashboard and program tracking
- Quality, supply chain, after-sales and document records
- Milestone timeline, defect Pareto, stock and certificate warnings
- Comments, file uploads, alerts, change history and CSV export

## Tech stack
React 18 (Vite), Spring Boot 3, Spring Data JPA, MySQL 8, BCrypt

## Run locally
Requirements: JDK 17+, Maven, Node 18+, MySQL 8.

Backend (PowerShell):

    cd backend
    $env:DB_PASSWORD="your_mysql_password"
    mvn spring-boot:run

Frontend (second terminal):

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173.

### Demo accounts (local use only)
| Role | Username | Password |
|---|---|---|
| Admin | admin | admin123 |
| Client | user | user123 |

## Limitations
- Sessions are held in memory and end when the server restarts
- New users can register under any company without approval
- No ERP or factory system integrations

## Planned improvements
Spring Security with JWT, admin approval for accounts, automated tests, Docker deployment
