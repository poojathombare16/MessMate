# Mess Management System (MERN)

React (Vite) + Express + MongoDB. Light blue theme. This replaces the old Firebase/HTML version.

## Requirements
- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a MongoDB Atlas URI

## Setup
```bash
cd mess-management
npm run install-all        # installs root, server and client packages
```
Edit `server/.env` if needed (Atlas URI, JWT secret, admin code).

```bash
npm run seed               # optional: demo users + weekly menu
npm run dev                # starts server (5000) and client (5173)
```
Open http://localhost:5173

## Demo logins (after `npm run seed`)
| Role    | Email             | Password   |
|---------|-------------------|------------|
| Admin   | admin@mess.com    | admin123   |
| Student | student@mess.com  | student123 |

To register a new admin from the Login page use the admin code from `server/.env` (`ADMIN_CODE`).

## Features
- Register / login with JWT, student and admin roles
- Student: mark daily Breakfast / Lunch / Dinner, monthly summary, weekly menu, auto bill, complaint box
- Admin: stats overview, add/delete students, view attendance by date, manage menu, monthly bills for all students, update complaint status
- Meal rates and mess details: `server/config.js`

## Production
```bash
npm run build && npm start   # Express serves the built React app on port 5000
```

## Structure
```
server/  models, routes, middleware, seed.js, config.js
client/  src/pages (Home, Login, StudentDashboard, AdminDashboard), components, index.css
```
