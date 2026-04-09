# 🎓 StudyHub

> **One College. One Platform. Smarter Learning.**

StudyHub is a **college-restricted academic collaboration platform** — only verified members of registered colleges can access it. It provides separate role-based dashboards for **Students** and **Teachers** with notes sharing, homework management, attendance tracking, and automated weekly email reports.

---

## 📁 Project Structure

```
studyhub/
├── backend/               # Node.js + Express + MongoDB API
│   ├── config/db.js
│   ├── controllers/       # authController, notesController, homeworkController,
│   │                      #   attendanceController, reportController
│   ├── middleware/        # authMiddleware (JWT), roleMiddleware (RBAC)
│   ├── models/            # User, College, Notes, Homework, Attendance, ActivityLog
│   ├── routes/            # authRoutes, notesRoutes, homeworkRoutes,
│   │                      #   attendanceRoutes, reportRoutes
│   ├── utils/             # emailService.js (Nodemailer), fileUpload.js (Cloudinary)
│   ├── server.js
│   ├── package.json
│   └── .env.example       # ← Copy to .env and fill in your values
│
└── mobile-app/            # React Native (Expo) App
    ├── App.js
    ├── app.json
    ├── navigation/AppNavigator.js
    ├── services/api.js
    ├── screens/           # Login, Register, StudentDashboard, TeacherDashboard,
    │                      #   Notes, Homework, Attendance, Profile
    ├── components/        # NoteCard, HomeworkCard, AttendanceTable
    └── package.json
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd studyhub/backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Open .env and fill in your MongoDB URI, JWT secret, Cloudinary keys, SMTP credentials

# Start dev server
npm run dev
# → http://localhost:5000
```

### 2. Mobile App Setup

```bash
cd studyhub/mobile-app

# Install dependencies
npm install

# Update the API base URL in services/api.js:
# const BASE_URL = 'http://<YOUR_LOCAL_IP>:5000/api';
# (Use your machine's LAN IP, not 'localhost', for physical devices)

# Start Expo
npm start
# Scan QR code with Expo Go app (iOS/Android) or press 'w' for web
```

---

## 🔐 Access Control

All registration requires an **official college email** that matches a domain registered in the **College** collection.

**Before allowing anyone to register**, seed a college:
```js
// Run in MongoDB shell or Compass
db.colleges.insertOne({
  collegeName: "ABC Engineering College",
  collegeDomain: "abccollege.edu",
  officialEmail: "principal@abccollege.edu"
})
```

Attempting registration with `@gmail.com` or any unregistered domain will return:
> *"This platform is restricted to verified members of registered colleges only."*

---

## 🌐 API Reference

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/api/auth/register` | No | Any | Register (college domain validated) |
| POST | `/api/auth/login`    | No | Any | Login → returns JWT |
| GET  | `/api/auth/me`       | ✅ | Any | Get own profile |
| GET  | `/api/notes`         | ✅ | Any | List notes (college-scoped) |
| POST | `/api/notes`         | ✅ | Any | Upload note file |
| DELETE | `/api/notes/:id`   | ✅ | Owner/Teacher | Delete note |
| GET  | `/api/homework`      | ✅ | Any | List homework |
| POST | `/api/homework`      | ✅ | Teacher | Create homework |
| POST | `/api/homework/:id/submit` | ✅ | Student | Submit homework |
| PUT  | `/api/homework/:id/feedback/:studentId` | ✅ | Teacher | Give feedback |
| POST | `/api/attendance`    | ✅ | Teacher | Mark attendance |
| GET  | `/api/attendance/summary` | ✅ | Any | Personal or class summary |
| GET  | `/api/attendance/report`  | ✅ | Teacher | Full report |
| GET  | `/api/report/stats`  | ✅ | Any | Dashboard stats |
| GET  | `/api/report/weekly` | ✅ | Teacher | Send weekly email report |

---

## 🔧 Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | JWT signing secret (use a long random string) |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `SMTP_HOST` | SMTP host (e.g. `smtp.gmail.com`) |
| `SMTP_PORT` | SMTP port (587 for TLS) |
| `SMTP_USER` | SMTP email user |
| `SMTP_PASS` | SMTP app password |
| `COLLEGE_OFFICIAL_EMAIL` | Recipient email for weekly reports |

---

## 🛡 Security Features

- ✅ Password hashing with **bcrypt** (12 salt rounds)
- ✅ **JWT** authentication on all protected routes
- ✅ **Role-based access control** (RBAC) via `requireRole` middleware
- ✅ College **domain validation** at registration
- ✅ File **type validation** (PDF, DOC, images only, max 20MB)
- ✅ All secrets in **environment variables**
- ✅ **Activity logging** for all key actions

---

## 📊 5-Phase Development Roadmap

| Phase | Focus | Status |
|-------|-------|--------|
| **Phase 1** | Backend setup, MongoDB, JWT auth | ✅ Complete |
| **Phase 2** | Student & Teacher dashboards, notes upload | ✅ Complete |
| **Phase 3** | Homework system, attendance, file storage | ✅ Complete |
| **Phase 4** | Email report automation, activity logging, security | ✅ Complete |
| **Phase 5** | UI polish, testing, deployment | 🔜 Next |

---

## 🚢 Deployment Guide

### Backend → [Railway](https://railway.app) or [Render](https://render.com)

1. Push `studyhub/backend/` to a GitHub repo
2. Create new project on Railway/Render → connect GitHub repo
3. Set all environment variables from `.env.example` in the platform dashboard
4. Set **Start Command**: `node server.js`
5. Note the deployed URL (e.g. `https://studyhub-api.railway.app`)

### Mobile App → [Expo EAS Build](https://expo.dev/eas)

```bash
# Install EAS CLI
npm install -g eas-cli
eas login

# Configure build
cd studyhub/mobile-app
eas build:configure

# Update API URL in services/api.js to your deployed backend URL

# Build for Android (.apk or .aab)
eas build --platform android --profile preview

# Build for iOS (requires Apple Developer account)
eas build --platform ios
```

---

## 🧩 Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile Frontend | React Native (Expo) |
| Backend | Node.js + Express |
| Database | MongoDB (Mongoose) |
| File Storage | Cloudinary |
| Email | Nodemailer (SMTP) |
| Auth | JWT + bcrypt |
| Navigation | React Navigation v6 |
| HTTP Client | Axios |

---

*Built with ❤️ for smarter college collaboration.*
