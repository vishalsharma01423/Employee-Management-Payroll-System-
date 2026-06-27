# Employee Management & Payroll System

A full-stack employee management and payroll application:

- **Backend:** Java 17, Spring Boot 3, Spring Security with JWT authentication, Spring Data JPA, MySQL
- **Frontend:** React 18 (Vite), React Router, Axios
- **Containerized:** Docker + Docker Compose (backend, frontend, MySQL)

## Features

- JWT-based authentication with role-based access control (RBAC): `ADMIN`, `HR`, `EMPLOYEE`
- Employee CRUD (create, list, search, update, delete)
- Department CRUD, with an optional department head assigned from existing employees
- Payroll/salary records per employee per month, with automatic gross/net salary calculation
  (`gross = basic + allowances`, `net = gross - deductions`) and a "mark as paid" workflow
- Employees can only view their own profile and payslips; HR/Admin manage everything;
  only Admin can delete employees, departments, or payroll records
- A default `admin` / `Admin@123` account is seeded automatically on first run

## Project structure

```
employee-management-system/
├── backend/         Spring Boot REST API
│   ├── src/main/java/com/empmanagement/payroll/
│   │   ├── config/        Security, CORS, and startup seeding config
│   │   ├── controller/    REST controllers (auth, employees, departments, salaries)
│   │   ├── dto/           Request/response DTOs
│   │   ├── entity/        JPA entities (User, Employee, Department, Salary)
│   │   ├── enums/         Role, EmploymentStatus, PayrollStatus
│   │   ├── exception/     Custom exceptions + global error handler
│   │   ├── repository/    Spring Data JPA repositories
│   │   ├── security/      JWT service, filter, UserDetailsService
│   │   └── service/       Business logic
│   ├── pom.xml
│   └── Dockerfile
├── frontend/        React (Vite) single-page app
│   ├── src/
│   │   ├── api/           Axios client + per-resource API calls
│   │   ├── components/    Reusable UI (layout, forms, modal, status pill)
│   │   ├── context/       AuthContext (login/register/logout, current user)
│   │   ├── pages/         Route-level pages
│   │   └── routes/        ProtectedRoute (auth + role guarding)
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml
```

## Running everything with Docker (recommended)

Prerequisites: Docker and Docker Compose installed.

```bash
cd employee-management-system
docker compose up --build
```

This starts three containers:
- **mysql** on `localhost:3306` (database `payroll_db`, root password `root`)
- **backend** on `localhost:8080`
- **frontend** on `localhost:3000`

Open `http://localhost:3000` and log in with:
- **Username:** `admin`
- **Password:** `Admin@123`

> Change the default admin password and the `JWT_SECRET` before using this anywhere
> beyond local development.

## Running locally without Docker

### Backend

Prerequisites: JDK 17+, Maven 3.9+, a running MySQL 8 instance.

```bash
cd backend
# create the database, or rely on createDatabaseIfNotExist=true in application.yml
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
mvn spring-boot:run
```

The API will be available at `http://localhost:8080`.

### Frontend

Prerequisites: Node.js 18+.

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`, and Vite's dev server proxies
`/api/*` requests to `http://localhost:8080` (see `vite.config.js`).

## Typical workflow

1. Log in as `admin`.
2. Go to **Departments** and create one or more departments.
3. Go to **Employees** and add employees, optionally assigning them to a department.
4. Go to **Payroll** and run payroll for an employee for a given month — basic salary,
   allowances, and deductions are entered, and gross/net are computed automatically.
   Mark a record **Paid** once processed.
5. (Optional) Use **Register** to create an `EMPLOYEE`-role account and link it to an
   employee record via `employeeId` — that user will then see **My Profile** and
   **My Payslips** instead of the admin views.

## API overview

| Method | Endpoint                          | Access            |
|--------|------------------------------------|--------------------|
| POST   | `/api/auth/register`              | Public             |
| POST   | `/api/auth/login`                 | Public             |
| GET/POST | `/api/employees`                | ADMIN, HR          |
| GET    | `/api/employees/{id}`             | ADMIN, HR, self (EMPLOYEE) |
| PUT    | `/api/employees/{id}`             | ADMIN, HR          |
| DELETE | `/api/employees/{id}`             | ADMIN              |
| GET/POST/PUT/DELETE | `/api/departments`   | ADMIN, HR          |
| GET/POST | `/api/salaries`                 | ADMIN, HR          |
| GET    | `/api/salaries/{id}`              | ADMIN, HR, self (EMPLOYEE) |
| GET    | `/api/salaries/employee/{id}`     | ADMIN, HR, self (EMPLOYEE) |
| PATCH  | `/api/salaries/{id}/mark-paid`    | ADMIN, HR          |
| DELETE | `/api/salaries/{id}`              | ADMIN              |

## Notes

- This was built and reviewed for correctness (package structure, imports, brace/paren
  balance) in an environment without Maven/network access, so it has **not** been
  compiled or run end-to-end here. Please run `mvn spring-boot:run` (or the Docker
  setup) locally and report back if you hit any compile errors — happy to fix immediately.
- `ddl-auto: update` is used for convenience; for a real deployment, switch to a
  migration tool like Flyway.
