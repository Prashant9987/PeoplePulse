# PeoplePulse (MERN)

An HR management app with separate backend and frontend.

- `backend/`: Node.js, Express, MongoDB (Mongoose), JWT authentication
- `frontend/`: React (Vite), React Router, plain CSS

## What you need
Node.js 18 or newer, and MongoDB running locally (or a free MongoDB Atlas connection string).

### Start MongoDB on Windows
The default `MONGO_URI` in `backend/.env.example` points to `127.0.0.1:27017`. If `npm run seed` reports `ECONNREFUSED`, MongoDB is not running at that address.

If MongoDB Community Server is installed as a Windows service, open PowerShell (as Administrator) and run:
```powershell
Start-Service MongoDB
Get-Service MongoDB
Test-NetConnection 127.0.0.1 -Port 27017
```
The connection test should show `TcpTestSucceeded: True`. If the `MongoDB` service is not found, install MongoDB Community Server and configure it to run as a service, or use MongoDB Atlas: put your Atlas connection string in `backend/.env` as `MONGO_URI=...`. Then rerun `npm run seed` from `backend`.

## Run it
**1. Backend**
```bash
cd backend
npm install
cp .env.example .env      # then edit JWT_SECRET (and MONGO_URI if you use Atlas)
npm run seed              # loads demo employees, candidates, leave requests and users
npm run dev               # API on http://localhost:5000
```

**2. Frontend** (in a second terminal)
```bash
cd frontend
npm install
npm run dev               # app on http://localhost:5173
```
In development Vite forwards `/api` to port 5000, so no extra setup is needed.

## Demo accounts (created by `npm run seed`)
| Role | Email | Password |
|---|---|---|
| HR Admin | admin@peoplepulse.demo | admin123 |
| Recruiter | hr@peoplepulse.demo | hr12345 |
| Employee | anita@peoplepulse.demo | emp12345 |

## Signup approval workflow
Signup submissions are saved as pending accounts and cannot log in until approved. Employee requests can be approved by an HR Admin or Recruiter; Recruiter and HR Admin requests are reviewed by an existing HR Admin. Use the **Signup approvals** section in the app. Recruiters can review employee requests, while HR Admins can review requests for every role. Approval is handled in the app; email notifications are not configured.

## API overview
All routes except signup, login and health need `Authorization: Bearer <token>`.

| Route | Who | What |
|---|---|---|
| `POST /api/auth/signup` | public | Creates an employee account. Needs an Employee ID that HR already added. The role is always `employee`. |
| `POST /api/auth/login`, `GET /api/auth/me` | any | Sign in, restore the session |
| `POST /api/auth/users` | admin | Create admin or recruiter accounts |
| `GET/POST/PUT/DELETE /api/employees` | admin | Employee CRUD, search (`q`) and filters (`department`, `status`) |
| `GET/POST /api/leaves`, `PATCH /api/leaves/:id/status` | admin, employee | Employees see and create their own. Admin approves or rejects. |
| `GET /api/attendance/me`, `POST /api/attendance/check-in`, `/check-out` | employee | Daily attendance |
| `GET /api/attendance/today` | admin | Everyone's attendance today |
| `GET/POST /api/candidates`, `PATCH /api/candidates/:id/stage` | admin, recruiter | Hiring pipeline |
| `GET /api/payroll` | admin, employee | Admin sees all. An employee sees only their own. |
| `GET /api/stats` | any | Dashboard numbers shaped by role |

## Good to know
- Payroll figures use a simple demo formula. No real payments or emails are sent, and the contact form on the home page does not send anything.
- "Late" means a check-in after 10:00 server time. Set the `TZ` environment variable on the server to match your office.
- Before deploying, set a long random `JWT_SECRET`, set `CLIENT_URL` to your site's address, and serve both over HTTPS.

## Not included yet
Onboarding, performance reviews, benefits, analytics charts, resume upload, interview scheduling, PDF and Excel export, and password reset by email. Payslips use the browser's print dialog ("Save as PDF").
