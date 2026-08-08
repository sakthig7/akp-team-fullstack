# AKP THUNDERz – Cricket Club Management System

Full-stack MERN application: React (Vite + Tailwind) frontend, Node/Express/MongoDB backend.

## Quick Start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env      # set MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run seed               # creates admin account + sample players/matches/news
npm run dev                # http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env       # VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:3000
```

Log in to the public site at `/login` (or register a new account), and the admin panel at `/admin/login` using the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your backend `.env` (after running `npm run seed`).

## What's included

**Backend** (`/backend`) — see `backend/README.md` for full API reference:
- JWT auth (user register/login, separate admin login, profile, change/forgot/reset password)
- Role-based authorization (`user` / `admin`)
- Mongoose models: User, Player, Match, Gallery, News, Registration, Contact
- Full REST CRUD for all resources, admin-protected writes
- Multer file uploads (player photos, gallery photos/videos, news covers, registration photos)
- Centralized error handling, rate limiting, Helmet, CORS
- Seed script for bootstrap admin + sample data

**Frontend** (`/frontend`):
- Public site: Home, About, Team, Player Profiles, Match Schedule/Results, Gallery (photo+video lightbox), News, Registration form, Contact form
- Auth: Login, Register, Forgot/Reset Password, Profile (update details, change password)
- Admin dashboard: stats cards + chart (Recharts), recent activity feed
- Admin CRUD screens: Players, Matches (with results/scoreboard), Gallery (multi-upload), News, Registrations (approve/reject), Contact messages, Users
- Tailwind CSS, dark/light theme toggle, responsive mobile nav, toast notifications, modals, confirm dialogs, pagination, search/filter
- Branded with the AKP THUNDERz logo throughout (navbar, footer, hero, admin sidebar, favicon)

## Notes on production-readiness
- Set a strong `JWT_SECRET` and real `ADMIN_PASSWORD` before deploying — never ship the example `.env` values.
- The forgot-password flow currently returns the reset URL directly in the API response (no email service wired up); plug in a provider like Nodemailer/SendGrid before production use.
- File uploads are stored on local disk under `backend/uploads/` — for production/scale, consider migrating to S3 or similar object storage.
- Run `npm run build` in `/frontend` to produce a production bundle (`dist/`) for deployment behind Nginx/Vercel/Netlify, and `npm start` in `/backend` behind a process manager like PM2.
