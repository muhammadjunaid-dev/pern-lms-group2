# PERN Stack Learning Management System (LMS) — Group 2

A full-stack **Learning Management System (LMS)** built on the **PERN** stack (**P**ostgreSQL, **E**xpress.js, **R**eact, **N**ode.js) with **Role-Based Access Control (RBAC)** for **Students** and **Instructors**. Designed with raw parameterized SQL queries (no ORM), strict server-side ownership validation, and a clean academic UI.

---

## Key Features

- **Authentication & Role-Based Access Control (RBAC)**
  - Student and Instructor registration & login with `bcrypt` password hashing (10 salt rounds) and `HS256` JWT authentication (`24h` expiration).
  - Persistent user sessions via `/api/auth/me` and React `AuthContext` with automatic Bearer token attachment via Axios interceptors.
  - Route-level and API-level protection (`verifyToken` and `authorizeRole`) separating Student and Instructor capabilities.

- **Courses & Enrollments**
  - Browseable course catalog with live debounced search (`?search=`) and category filtering (`?category=`).
  - Full Instructor CRUD (`POST`, `PUT`, `DELETE`) with strict course ownership verification and enrolled student roster inspection.
  - One-click Student enrollment with duplicate-enrollment prevention (`UNIQUE (student_id, course_id)`).

- **Lessons & Progress Tracking**
  - Ordered course lessons (`order_index`) with rich text content and optional external resource links (`http`/`https`).
  - Instructor lesson management (add, edit, reorder, delete) inside owned courses.
  - Student lesson completion toggling persisted in `lesson_progress`, with real-time course completion percentage and progress bar updates.
  - Locked lesson access for unenrolled students.

- **Assignments, Submissions & Grading**
  - Instructor assignment creation, editing, and deletion with optional deadlines (`due_date`).
  - Student submission modal for submitting or updating assignment links (`http`/`https`), automatically locked once graded.
  - Instructor grading panel to review all student submissions and save numeric grades (`0–100`) with written feedback.
  - Student status badges (`Not Submitted`, `Submitted`, `Graded: X/100`) and inline instructor feedback display.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Database** | PostgreSQL hosted on **Neon.tech** via `@neondatabase/serverless` & `ws` (routed over WebSocket / Port `443` to work on restricted university networks), plus `pg` |
| **Backend** | Node.js, Express.js (`v5`), `jsonwebtoken` (JWT), `bcrypt`, `express-validator`, `helmet`, `cors`, `dotenv`, `nodemon` |
| **Frontend** | React (`v19`), Vite (`v8`), Tailwind CSS (`v4`), `react-router-dom`, `axios`, `lucide-react`, `react-hot-toast` |
| **Deployment** | Neon.tech (PostgreSQL) · Render.com (Backend) · Vercel (Frontend) |

---

## Project Structure

```text
pern-lms-group2/
├── PROJECT_RULES.md                  # Team guardrails, ownership, and consistency locks
├── ROADMAP.md                        # Phased implementation roadmap
├── README.md
├── server/
│   ├── config/
│   │   └── db.js                     # Neon Serverless WebSocket PostgreSQL Pool
│   ├── controllers/
│   │   ├── assignmentController.js   # Course assignment CRUD & listing
│   │   ├── authController.js         # Register, login, and current user (/me)
│   │   ├── courseController.js       # Course catalog, CRUD, and ownership checks
│   │   ├── enrollmentController.js   # Student enrollment & roster queries
│   │   ├── lessonController.js       # Lesson CRUD & student progress tracking
│   │   └── submissionController.js   # Student submissions & instructor grading
│   ├── database/
│   │   └── schema.sql                # Master 7-table PostgreSQL relational schema
│   ├── middleware/
│   │   ├── authMiddleware.js         # verifyToken & authorizeRole
│   │   ├── errorMiddleware.js        # Centralized JSON error handler
│   │   └── validateMiddleware.js     # express-validator error formatter
│   ├── routes/
│   │   ├── assignmentRoutes.js
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── enrollmentRoutes.js
│   │   └── lessonRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js                     # Express app entry point & health check
└── client/
    ├── src/
    │   ├── api/
    │   │   └── axios.js              # Shared Axios instance with JWT interceptor
    │   ├── components/
    │   │   ├── assignments/          # AssignmentFormModal, AssignmentList, GradeSubmissionsModal, SubmissionModal
    │   │   ├── courses/              # courseConstants, CourseEditModal, CourseStudentsModal
    │   │   ├── layout/               # DashboardLayout, Navbar, Sidebar, ProtectedRoute
    │   │   ├── lessons/              # LessonFormModal, LessonList
    │   │   └── ui/                   # Locked UI kit: Badge, Button, Card, Input, Modal
    │   ├── context/
    │   │   └── AuthContext.jsx       # Global auth state & session persistence
    │   ├── pages/
    │   │   ├── auth/                 # Login.jsx, Register.jsx
    │   │   ├── courses/              # CourseCatalog.jsx, CourseDetail.jsx
    │   │   ├── instructor/           # CreateCourse.jsx, ManageCourses.jsx
    │   │   └── Dashboard.jsx         # Role-aware Student & Instructor dashboard
    │   ├── App.jsx                   # Router & protected route definitions
    │   ├── index.css                 # Tailwind CSS entry
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Local Setup Guide (for Teammates)

### Prerequisites
- **Node.js** `v20+` (tested on `v24.18.0`) and **npm**
- A **Neon.tech** PostgreSQL database

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd pern-lms-group2
```

### 2. Initialize the Database Schema
1. Open your project in the **Neon.tech SQL Editor**.
2. Copy and run the full contents of [`server/database/schema.sql`](server/database/schema.sql) to create all 7 tables (`users`, `courses`, `enrollments`, `lessons`, `lesson_progress`, `assignments`, `submissions`) and foreign-key indexes.

### 3. Configure & Run the Backend (`server/`)

```bash
cd server
npm install
```

Create a `server/.env` file based on [`server/.env.example`](server/.env.example):

```env
PORT=5000
DATABASE_URL=postgresql://user:password@your-neon-host.neon.tech/neondb?sslmode=require
JWT_SECRET=replace_with_a_cryptographically_random_secret
CLIENT_URL=http://localhost:5173
```

Start the backend development server:

```bash
npm run dev
```

Verify the server and database connection by visiting `http://127.0.0.1:5000/api/health` (should return `{ "success": true, ... }`).

### 4. Configure & Run the Frontend (`client/`)

Open a new terminal from the repository root:

```bash
cd client
npm install
```

Create a `client/.env` file based on [`client/.env.example`](client/.env.example):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## API Endpoints Reference

All API responses follow the locked envelope `{ "success": boolean, "message": string, "data": object | null }`. Protected routes require `Authorization: Bearer <token>`.

### Health & Authentication
| Method | Endpoint | Access / Required Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Verifies API and PostgreSQL connectivity (`SELECT NOW()`) |
| `POST` | `/api/auth/register` | Public | Register a new `student` or `instructor` account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + profile |
| `GET` | `/api/auth/me` | Authenticated (Any) | Return current authenticated user profile |

### Courses & Enrollments
| Method | Endpoint | Access / Required Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | Authenticated (Any) | List all courses with optional `?search=` and `?category=` filters |
| `GET` | `/api/courses/instructor/my-courses` | `instructor` | List courses created by the logged-in instructor |
| `GET` | `/api/courses/:id` | Authenticated (Any) | Get course details, `enrolled_count`, and `is_enrolled` flag |
| `POST` | `/api/courses` | `instructor` | Create a new course |
| `PUT` | `/api/courses/:id` | `instructor` (Owner) | Update course details |
| `DELETE` | `/api/courses/:id` | `instructor` (Owner) | Delete a course |
| `POST` | `/api/enrollments` | `student` | Enroll in a course (`{ course_id }`) |
| `GET` | `/api/enrollments/my-courses` | `student` | List courses the student is enrolled in |
| `GET` | `/api/enrollments/course/:courseId/students` | `instructor` (Owner) | List students enrolled in an owned course |

### Lessons & Progress Tracking
| Method | Endpoint | Access / Required Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses/:courseId/lessons` | `instructor` (Owner) or Enrolled `student` | Get ordered lessons (`order_index ASC`) and student progress summary |
| `POST` | `/api/courses/:courseId/lessons` | `instructor` (Owner) | Add a new lesson to a course |
| `PUT` | `/api/lessons/:id` | `instructor` (Owner) | Update an existing lesson |
| `DELETE` | `/api/lessons/:id` | `instructor` (Owner) | Delete a lesson |
| `POST` | `/api/lessons/:id/complete` | `student` (Enrolled) | Toggle lesson completion and return course completion percentage |

### Assignments, Submissions & Grading
| Method | Endpoint | Access / Required Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses/:courseId/assignments` | `instructor` (Owner) or Enrolled `student` | List assignments (with student submission/grade or instructor submission count) |
| `POST` | `/api/courses/:courseId/assignments` | `instructor` (Owner) | Create a new assignment |
| `PUT` | `/api/assignments/:id` | `instructor` (Owner) | Update an existing assignment |
| `DELETE` | `/api/assignments/:id` | `instructor` (Owner) | Delete an assignment |
| `POST` | `/api/assignments/:id/submit` | `student` (Enrolled) | Submit or update an ungraded `submission_url` |
| `GET` | `/api/assignments/:id/submissions` | `instructor` (Owner) | View all student submissions for an assignment |
| `PUT` | `/api/submissions/:id/grade` | `instructor` (Owner) | Assign numeric `grade` (`0–100`) and optional `feedback` |

---

## Live Demo

- **Live Frontend URL (Vercel):** `https://your-frontend-url.vercel.app` *(placeholder — update after deployment)*
- **Live Backend URL (Render):** `https://your-backend-url.onrender.com` *(placeholder — update after deployment)*

---

## Team — Group 2

| Member | Role / Module Ownership |
| :--- | :--- |
| **Muhammad Junaid** *(Team Lead)* | Setup/DevOps, Database Schema, Lessons & Progress Tracking |
| **Muhammad Jawad Khalid** | Authentication, RBAC & Core Security |
| **Maaz Bin Ayyub** | Courses & Enrollment |
| **Sayed Izaz Ali Shah** | Assignments, Submissions & Grading |
| **Fahad Maroof** | Dashboards, Progress & Shared UI Kit |
