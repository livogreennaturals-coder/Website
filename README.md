# 🌿 Livogreen — Health Food Brand Website

A complete e-commerce website for **Livogreen**, an Indian health food brand specializing in Moringa powders, healthy snacks, seeds, and dehydrated fruit snacks.

---

## What's Inside

- **Frontend**: React + Vite website (product catalog, cart, multi-step checkout)
- **Backend**: Express API server (order saving + email notifications)
- **Email**: Automatic order notification emails via Gmail SMTP (Nodemailer)

---

## Prerequisites — Install These First

Before you can run the website on your computer, you need:

### 1. Node.js (version 20 or higher)
Download from: https://nodejs.org/en/download

To check if you already have it:
```bash
node --version
```
You should see something like `v20.x.x` or `v22.x.x`.

### 2. pnpm (Package Manager)
After installing Node.js, open your terminal and run:
```bash
npm install -g pnpm
```

To verify:
```bash
pnpm --version
```

---

## Installation Steps

### Step 1 — Download the project
If you received the project as a ZIP file, extract it to a folder on your computer.

If using Git:
```bash
git clone <your-repo-url>
cd livogreen-project
```

### Step 2 — Install all libraries
Open a terminal in the project folder and run:
```bash
pnpm install
```

This automatically installs everything the website needs (React, Express, Tailwind CSS, Nodemailer, etc.).

---

## Local Secrets Setup (Email Notifications)

To make order notification emails work on your local computer, you need to create a `.env` file.

### Step 1 — Create the `.env` file
Inside the folder `artifacts/api-server/`, create a new file called `.env`.

**Path:** `artifacts/api-server/.env`

### Step 2 — Add these lines to the file
```
EMAIL_USER=yourlivogreenemail@gmail.com
EMAIL_PASS=your_16_character_app_password
```

**IMPORTANT:**
- `EMAIL_USER` = The Gmail address that will **send** the emails (e.g., `livogreen@gmail.com`)
- `EMAIL_PASS` = A **Gmail App Password** — NOT your regular Gmail password.

### How to get a Gmail App Password
1. Go to https://myaccount.google.com/security
2. Enable **2-Step Verification** if not already on
3. Go to https://myaccount.google.com/apppasswords
4. Select **"Mail"** and **"Other (Custom name)"** → type "Livogreen"
5. Click **Generate** — copy the 16-character password shown
6. Paste it as the value of `EMAIL_PASS` in your `.env` file

---

## Run Commands

You need **two terminal windows** — one for the website, one for the backend server.

### Terminal 1 — Start the Backend (API Server)
```bash
pnpm --filter @workspace/api-server run dev
```
This starts the order API on **port 8080**.

### Terminal 2 — Start the Frontend (Website)
```bash
pnpm --filter @workspace/livogreen run dev
```
This starts the website. Open your browser and go to:
```
http://localhost:5173
```

---

## Project Structure Overview

```
livogreen-project/
├── artifacts/
│   ├── livogreen/          ← Website (React + Vite)
│   │   └── src/
│   │       ├── pages/      ← Homepage, Products, Checkout, Contact
│   │       ├── components/ ← Navbar, ProductCard, CartDrawer, etc.
│   │       ├── context/    ← Shopping cart state
│   │       └── data/       ← All 20 product definitions
│   │
│   └── api-server/         ← Backend (Express)
│       ├── src/
│       │   ├── routes/     ← API endpoints
│       │   └── lib/        ← Email service, order storage
│       └── data/
│           └── orders.json ← All orders saved here
│
└── attached_assets/        ← All product & hero images
```

---

## Troubleshooting — Common Errors & Fixes

### Error 1: `pnpm: command not found`
**Cause:** pnpm is not installed on your system.

**Fix:**
```bash
npm install -g pnpm
```
Then restart your terminal and try again.

---

### Error 2: `Error: Missing EMAIL_USER or EMAIL_PASS`
**Cause:** The `.env` file is missing or in the wrong folder.

**Fix:**
1. Make sure the file is at `artifacts/api-server/.env` (not the project root)
2. Make sure the file contains exactly these two lines:
```
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
```
3. Make sure there are **no spaces** around the `=` sign
4. Restart the backend terminal after saving the file

---

### Error 3: `Port 8080 is already in use`
**Cause:** Another application is already using port 8080 on your computer.

**Fix (Windows):**
```bash
netstat -ano | findstr :8080
taskkill /PID <the_number_shown> /F
```

**Fix (Mac/Linux):**
```bash
lsof -ti:8080 | xargs kill -9
```
Then try running the backend again.

---

### Error 4: Website opens but products don't load
**Cause:** The backend server is not running, or the frontend can't reach it.

**Fix:**
1. Make sure the backend terminal is running (`pnpm --filter @workspace/api-server run dev`)
2. Check that you see `Server listening on port 8080` in that terminal
3. If the issue persists, check `artifacts/livogreen/src/lib/utils.ts` for the API URL setting

---

## Contact & Support

- **Brand**: Livogreen
- **Email**: livogreen@gmail.com
- **Phone**: +91 99528 79388
- **Address**: Vikas Kunj, Loni, Ghaziabad – 201102

---

*Built with React, Vite, Tailwind CSS, Express, and Nodemailer.*
