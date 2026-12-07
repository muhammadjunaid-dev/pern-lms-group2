# ROADMAP.md — PERN Learning Management System (Group 2)

> **Execution Rule:** Complete tasks strictly in order. Do NOT move to the next task until the current task is tested and verified.

---

## Phase 1: Foundation, Database, Auth & Shared UI (Week 1)

### Task 1.1 — Project Boilerplate & Health Check (Lead: Junaid)

- Initialize `server/` with Express, `pg`, `cors`, `helmet`, `dotenv`, `express-validator`, `bcrypt`, `jsonwebtoken`, `nodemon`.
- Create `server/config/db.js` (Neon.tech PostgreSQL Pool with SSL).
- Create `server/middleware/errorMiddleware.js` and `server/middleware/validateMiddleware.js`.
- Create `server/server.js` with `GET /api/health` (runs `SELECT NOW()` to verify DB connection).
- Initialize `client/` with React (Vite) + Tailwind CSS + `react-router-dom`, `axios`, `lucide-react`, `react-hot-toast`.
- **Verify:** `GET /api/health` returns `{ "success": true }` and React dev server loads cleanly.

### Task 1.2 — Master PostgreSQL Schema (Lead: Junaid)

- Create `server/database/schema.sql` with all 7 tables (`users`, `courses`, `enrollments`, `lessons`, `lesson_progress`, `assignments`, `submissions`), foreign keys (`ON DELETE CASCADE`), `CHECK`, and `UNIQUE` constraints.
- Execute `schema.sql` in Neon.tech SQL Editor.
- **Verify:** All 7 tables exist in Neon.tech.

### Task 1.3 — Auth & RBAC Backend (Jawad)

- Create `server/middleware/authMiddleware.js` (`verifyToken` and `authorizeRole`).
- Create `server/controllers/authController.js` & `server/routes/authRoutes.js`:
  - `POST /api/auth/register` (bcrypt password hashing, default/selected role)
  - `POST /api/auth/login` (returns JWT + user profile)
  - `GET /api/auth/me` (protected, returns current user)
- **Verify:** Register, Login, and `/me` tested in Thunder Client.

### Task 1.4 — Shared UI Kit, Layout & Auth Frontend (Fahad & Jawad)

- Create `client/src/api/axios.js` (base URL + automatic JWT Bearer token interceptor).
- Create `client/src/components/ui/`: `Button.jsx`, `Input.jsx`, `Card.jsx`, `Modal.jsx`, `Badge.jsx`.
- Create `client/src/components/layout/`: `Navbar.jsx`, `Sidebar.jsx`, `ProtectedRoute.jsx`.
- Create `client/src/context/AuthContext.jsx` and `pages/auth/Login.jsx`, `pages/auth/Register.jsx`.
- **Verify:** User can register, login, persist session on refresh, and logout.

---

## Phase 2: Courses, Enrollment & Lessons (Week 2)

### Task 2.1 — Courses & Enrollment Backend (Maaz)

- Create `server/controllers/courseController.js` & `server/routes/courseRoutes.js`:
  - `GET /api/courses` (public/authenticated catalog with search & category filter)
  - `GET /api/courses/:id` (course details + instructor info + enrollment status)
  - `POST /api/courses` (instructor only)
  - `PUT /api/courses/:id` & `DELETE /api/courses/:id` (course owner instructor only)
  - `POST /api/courses/:id/enroll` (student only, prevents duplicate enrollment)
- **Verify:** Full CRUD + enrollment tested in Thunder Client.

### Task 2.2 — Courses & Enrollment Frontend (Maaz)

- Create `pages/courses/CourseCatalog.jsx`, `pages/courses/CourseDetail.jsx`, `pages/courses/CourseForm.jsx`.
- Students can browse, search, and enroll in courses. Instructors can create, edit, and delete their own courses.

### Task 2.3 — Lessons & Progress Backend (Junaid)

- Create `server/controllers/lessonController.js` & `server/routes/lessonRoutes.js`:
  - `GET /api/courses/:courseId/lessons` (ordered by `order_index`, includes student completion status)
  - `POST /api/courses/:courseId/lessons` (instructor only)
  - `PUT /api/lessons/:id` & `DELETE /api/lessons/:id` (instructor only)
  - `POST /api/lessons/:id/complete` (student toggles/marks lesson complete in `lesson_progress`)
- **Verify:** Lesson CRUD and completion tracking tested in Thunder Client.

### Task 2.4 — Lessons & Resources Frontend (Junaid)

- Create `pages/lessons/LessonViewer.jsx` (clean Coursera-style lesson list + content + resource links + "Mark as Complete" button).
- Create `pages/lessons/LessonForm.jsx` (instructor add/edit lesson modal or page).

---

## Phase 3: Assignments, Grading & Dashboards (Week 3)

### Task 3.1 — Assignments & Submissions Backend (Izaz)

- Create `server/controllers/assignmentController.js` & `server/routes/assignmentRoutes.js`:
  - `GET /api/courses/:courseId/assignments`
  - `POST /api/courses/:courseId/assignments` (instructor only)
  - `POST /api/assignments/:id/submit` (student submits `submission_url`, prevents duplicates)
  - `GET /api/assignments/:id/submissions` (instructor views all student submissions)
  - `PUT /api/submissions/:id/grade` (instructor assigns `grade` & `feedback`)
- **Verify:** Assignment creation, submission, and grading tested in Thunder Client.

### Task 3.2 — Assignments & Grading Frontend (Izaz)

- Create `pages/assignments/AssignmentList.jsx`, `SubmitModal.jsx`, and `GradingPanel.jsx`.

### Task 3.3 — Role-Based Dashboards & Analytics (Fahad)

- Create `server/controllers/dashboardController.js` & `server/routes/dashboardRoutes.js`:
  - `GET /api/dashboard/student` (enrolled courses, % lesson completion per course, upcoming assignments & grades)
  - `GET /api/dashboard/instructor` (created courses, total enrolled students, pending submissions to grade)
- Create `pages/dashboard/StudentDashboard.jsx` & `pages/dashboard/InstructorDashboard.jsx`.

---

## Phase 4: Integration, Polish, Deployment & Viva Prep (Week 4)

### Task 4.1 — End-to-End Testing & Bug Fixes (All)

- Test complete user journeys: Instructor creates course -> adds lessons -> creates assignment -> Student registers -> enrolls -> completes lessons -> submits assignment -> Instructor grades -> Student sees grade on Dashboard.
- Verify `npm run build` passes with 0 errors.

### Task 4.2 — Production Deployment (Lead: Junaid)

- Deploy `server/` to **Render.com** with Neon.tech `DATABASE_URL`, `JWT_SECRET`, and `CLIENT_URL`.
- Deploy `client/` to **Vercel** with `VITE_API_URL` pointing to Render backend.
- Verify live production URL works end-to-end.

### Task 4.3 — Final Documentation & Viva Prep (All)

- Update root `README.md` with live URLs, screenshots, setup steps, and team contributions.
- Ensure every member can explain their own module's SQL queries, API routes, and React components.
