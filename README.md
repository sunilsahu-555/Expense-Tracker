# Expense Tracker

A full-stack web app I built to track personal income and expenses. It has a dashboard with charts, budget alerts, recurring transactions, PDF/CSV export, and a forgot password flow with OTP email verification.

---

## Why I built this

I wanted to build something practical that covered the full stack — not just a to-do app or a CRUD demo. An expense tracker felt real enough to be useful and complex enough to learn from.

---

## What it does

- Register and log in securely — passwords are hashed, sessions use JWT tokens
- Add, edit, and delete transactions across categories like Food, Transport, Bills, etc.
- Dashboard shows your total balance, income, and expenses at a glance
- Charts show your spending trends over the last 6 months
- Set a monthly budget — the app warns you when you're getting close or have exceeded it
- Mark any transaction as recurring (daily, weekly, or monthly) — it auto-creates itself
- Export your transactions as a CSV file or a formatted PDF report
- Forgot your password? Enter your email, get a 6-digit OTP, reset it
- Switch between dark and light mode
- Choose your preferred currency — the symbol updates everywhere across the app

---

## Tech stack

**Frontend** — React 18, Vite, Tailwind CSS, Recharts, Axios, React Router

**Backend** — Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcryptjs

**Other** — Nodemailer (OTP & budget alert emails), node-cron (recurring transactions), PDFKit (PDF reports)

---

## Security

- Passwords hashed with bcrypt — never stored as plain text
- JWT tokens are blacklisted on logout to prevent replay attacks
- Rate limiting on login and OTP routes to block brute force attempts
- Input sanitized on every route to block NoSQL injection
- Search queries escaped to prevent ReDoS attacks
- Profile image uploads validated for format and size

---

## How to run it locally

You need Node.js and a MongoDB Atlas account (free tier works fine).

**Backend**
```bash
cd backend
npm install
```

Create a `.env` file — use `.env.example` as a template — and fill in your MongoDB URI, JWT secret, and Resend API key.

```bash
npm run dev
```

**Frontend**
```bash
cd frontend
npm install
```

Create a `.env` file with:
```
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Folder structure

```
expense-tracker/
├── backend/
│   ├── controllers/     business logic for each feature
│   ├── models/          MongoDB schemas (User, Transaction, Budget)
│   ├── routes/          API endpoints
│   ├── middleware/       auth, validation, sanitization, rate limiting
│   └── utils/           email service (Resend), PDF generator, recurring job
└── frontend/
    └── src/
        ├── pages/        Dashboard, Transactions, Analytics, Profile
        ├── components/   reusable UI (charts, forms, layout, skeletons)
        ├── context/      Auth, Theme, Transaction state management
        └── utils/        currency formatting, CSV/PDF download helpers
```

---

## What I learned building this

- How JWT authentication actually works end to end — not just copy-pasting it
- Why security hardening matters — rate limiting, input sanitization, token blacklisting
- How to structure a real Express API with proper error handling and middleware
- How React Context avoids prop drilling across a multi-page app
- How cron jobs work for scheduling recurring tasks on a server
- Why environment variables exist and what happens if you expose them

---

Built by Sunil Sahu
