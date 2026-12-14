# Employee Management System

A full-stack employee administration app built with React, Node.js, Express, and PostgreSQL.

## Features
- JWT-based login and registration
- Password hashing with bcrypt
- Protected employee APIs
- Employee CRUD (create, read, update, delete)
- Dashboard statistics
- Search employees by name, email, or department
- Responsive interface
- PostgreSQL schema and seed script

## Requirements
- Node.js 18+
- PostgreSQL 14+
- npm

## 1. Database setup

Create a database:
```sql
CREATE DATABASE employee_management;
```
Then run the schema:
```bash
psql -d employee_management -f server/db/schema.sql
```

## 2. Configure and start the backend

```bash
cd server
cp .env.example .env
```
Update `DATABASE_URL` and `JWT_SECRET` in `.env`.

```bash
npm install
npm run dev
```
Backend runs at `http://localhost:5000`.

Create a first account using the Register screen. Registration is open in this starter project; for a real deployment, disable public registration and provision admin accounts securely.

## 3. Start the frontend

In another terminal:
```bash
cd client
npm install
npm run dev
```
Open the URL printed by Vite (normally `http://localhost:5173`).

## API overview

All employee and dashboard endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/employees` | List/search employees |
| POST | `/api/employees` | Create employee |
| GET | `/api/employees/:id` | Get one employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |
| GET | `/api/dashboard/stats` | Dashboard summary |
| GET | `/api/health` | Health check |

## Suggested GitHub description
Employee Management System built with React, Node.js, Express, and PostgreSQL featuring JWT authentication, protected REST APIs, employee CRUD operations, search, and dashboard analytics.

## Before production
Add role-based access control, rate limiting, email verification, password reset, audit logs, automated tests, HTTPS, database backups, and stricter account provisioning. Never commit `.env` or production secrets.
