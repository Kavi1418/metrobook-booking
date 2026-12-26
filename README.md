# MetroBook — Dynamic Multi-Service Booking Website

A full-stack **React + Django REST Framework + MySQL** booking platform supporting **Barber Shop**, **Hotels**, and **Function Halls** with dynamic database-driven listings, user registration/login (JWT), category-aware reservations with conflict prevention, and a full Admin Panel.

## Tech Stack
- **Frontend:** React 19, Vite, React Router, Lucide Icons (`frontend/`)
- **Backend:** Django + Django REST Framework + SimpleJWT + django-cors-headers (`backend/`)
- **Database:** MySQL 8 (`PyMySQL` driver; optional `DB_ENGINE=sqlite` toggle for quick local testing)

## Features Implemented
1. **User Registration & Login (`/register`, `/login`)**:
   - Account creation with validation and JWT authentication (`POST /api/auth/register/`, `POST /api/auth/login/`).
   - Login supports username or email.
2. **Dynamic Categories & Services (`/`, `/services/:id`)**:
   - **Barber Shop**, **Hotels**, and **Function Halls** categories and listings stored in MySQL and loaded dynamically via `/api/categories/` and `/api/services/`.
   - Search, category filtering, and price/rating sorting.
3. **Category-Aware Booking & Conflict Prevention**:
   - **Barber Shop:** Date + live time-slot picker (already-booked slots are automatically disabled).
   - **Hotels:** Check-in & check-out dates, automatic night count & total price calculation, overlap prevention.
   - **Function Halls:** Event date, package/time slot, guest count, and event type with conflict checks.
   - **My Bookings (`/my-bookings`):** View booking history, status badges, and cancel active bookings.
4. **Admin Control Panel (`/admin`)**:
   - Dashboard stats (services count, total/pending bookings, confirmed revenue).
   - **Services Manager:** Add, edit, toggle visibility, and delete services.
   - **Bookings Manager:** Search/filter reservations and update status (`Pending`, `Confirmed`, `Completed`, `Cancelled`).

## Demo Accounts (created by `seed_data`)
- **Admin:** username `admin` / password `Admin@1234`
- **Customer:** username `alex` / password `Customer@1234`

---

## Local Setup with MySQL

### 1. Create MySQL Database
Run `backend/mysql_setup.sql` in MySQL:
```sql
CREATE DATABASE IF NOT EXISTS reservehub_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 2. Configure & Run Django Backend
```powershell
cd backend
copy .env.example .env
# Edit .env with your MYSQL_PASSWORD / MySQL credentials
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_data
.\.venv\Scripts\python.exe manage.py runserver
```
> **Quick local run without MySQL installed:** set `DB_ENGINE=sqlite` in `backend/.env` (or `$env:DB_ENGINE="sqlite"` in PowerShell) before running `migrate` and `seed_data`.
> **Docker option:** run `docker compose up` from the project root to start MySQL 8 + Django automatically.

### 3. Run React Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Deploying to Vercel

### Option A: Frontend on Vercel + Backend on Vercel (with Cloud MySQL)
1. Provision a cloud MySQL database (e.g., **Aiven for MySQL**, **Railway MySQL**, **TiDB Cloud**, or **AWS RDS**) and run `manage.py migrate` + `manage.py seed_data` against it.
2. Deploy `backend/` as a Vercel project (uses `backend/vercel.json` and `backend/api/index.py`) and set environment variables:
   - `DJANGO_SECRET_KEY`
   - `DJANGO_DEBUG=False`
   - `DATABASE_URL=mysql://USER:PASSWORD@HOST:PORT/reservehub_db` (or `MYSQL_*` + `MYSQL_SSL_MODE=REQUIRED`)
3. Deploy `frontend/` as a Vercel project (Root Directory: `frontend`, uses `frontend/vercel.json`) and set:
   - `VITE_API_URL=https://your-backend-project.vercel.app`
