# PROJECT_RULES.md — PERN Learning Management System (Group 2)

> **CRITICAL INSTRUCTION FOR AI (ANTIGRAVITY) & TEAM MEMBERS:**
> Read this entire file before writing, editing, or deleting any code. Every line of code in this repository must strictly follow these rules.

---

## 1. AI Safety & Execution Guardrails

1. **One Task at a Time:** Execute ONLY the specific micro-task requested by the user from `ROADMAP.md`. Never jump ahead or build unrequested features.
2. **Plan Before Coding:** Before creating or modifying files, briefly state which files you will touch and why, then wait for confirmation if modifying existing shared files.
3. **Zero Destructive Edits:** Never delete, refactor, or overwrite working code belonging to another team member's module without explicit approval.
4. **No Hardcoded Secrets:** Never hardcode database URLs, JWT secrets, or API keys. Always use `process.env` (Backend) and `import.meta.env` (Frontend).
5. **Clean & Explainable Code:** Write modular, readable code with brief comments on complex SQL queries or logic so every student can easily explain their module during Viva.

---

## 2. Locked Tech Stack

- **Database:** PostgreSQL (Hosted on Neon.tech) using `pg` (`node-postgres`) driver. **NO ORM (no Prisma/Sequelize).**
- **Backend:** Node.js + Express.js + `bcrypt` + `jsonwebtoken` + `express-validator` + `helmet` + `cors` + `dotenv`.
- **Frontend:** React (Vite) + Tailwind CSS + `react-router-dom` + `axios` + `lucide-react` + `react-hot-toast`.
- **Deployment:** Neon.tech (DB) + Render.com (Backend) + Vercel (Frontend).

---

## 3. Repository Folder Structure

Do not deviate from this structure:

```text
pern-lms-group2/
├── PROJECT_RULES.md
├── ROADMAP.md
├── server/
│   ├── config/
│   │   └── db.js                 # PostgreSQL Pool connection
│   ├── database/
│   │   └── schema.sql            # Master relational schema (Lead only)
│   ├── middleware/
│   │   ├── authMiddleware.js     # verifyToken & authorizeRole
│   │   ├── errorMiddleware.js    # Centralized error handler
│   │   └── validateMiddleware.js # express-validator result handler
│   ├── controllers/
│   │   ├── authController.js     # Jawad
│   │   ├── courseController.js   # Maaz
│   │   ├── lessonController.js   # Junaid
│   │   ├── assignmentController.js # Izaz
│   │   └── dashboardController.js  # Fahad
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── lessonRoutes.js
│   │   ├── assignmentRoutes.js
│   │   └── dashboardRoutes.js
│   ├── server.js
│   └── .env                      # Ignored by Git
└── client/
    ├── src/
    │   ├── api/
    │   │   └── axios.js          # Shared Axios instance with JWT interceptor
    │   ├── context/
    │   │   └── AuthContext.jsx   # Global auth state (Jawad)
    │   ├── components/
    │   │   ├── ui/               # Locked reusable UI: Button, Input, Card, Modal, Badge (Fahad)
    │   │   ├── layout/           # Navbar, Sidebar, ProtectedRoute
    │   │   └── ...               # Feature-specific components
    │   ├── pages/
    │   │   ├── auth/             # Login, Register (Jawad)
    │   │   ├── courses/          # Catalog, CourseForm, CourseDetail (Maaz)
    │   │   ├── lessons/          # LessonViewer, LessonForm (Junaid)
    │   │   ├── assignments/      # AssignmentList, SubmitModal, GradingPanel (Izaz)
    │   │   └── dashboard/        # StudentDashboard, InstructorDashboard (Fahad)
    │   ├── App.jsx
    │   └── main.jsx
    └── .env                      # Ignored by Git
```

---

## 4. Team Ownership & Git Branch Rules

- **NEVER push directly to `main`.** All work must go through a Pull Request (PR) reviewed by the Team Lead (Junaid).
- **File Ownership:** Only edit files inside your assigned module. If a shared file (`server.js`, `App.jsx`) needs a route added, keep the edit minimal (1–2 lines).

| Member                     | Module                             | Git Branch                 | Owned Files                                                                                          |
| :------------------------- | :--------------------------------- | :------------------------- | :--------------------------------------------------------------------------------------------------- |
| **Muhammad Junaid (Lead)** | Lessons & Resources + Setup/DevOps | `feature/junaid-lessons`   | `lessonController`, `lessonRoutes`, `pages/lessons/`, `schema.sql`, `config/db.js`                   |
| **Muhammad Jawad Khalid**  | Auth, RBAC & Core Security         | `feature/jawad-auth`       | `authController`, `authRoutes`, `authMiddleware`, `AuthContext`, `pages/auth/`                       |
| **Maaz Bin Ayyub**         | Courses & Enrollment               | `feature/maaz-courses`     | `courseController`, `courseRoutes`, `pages/courses/`                                                 |
| **Sayed Izaz Ali Shah**    | Assignments & Grading              | `feature/izaz-assignments` | `assignmentController`, `assignmentRoutes`, `pages/assignments/`                                     |
| **Fahad Maroof**           | Dashboards, Progress & Shared UI   | `feature/fahad-dashboard`  | `dashboardController`, `dashboardRoutes`, `components/ui/`, `components/layout/`, `pages/dashboard/` |

---

## 5. The 3 Consistency Locks

### A. Database Lock (PostgreSQL)

- **Parameterized Queries ONLY:** Always use `$1, $2, ...` placeholders with `pool.query(sql, [params])`. String concatenation in SQL is strictly forbidden (prevents SQL Injection).
- **Schema Authority:** Only the Team Lead (Junaid) may modify `server/database/schema.sql`.
- **Core Tables (7):**
  1. `users` (`id`, `name`, `email` UNIQUE, `password_hash`, `role` CHECK IN `('student', 'instructor')`, `created_at`)
  2. `courses` (`id`, `instructor_id` FK -> `users`, `title`, `description`, `category`, `created_at`)
  3. `enrollments` (`id`, `student_id` FK -> `users`, `course_id` FK -> `courses`, `enrolled_at`, UNIQUE(`student_id`, `course_id`))
  4. `lessons` (`id`, `course_id` FK -> `courses`, `title`, `content`, `resource_url`, `order_index`, `created_at`)
  5. `lesson_progress` (`student_id` FK -> `users`, `lesson_id` FK -> `lessons`, `completed` BOOLEAN DEFAULT FALSE, `completed_at`, PRIMARY KEY(`student_id`, `lesson_id`))
  6. `assignments` (`id`, `course_id` FK -> `courses`, `title`, `description`, `due_date`, `created_at`)
  7. `submissions` (`id`, `assignment_id` FK -> `assignments`, `student_id` FK -> `users`, `submission_url`, `grade`, `feedback`, `submitted_at`, UNIQUE(`assignment_id`, `student_id`))

### B. Backend API Lock (Express.js)

- **Standard JSON Response Format:** Every API endpoint MUST return this exact shape:
  ```json
  {
    "success": true,
    "message": "Clear human-readable message",
    "data": {}
  }
  ```
- **Error Handling:** Wrap every controller function in `try/catch` and pass errors to `next(err)` so the centralized `errorMiddleware.js` handles it cleanly without crashing the server.
- **Validation & Security:** Validate request bodies using `express-validator`. Protect private routes with `verifyToken` and instructor-only routes with `authorizeRole('instructor')`.

### C. Frontend UI Lock (React + Tailwind)

- **Design System:** Use a clean, modern academic theme:
  - Primary Color: `indigo-600` (hover: `indigo-700`)
  - Background: `slate-50` (cards: `bg-white border border-slate-200 rounded-xl shadow-sm`)
  - Text: `slate-900` (headings), `slate-600` (body)
  - Status Colors: `emerald-600` (success/completed), `amber-500` (pending), `rose-600` (error/delete)
- **Reuse Components:** Always import `Button`, `Input`, `Card`, `Modal`, and `Badge` from `src/components/ui/`. Do not write custom CSS files or inline styles.
- **API Calls:** Always use the shared `src/api/axios.js` instance (never raw `fetch`). Show loading states during requests and `react-hot-toast` notifications for success/error feedback.

---

## 6. Pre-PR Verification Checklist

Before opening a Pull Request to `main`, every member must verify:

1. `git pull origin main` merged into their feature branch with zero conflicts.
2. Frontend builds cleanly with `npm run build` (0 errors).
3. Backend endpoints tested in Thunder Client (both valid input `200/201` and invalid input `400/401`).
4. Only owned module files were modified.
