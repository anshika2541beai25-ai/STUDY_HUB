# StudySphere – Viva & Project Architecture Guide

This guide explains how **StudySphere** is organized so all 4 team members can confidently understand, modify, and explain their modules during the Front End Engineering-II evaluation and viva.

---

## 1. Tech Stack & Architecture
- **Frontend:** React 18 + Vite (`src/App.jsx`, `src/index.css`)
- **Routing:** `react-router-dom` v7 (`BrowserRouter`, `Routes`, `Route`, `Navigate`)
- **State Management:** React Context API:
  - `AuthContext` (`src/context/AuthContext.jsx`) – Authentication, sessions, role checks, password reset, profile updates.
  - `DataContext` (`src/context/DataContext.jsx`) – Shared academic data across Student, Mentor, and Parent dashboards (assignments, marks, attendance, quizzes, notes, timetables, fees, leave requests, notifications).
  - `LockerContext` (`src/context/LockerContext.jsx`) – Study Locker cart/saved items.
- **Backend / Database:** Supabase (`src/lib/supabaseClient.js` + `supabase/schema.sql`) with Row Level Security (RLS) and Storage bucket `assignments`.
  - When `.env` is configured (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`), auth & storage connect to Supabase.
  - When `.env` is not configured, the app automatically runs in **Local Demo Mode** using `localStorage` so every feature works offline without crashing.
- **Testing:** Vitest + React Testing Library (`src/test/StudySphere.test.jsx`).

---

## 2. Team Member 1 – Student Section (`src/components/student/`)
- **`StudentDashboard.jsx`**: Displays daily tasks, Scholar XP level, quick focus sprint, mentor guidance, active quizzes, and quick action links.
- **`StudentAnalytics.jsx` & `StudentMarks.jsx`**: Uses `SimpleBarChart` and `SimpleTrendChart` (`src/components/common/SimpleCharts.jsx`) to display subject-wise marks, strong/weak subjects, attendance %, quiz average, and semester-wise improvement trends.
- **`StudentAssignments.jsx`**: Displays mentor assignments, supports filtering (`All`, `Pending`, `Completed`), validates `.pdf`/`.doc`/`.docx` uploads, uploads to Supabase Storage (or demo store), and shows mentor marks & feedback.
- **`StudentPlanner.jsx`**: Daily & weekly study plans with subject goals, deadlines, reminders, and completion tracking.
- **`MyNotes.jsx`**: Two tabs—personal study notes (Create, Edit, Delete, Folder categories, Search, 600ms debounced **autosave**) and faculty mentor guidance notes.
- **`StudyMaterialStore.jsx`**: Course resource library + Study Locker cart + custom resource link creation & category filtering.
- **`FocusTimer.jsx`**: Pomodoro focus & break timer with customizable durations and logged session history/stats.
- **`StudentQuizzes.jsx`**: Timed quiz attempt interface + Quiz History & Solution Review tab.
- **`StudentTimetable.jsx`**: Live class schedule (synced from Mentor Timetable) and exam dates.
- **`NotificationCenter.jsx`**: Displays assignment, quiz, marks, feedback, and deadline notifications with "Mark Read".

---

## 3. Team Member 2 – Mentor Section (`src/components/mentor/` & `src/components/teacher/`)
- **`TeacherDashboard.jsx`**: Overview of assigned mentees, coursework completion, batch scores, pending submissions, pending leave requests, and mentees needing support.
- **`MentorAssignments.jsx`**: Create assignments with deadlines & reference URLs, view student submissions, and enter marks + feedback (`gradeAssignmentSubmission`).
- **`StudentProgress.jsx`**: Searchable, sortable, paginated mentee table + per-student Performance Analytics inspector (charts, strong/weak subjects, and live mark updates).
- **`MentorAttendance.jsx`**: Mark Present/Absent attendance (`markAttendanceRecord`, which recalculates student & parent attendance percentages), view monthly/subject report, highlight <75% shortage risks, and Approve/Reject parent leave requests.
- **`TeacherStudentNotes.jsx`**: Publish academic feedback & improvement suggestions (`addMentorFeedback`), saved in feedback history.
- **`MentorAnnouncements.jsx`**: Broadcast announcements to Students, Parents, or All users into the Notification Center.
- **`MentorTimetable.jsx`**: Add, edit, and delete class schedules (`saveTimetableEntry`, `deleteTimetableEntry`), reflected immediately for Students and Parents.
- **`MentorQuizzes.jsx`**: Create multi-question quizzes (`saveQuiz`) and inspect student submissions.

---

## 4. Team Member 3 – Parent Section (`src/components/parent/`)
- **`ParentDashboard.jsx`**: Shows critical attendance/UMC alerts, linked child summary, quick cards for Marks, Homework, Fees, Leave Requests, Timetable, and read-only Mentor Guidance feed.
- **`ParentMarks.jsx`**: Read-only Academic Progress Report with subject-wise chart, semester-wise SGPA/percentage trend chart, strong/weak subjects, and marks breakdown.
- **`ParentAssignments.jsx`**: Read-only tracker for child's pending, submitted, and graded assignments with mentor marks & feedback.
- **`ParentAttendance.jsx`**: Live subject-wise & lecture-by-lecture attendance synced with Mentor updates.
- **`ParentFees.jsx`**: Total, paid, and pending fee summary, payment status, and downloadable/printable fee receipts.
- **`ParentLeaveRequests.jsx`**: Submit dated leave requests with reason validation and track Pending/Approved/Rejected status.
- **`ParentTimetable.jsx`**: Weekly class timetable and upcoming semester exam schedule.
- **`ParentDiscipline.jsx` & `ParentStudentDossier.jsx`**: UMC case portal (with printable order notice), 360-degree student dossier, and password change option.

---

## 5. Team Member 4 – Auth, Security, Backend & Integration
- **`src/context/AuthContext.jsx`**:
  - `register`, `login`, `logout`, `sendPasswordReset`, `updateUserPassword`, `updateProfile`.
  - Enforces strict role verification during login.
- **`src/App.jsx` (`ProtectedRoute`)**:
  - Checks `currentUser` and `allowedRoles` so Students, Mentors, and Parents can only access their own role routes.
- **`supabase/schema.sql`**:
  - Relational PostgreSQL schema with Primary Keys, Foreign Keys, `created_at`/`updated_at` timestamps, Storage bucket `assignments`, and Row Level Security (RLS) policies.
- **Environment Setup (`.env.example`)**:
  - Copy `.env.example` to `.env` and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never place `service_role` keys in frontend files.

---

## 6. Demo Login Credentials (Local Demo Mode)
- **Student:** `aarav@studysphere.edu` / `password123`
- **Mentor:** `ramesh@studysphere.edu` / `password123`
- **Parent:** `rajesh@studysphere.edu` / `password123`

---

## 7. Commands
- Run dev server: `npm run dev`
- Run tests: `npm test`
- Build for production: `npm run build`
