# Secure Internet Banking Application (MERN Stack)

A full-stack simulated internet banking platform built with MongoDB, Express.js, React.js (Vite) and Node.js. Built for a final-year CSE project — clean MVC architecture, JWT authentication, bcrypt password hashing, role-based access control and regex-based input validation.

## Features

**Customer**
- Register / Login (JWT, protected routes)
- Auto-generated Customer ID & Account Number
- Dashboard with balance, deposit/withdrawal/transfer totals, recent activity
- Deposit, Withdraw, Transfer Money (atomic transaction using Mongo sessions)
- Transaction history with search, filter by type, and pagination
- Notification center (bell icon, unread count, mark read, delete, clear all)
- Profile view/update + profile picture upload
- Change password with strength meter

**Admin**
- Separate admin login (role-based)
- Dashboard with stats + Chart.js graphs (monthly transactions, user growth)
- User management: approve, block, unblock, delete, search/filter
- View all transactions (search/filter/pagination)
- Broadcast notifications to all users or a specific user
- Reports: monthly summary, user report, transaction report

**Security**
- JWT authentication + protected routes (frontend & backend)
- bcrypt password hashing
- Role-based access control (customer/admin middleware)
- Regex validation (name, email, phone, password) on both frontend and backend (express-validator)
- Account lockout after 5 failed login attempts (15-minute lock)
- New accounts require admin approval before login is allowed

## Project Structure

```
Internet-Banking-System/
├── server/     -> Node.js + Express + MongoDB (MVC)
└── client/     -> React (Vite) + Bootstrap 5 + Chart.js
```

See the folder tree inside `server/` and `client/src/` for full detail (controllers, routes, models, middleware, pages, components).

## Setup Instructions

### 1. Prerequisites
- Node.js v18+
- MongoDB running locally (or a MongoDB Atlas URI)

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# edit .env: set MONGO_URI, JWT_SECRET, and admin seed credentials
npm run seed:admin     # creates the first admin account
npm run dev            # starts on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev             # starts on http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` requests to `http://localhost:5000`, so just open http://localhost:5173.

### 4. Login
- Register a new customer account at `/register`.
- Log in as admin at `/admin/login` using the credentials from `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`), then approve the new customer under **Manage Users** before that customer can log in.

## Notes / Next Steps for Extension

The following "stand-out" features from the spec are structurally supported but left as extension points, since they are not essential to demonstrate the core architecture:
- PDF export for reports/receipts (plug in `pdfkit` or `jspdf` using the existing report/transaction JSON)
- Beneficiary management / favorite transactions (add a `Beneficiary` model + CRUD routes)
- Dark mode toggle (CSS variable swap in `index.css`)
- Login/activity history log (add an `ActivityLog` model, write to it in `authController.loginUser`)

## Tech Stack
React.js, React Router DOM, Axios, Bootstrap 5, Chart.js, React Icons, React Toastify, Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt, express-validator, multer.
