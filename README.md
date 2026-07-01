# 💰 Expense Tracker

A full-stack MERN expense tracking application with authentication, real-time analytics, budget alerts, recurring transactions, and a 3D landing page.

![Tech Stack](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Tech Stack](https://img.shields.io/badge/Express.js-000000?style=flat&logo=express&logoColor=white)
![Tech Stack](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Tech Stack](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![Tech Stack](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

---

## 📖 About

Expense Tracker is a production-style personal finance web app. Users can register, log their income and expenses, view spending analytics through interactive charts, set monthly budgets with email alerts, schedule recurring transactions, and export their financial data as CSV or PDF reports.

---

## ✨ Features

- 🔐 **Authentication** — JWT-based login/register, bcrypt password hashing, forgot password via email OTP
- 📊 **Dashboard** — real-time balance, income, expense summary with budget alert banners
- 💸 **Transaction Management** — add, edit, delete transactions across 9 categories
- 🔄 **Recurring Transactions** — auto-create daily/weekly/monthly transactions via cron job
- 📈 **Analytics** — income vs expense bar chart, category pie chart, 6-month spending trend
- 🔍 **Filters & Search** — filter by date range, category, type; search and sort transactions
- 💱 **Multi-Currency Display** — choose your currency symbol (INR, USD, EUR, GBP, JPY, etc.)
- 📥 **Export** — download transactions as CSV or a formatted PDF financial report
- 🔔 **Budget Alerts** — in-app banner + automated email when nearing or exceeding monthly budget
- 🌗 **Dark / Light Mode**
- 🔒 **Security Hardened** — rate limiting, NoSQL injection protection, ReDoS protection, account lockout, token blacklist on logout, input validation throughout

---

## 🛠️ Tech Stack

**Frontend**
- React 18 + Vite
- Tailwind CSS
- React Router DOM
- Recharts (charts)
- Axios
- react-hot-toast

**Backend**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Nodemailer (OTP & budget alert emails)
- node-cron (recurring transactions)
- PDFKit (PDF report generation)
- express-validator, helmet, express-rate-limit

**Database**
- MongoDB Atlas (cloud-hosted)

---

## 📁 Project Structure

```
expense-tracker/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Route logic (auth, transactions, analytics, budgets, OTP, PDF)
│   ├── middleware/       # Auth guard, validation, sanitization, rate limiting
│   ├── models/           # User, Transaction, Budget schemas
│   ├── routes/            # API route definitions
│   ├── utils/             # JWT, email service, recurring job, currency helpers
│   └── server.js
└── frontend/
    └── src/
        ├── api/           # Axios instance with JWT interceptor
        ├── components/     # Layout, charts, transactions, common UI
        ├── context/         # Auth, Theme, Transaction context providers
        ├── pages/            # Dashboard, Transactions, Analytics, Profile, Login, Register
        └── utils/             # Currency formatting, CSV/PDF export helpers
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) account (free tier works)
- A Gmail account with an [App Password](https://myaccount.google.com/apppasswords) generated (for OTP & budget alert emails)

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/expense-tracker.git
cd expense-tracker
```

### 2. Backend setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/expense-tracker
JWT_SECRET=your_long_random_secret_minimum_32_characters
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=your16characterapppassword
```

Run the backend:
```bash
npm run dev
```
Backend runs on `http://localhost:5000`

### 3. Frontend setup
Open a new terminal:
```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend/` folder:
```env
VITE_API_URL=http://localhost:5000/api
```

Run the frontend:
```bash
npm run dev
```
Frontend runs on `http://localhost:5173`

### 4. Open the app
Visit `http://localhost:5173` in your browser.

---

## 🔌 API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/auth/logout` | Logout (blacklists token) |
| POST | `/api/auth/forgot-password` | Send OTP to registered email |
| POST | `/api/auth/verify-otp` | Verify the OTP |
| POST | `/api/auth/reset-password` | Reset password after OTP verification |
| GET | `/api/transactions` | Get transactions (supports filters, search, sort, pagination) |
| POST | `/api/transactions` | Create a transaction |
| PUT | `/api/transactions/:id` | Update a transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |
| GET | `/api/transactions/export/csv` | Download transactions as CSV |
| GET | `/api/transactions/export/pdf` | Download financial report as PDF |
| GET | `/api/analytics/summary` | Dashboard summary + budget alert status |
| GET | `/api/analytics/monthly` | Last 6 months income vs expense |
| GET | `/api/analytics/categories` | Category-wise expense breakdown |
| GET | `/api/budgets` | List budgets with current spend |
| POST | `/api/budgets` | Set/update a category budget |

All routes except register/login/forgot-password require a `Bearer` JWT token in the `Authorization` header.

---

## 🔒 Security

- Passwords hashed with bcrypt
- JWT authentication with token blacklist on logout
- Rate limiting on auth, OTP, and login routes
- NoSQL injection protection via input sanitization
- ReDoS protection on search queries
- express-validator on all write routes
- Helmet for secure HTTP headers
- CORS restricted to configured frontend origin

---

## 🌐 Deployment

- **Backend**: Deploy to [Render](https://render.com) or [Railway](https://railway.app) — set environment variables from `.env` in the host dashboard
- **Frontend**: Deploy to [Vercel](https://vercel.com) or [Netlify](https://netlify.com) — set `VITE_API_URL` to your deployed backend URL
- **Database**: MongoDB Atlas is already cloud-hosted, no extra setup needed
- After deployment, update `CLIENT_ORIGIN` in backend `.env` to match your deployed frontend URL

---

## 📝 License

This project is open source and available for personal and educational use.

---

## 🙋 Author

Built by Sunil Sahu as a full-stack MERN learning project.
