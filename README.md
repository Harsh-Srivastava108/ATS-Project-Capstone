# RecruitFlow ATS

A full-stack **Applicant Tracking System** built with Spring Boot and React. Recruiters can post job listings and manage applications, while job seekers can browse positions, apply, and track their application status.

## Features

### Job Seekers (USER)
- 🔍 Browse and search job listings (by title, company, location)
- 🏷️ Filter by job type (Full-time, Part-time, Remote, Contract, Internship)
- 📝 Apply with resume link, phone number, and cover note
- 📊 Track application status (Pending → Reviewed → Shortlisted / Rejected)
- ❌ Withdraw applications

### Recruiters (ADMIN)
- 📋 Dashboard with real-time stats (total jobs, applications, pending reviews)
- ➕ Create, edit, and delete job listings
- 👥 Review all applications with applicant details
- ✅ Update application status (Shortlisted, Reviewed, Rejected)

### Security
- 🔐 JWT-based authentication with 24-hour token expiry
- 🔒 BCrypt password hashing (12 rounds)
- 🛡️ Role-based access control (USER / ADMIN)
- 🚫 Admin accounts can only be created via database (no self-registration)

---

## Tech Stack

| Layer      | Technology                         |
|------------|------------------------------------|
| Backend    | Java 17, Spring Boot 3.2.5         |
| Database   | MySQL 8+ (H2 available for dev)    |
| ORM        | Spring Data JPA / Hibernate        |
| Auth       | JWT (jjwt 0.11.5) + Spring Security |
| API Docs   | Springdoc OpenAPI / Swagger UI     |
| Frontend   | React 18, Vite 5, React Router 6  |
| HTTP       | Axios with JWT interceptors        |
| Styling    | Vanilla CSS with CSS variables     |

---

## Prerequisites

- **Java 17+** — [Download](https://adoptium.net/)
- **Maven 3.8+** — [Download](https://maven.apache.org/download.cgi)
- **MySQL 8+** — [Download](https://dev.mysql.com/downloads/)
- **Node.js 18+** — [Download](https://nodejs.org/)

---

## Setup & Run

### 1. Database

```sql
CREATE DATABASE ats_db;
```

### 2. Backend

```bash
cd Backend

# Copy the example config and fill in your MySQL credentials
cp src/main/resources/application.properties.example src/main/resources/application.properties

# Edit application.properties:
#   spring.datasource.username=YOUR_MYSQL_USERNAME
#   spring.datasource.password=YOUR_MYSQL_PASSWORD
#   jwt.secret=YOUR_SECRET_KEY_MIN_32_CHARACTERS

# Run
mvn spring-boot:run
```

The backend starts at **http://localhost:8080**.

Swagger UI is available at **http://localhost:8080/swagger-ui.html**.

### 3. Frontend

```bash
cd Frontend

npm install
npm run dev
```

The frontend starts at **http://localhost:5173**.

---

## Creating an Admin Account

For security, admin accounts **cannot** be self-registered. To create an admin:

1. Register a normal account through the UI
2. Update the role in MySQL:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-admin@example.com';
```

3. Log out and log back in — the JWT will now contain the ADMIN role

---

## API Endpoints

### Auth
| Method | Endpoint          | Description            |
|--------|-------------------|------------------------|
| POST   | `/auth/register`  | Register a new account |
| POST   | `/auth/login`     | Login, returns JWT     |

### Jobs
| Method | Endpoint                      | Auth  | Description          |
|--------|-------------------------------|-------|----------------------|
| GET    | `/jobs?page=0&size=20`        | JWT   | List jobs (paginated)|
| GET    | `/jobs/{id}`                  | JWT   | Get single job       |
| GET    | `/jobs/search/title?title=`   | JWT   | Search by title      |
| GET    | `/jobs/search/location?loc=`  | JWT   | Search by location   |
| GET    | `/jobs/search/company?comp=`  | JWT   | Search by company    |
| POST   | `/jobs`                       | ADMIN | Create job           |
| PUT    | `/jobs/{id}`                  | ADMIN | Update job           |
| DELETE | `/jobs/{id}`                  | ADMIN | Delete job           |

### Applications
| Method | Endpoint                              | Auth  | Description            |
|--------|---------------------------------------|-------|------------------------|
| POST   | `/applications`                       | USER  | Apply for a job        |
| GET    | `/applications/my`                    | USER  | My applications        |
| DELETE | `/applications/{id}`                  | USER  | Withdraw (owns only)   |
| GET    | `/admin/applications?page=0&size=20`  | ADMIN | All apps (paginated)   |
| PUT    | `/admin/applications/{id}/status`     | ADMIN | Update app status      |

---

## Project Structure

```
ATS-Project/
├── Backend/
│   ├── pom.xml
│   └── src/main/java/com/ats/
│       ├── AtsApplication.java         # Spring Boot entry point
│       ├── config/                     # Security, CORS, Swagger configs
│       ├── controller/                 # REST controllers
│       ├── dto/                        # Request/Response DTOs
│       ├── entity/                     # JPA entities (User, Job, Application)
│       ├── exception/                  # Global exception handler
│       ├── repository/                 # Spring Data repositories
│       ├── security/                   # JWT filter & utility
│       └── service/                    # Business logic
│
├── Frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx                     # Router & route definitions
│       ├── main.jsx                    # Entry point
│       ├── components/                 # Reusable UI components
│       ├── pages/                      # Page-level components
│       ├── services/api.js             # Axios instance + interceptors
│       └── styles/                     # CSS modules
│
└── README.md
```

---

## Running Tests

```bash
cd Backend
mvn test
```

Tests cover:
- **AuthService** — registration, duplicate email, forced USER role, login success/failure
- **ApplicationService** — apply, duplicate prevention, ownership on withdraw, status updates
- **JobService** — CRUD operations, pagination, 404 handling

---

## License

This project is for educational / capstone purposes.
