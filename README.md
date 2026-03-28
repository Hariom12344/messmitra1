# 🍱 MessMitra - Mess Management Platform

A complete tiffin/mess management platform built with Node.js, Express, SQLite, and React.

## Features

- **Students**: Browse messes, subscribe to meal plans, track attendance, view deliveries
- **Mess Owners**: Manage weekly menus, track subscriptions, view attendance, manage deliveries
- **Delivery Partners**: View and update assigned delivery statuses

## Tech Stack

- **Backend**: Node.js + Express.js (CommonJS), SQLite via better-sqlite3, JWT Auth
- **Frontend**: React 18 + Vite, React Router v6, Axios

## Setup

### Backend

    cd backend
    npm install
    npm start

Runs on port 5000.

### Frontend

    cd frontend
    npm install
    npm run dev

Runs on port 5173.

## API Endpoints

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `GET /api/subscriptions/messes` - List messes (public)
- `GET/POST /api/subscriptions` - Manage subscriptions
- `GET /api/menu/:mess_id` - Get menu
- `POST/PUT/DELETE /api/menu` - Manage menu (mess owner)
- `GET/POST /api/attendance` - Attendance records
- `GET/POST/PUT /api/delivery` - Delivery management