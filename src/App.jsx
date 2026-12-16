import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { LockerProvider } from './context/LockerContext';

// Common
import Header from './components/common/Header';
import Sidebar from './components/common/Sidebar';
import NotificationCenter from './components/common/NotificationCenter';

// Auth
import LoginPage from './components/auth/LoginPage';
import SignUpPage from './components/auth/SignUpPage';
import ForgotPasswordPage from './components/auth/ForgotPasswordPage';
import ResetPasswordPage from './components/auth/ResetPasswordPage';

// Student
import StudentDashboard from './components/student/StudentDashboard';
import StudentProfile from './components/student/StudentProfile';
import StudentMarks from './components/student/StudentMarks';
import StudentAnalytics from './components/student/StudentAnalytics';
import StudentAssignments from './components/student/StudentAssignments';
import StudentPlanner from './components/student/StudentPlanner';
import StudentTimetable from './components/student/StudentTimetable';
import FocusTimer from './components/student/FocusTimer';
import MyNotes from './components/student/MyNotes';
import StudentQuizzes from './components/student/StudentQuizzes';
import StudyMaterialStore from './components/student/StudyMaterialStore';

// Mentor
import TeacherDashboard from './components/teacher/TeacherDashboard';
import StudentProgress from './components/teacher/StudentProgress';
import TeacherStudentNotes from './components/teacher/TeacherStudentNotes';
import MentorProfile from './components/mentor/MentorProfile';
import MentorQuizzes from './components/mentor/MentorQuizzes';
import MentorAssignments from './components/mentor/MentorAssignments';
import MentorAttendance from './components/mentor/MentorAttendance';
import MentorAnnouncements from './components/mentor/MentorAnnouncements';
import MentorTimetable from './components/mentor/MentorTimetable';

// Parent
import ParentDashboard from './components/parent/ParentDashboard';
import ParentMarks from './components/parent/ParentMarks';
import ParentAttendance from './components/parent/ParentAttendance';
import ParentDiscipline from './components/parent/ParentDiscipline';
import ParentStudentDossier from './components/parent/ParentStudentDossier';
import ParentAssignments from './components/parent/ParentAssignments';
import ParentFees from './components/parent/ParentFees';
import ParentLeaveRequests from './components/parent/ParentLeaveRequests';
import ParentTimetable from './components/parent/ParentTimetable';

// 404
import NotFound from './pages/NotFound';

// Academic SVG Icons
import {
  DashboardIcon,
  ProfileIcon,
  MarksIcon,
  TimerIcon,
  NotesIcon,
  MenteeRosterIcon,
  AttendanceIcon,
  DisciplineAlertIcon,
  QuizIcon,
  LockerIcon,
  AssignmentIcon,
  AnalyticsIcon,
  PlannerIcon,
  NotificationIcon,
  TimetableIcon,
  FeeIcon,
  LeaveIcon,
} from './components/common/Icons';

// ─── Nav config per role ──────────────────────────────────────────────────────
const MENTOR_NAV = [
  { id: 'dashboard',     label: 'Dashboard',         icon: <DashboardIcon size={18} />,    path: '/mentor/dashboard'     },
  { id: 'profile',       label: 'Mentor Profile',    icon: <ProfileIcon size={18} />,      path: '/mentor/profile'       },
  { id: 'progress',      label: 'Mentee Analytics',  icon: <MenteeRosterIcon size={18} />, path: '/mentor/progress'      },
  { id: 'assignments',   label: 'Assignments',       icon: <AssignmentIcon size={18} />,   path: '/mentor/assignments'   },
  { id: 'attendance',    label: 'Attendance & Leave',icon: <AttendanceIcon size={18} />,   path: '/mentor/attendance'    },
  { id: 'quizzes',       label: 'Quiz Management',   icon: <QuizIcon size={18} />,         path: '/mentor/quizzes'       },
  { id: 'student-notes', label: 'Feedback & Notes',  icon: <NotesIcon size={18} />,        path: '/mentor/student-notes' },
  { id: 'announcements', label: 'Announcements',     icon: <NotificationIcon size={18} />, path: '/mentor/announcements' },
  { id: 'timetable',     label: 'Class Timetable',   icon: <TimetableIcon size={18} />,    path: '/mentor/timetable'     },
];

const NAV_CONFIG = {
  Student: [
    { id: 'dashboard',     label: 'Dashboard',     icon: <DashboardIcon size={18} />,    path: '/student/dashboard'     },
    { id: 'profile',       label: 'Profile',       icon: <ProfileIcon size={18} />,      path: '/student/profile'       },
    { id: 'analytics',     label: 'Analytics',     icon: <AnalyticsIcon size={18} />,    path: '/student/analytics'     },
    { id: 'marks',         label: 'My Marks',      icon: <MarksIcon size={18} />,        path: '/student/marks'         },
    { id: 'assignments',   label: 'Assignments',   icon: <AssignmentIcon size={18} />,   path: '/student/assignments'   },
    { id: 'quizzes',       label: 'Quizzes',       icon: <QuizIcon size={18} />,         path: '/student/quizzes'       },
    { id: 'planner',       label: 'Study Planner', icon: <PlannerIcon size={18} />,      path: '/student/planner'       },
    { id: 'materials',     label: 'Study Locker',  icon: <LockerIcon size={18} />,       path: '/student/materials'     },
    { id: 'timer',         label: 'Focus Timer',   icon: <TimerIcon size={18} />,        path: '/student/timer'         },
    { id: 'notes',         label: 'Notes',         icon: <NotesIcon size={18} />,        path: '/student/notes'         },
    { id: 'timetable',     label: 'Timetable',     icon: <TimetableIcon size={18} />,    path: '/student/timetable'     },
    { id: 'notifications', label: 'Notifications', icon: <NotificationIcon size={18} />, path: '/student/notifications' },
  ],
  Mentor: MENTOR_NAV,
  Teacher: MENTOR_NAV,
  Faculty: MENTOR_NAV,
  Parent: [
    { id: 'dashboard',     label: 'Dashboard',            icon: <DashboardIcon size={18} />,       path: '/parent/dashboard'     },
    { id: 'marks',         label: 'Progress Reports',     icon: <MarksIcon size={18} />,           path: '/parent/marks'         },
    { id: 'assignments',   label: 'Assignments',          icon: <AssignmentIcon size={18} />,      path: '/parent/assignments'   },
    { id: 'attendance',    label: 'Attendance & Classes', icon: <AttendanceIcon size={18} />,      path: '/parent/attendance'    },
    { id: 'fees',          label: 'Fee Management',       icon: <FeeIcon size={18} />,             path: '/parent/fees'          },
    { id: 'leave',         label: 'Leave Requests',       icon: <LeaveIcon size={18} />,           path: '/parent/leave'         },
    { id: 'timetable',     label: 'Timetable & Exams',    icon: <TimetableIcon size={18} />,       path: '/parent/timetable'     },
    { id: 'discipline',    label: 'Discipline & UMC',     icon: <DisciplineAlertIcon size={18} />, path: '/parent/discipline'    },
    { id: 'notifications', label: 'Notifications',        icon: <NotificationIcon size={18} />,    path: '/parent/notifications' },
    { id: 'profile',       label: 'Student Details',      icon: <ProfileIcon size={18} />,         path: '/parent/profile'       },
  ],
};

// ─── Default redirect after login ────────────────────────────────────────────
function getDashboardPath(role) {
  if (role === 'Student') return '/student/dashboard';
  if (role === 'Mentor' || role === 'Teacher' || role === 'Faculty') return '/mentor/dashboard';
  if (role === 'Parent') return '/parent/dashboard';
  return '/login';
}

function RoleRedirect() {
  const { currentUser, userRole, authLoading } = useAuth();
  if (authLoading) {
    return (
      <div className="login-container">
        <div className="login-card" style={{ textAlign: 'center' }}>
          <p>Restoring your StudySphere session...</p>
        </div>
      </div>
    );
  }
  if (!currentUser) return <Navigate to="/login" replace />;
  return <Navigate to={getDashboardPath(userRole)} replace />;
}

// ─── Role-Based Protected Route Wrapper ───────────────────────────────────────
export function ProtectedRoute({ children, allowedRoles = [] }) {
  const { currentUser, userRole, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="login-container">
        <div className="login-card" style={{ textAlign: 'center' }}>
          <p>Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    return <Navigate to={getDashboardPath(userRole)} replace />;
  }

  return children;
}

// ─── Shell layout (sidebar + header + content) ───────────────────────────────
function AppShell({ children, title }) {
  const { currentUser, userRole } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navItems = NAV_CONFIG[userRole] || NAV_CONFIG.Student || [];

  return (
    <div className="app-container">
      <Sidebar navItems={navItems} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-wrapper">
        <Header
          user={currentUser}
          title={title}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}

// ─── Route tree ──────────────────────────────────────────────────────────────
export function AppRoutes() {
  const { currentUser } = useAuth();

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={currentUser ? <RoleRedirect /> : <LoginPage />} />
      <Route path="/signup" element={currentUser ? <RoleRedirect /> : <SignUpPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Student Routes (Strictly Student Role) */}
      <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="🏠 Student Dashboard"><StudentDashboard user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="👤 Student Profile"><StudentProfile user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/student/analytics" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="📈 Academic Performance Analytics"><StudentAnalytics /></AppShell></ProtectedRoute>} />
      <Route path="/student/marks" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="📊 Semester Course Marks"><StudentMarks /></AppShell></ProtectedRoute>} />
      <Route path="/student/assignments" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="📑 Assignments & Submissions"><StudentAssignments user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/student/quizzes" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="📝 Quizzes & History"><StudentQuizzes user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/student/planner" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="📅 Daily & Weekly Study Planner"><StudentPlanner /></AppShell></ProtectedRoute>} />
      <Route path="/student/materials" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="📚 Study Locker & Resources"><StudyMaterialStore /></AppShell></ProtectedRoute>} />
      <Route path="/student/timer" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="⏱️ Pomodoro Focus Timer"><FocusTimer /></AppShell></ProtectedRoute>} />
      <Route path="/student/notes" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="📝 My Notes & Guidance"><MyNotes user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/student/timetable" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="🕒 Class Timetable & Exams"><StudentTimetable /></AppShell></ProtectedRoute>} />
      <Route path="/student/notifications" element={<ProtectedRoute allowedRoles={['Student']}><AppShell title="🔔 Notification Center"><NotificationCenter role="Student" /></AppShell></ProtectedRoute>} />

      {/* Mentor Routes (Strictly Mentor Role) */}
      <Route path="/mentor/dashboard" element={<ProtectedRoute allowedRoles={['Mentor']}><AppShell title="🏠 Mentor Dashboard"><TeacherDashboard user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/mentor/profile" element={<ProtectedRoute allowedRoles={['Mentor']}><AppShell title="👤 Mentor Profile"><MentorProfile user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/mentor/progress" element={<ProtectedRoute allowedRoles={['Mentor']}><AppShell title="📊 Mentee Analytics & Progress"><StudentProgress /></AppShell></ProtectedRoute>} />
      <Route path="/mentor/assignments" element={<ProtectedRoute allowedRoles={['Mentor']}><AppShell title="📑 Mentor Assignment Manager"><MentorAssignments user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/mentor/attendance" element={<ProtectedRoute allowedRoles={['Mentor']}><AppShell title="📅 Attendance & Leave Management"><MentorAttendance user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/mentor/quizzes" element={<ProtectedRoute allowedRoles={['Mentor']}><AppShell title="📝 Faculty Quiz Manager"><MentorQuizzes user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/mentor/student-notes" element={<ProtectedRoute allowedRoles={['Mentor']}><AppShell title="📋 Mentee Feedback & Remarks"><TeacherStudentNotes user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/mentor/announcements" element={<ProtectedRoute allowedRoles={['Mentor']}><AppShell title="📢 Announcements & Alerts"><MentorAnnouncements /></AppShell></ProtectedRoute>} />
      <Route path="/mentor/timetable" element={<ProtectedRoute allowedRoles={['Mentor']}><AppShell title="🕒 Class & Timetable Manager"><MentorTimetable user={currentUser} /></AppShell></ProtectedRoute>} />

      {/* Backwards-compatible aliases for /teacher/* */}
      <Route path="/teacher/dashboard" element={<Navigate to="/mentor/dashboard" replace />} />
      <Route path="/teacher/profile" element={<Navigate to="/mentor/profile" replace />} />
      <Route path="/teacher/progress" element={<Navigate to="/mentor/progress" replace />} />
      <Route path="/teacher/quizzes" element={<Navigate to="/mentor/quizzes" replace />} />
      <Route path="/teacher/student-notes" element={<Navigate to="/mentor/student-notes" replace />} />

      {/* Parent Routes (Strictly Parent Role) */}
      <Route path="/parent/dashboard" element={<ProtectedRoute allowedRoles={['Parent']}><AppShell title="🏠 Parent Dashboard"><ParentDashboard user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/parent/marks" element={<ProtectedRoute allowedRoles={['Parent']}><AppShell title="📊 Child's Progress Reports"><ParentMarks /></AppShell></ProtectedRoute>} />
      <Route path="/parent/assignments" element={<ProtectedRoute allowedRoles={['Parent']}><AppShell title="📑 Assignment & Homework Tracking"><ParentAssignments /></AppShell></ProtectedRoute>} />
      <Route path="/parent/attendance" element={<ProtectedRoute allowedRoles={['Parent']}><AppShell title="📅 Attendance & Classes"><ParentAttendance /></AppShell></ProtectedRoute>} />
      <Route path="/parent/fees" element={<ProtectedRoute allowedRoles={['Parent']}><AppShell title="💳 Fee Management & Receipts"><ParentFees /></AppShell></ProtectedRoute>} />
      <Route path="/parent/leave" element={<ProtectedRoute allowedRoles={['Parent']}><AppShell title="📝 Leave Request Management"><ParentLeaveRequests user={currentUser} /></AppShell></ProtectedRoute>} />
      <Route path="/parent/timetable" element={<ProtectedRoute allowedRoles={['Parent']}><AppShell title="🕒 Timetable & Exam Schedule"><ParentTimetable /></AppShell></ProtectedRoute>} />
      <Route path="/parent/discipline" element={<ProtectedRoute allowedRoles={['Parent']}><AppShell title="⚖️ Disciplinary Actions & UMC"><ParentDiscipline /></AppShell></ProtectedRoute>} />
      <Route path="/parent/notifications" element={<ProtectedRoute allowedRoles={['Parent']}><AppShell title="🔔 Parent Alerts & Notifications"><NotificationCenter role="Parent" /></AppShell></ProtectedRoute>} />
      <Route path="/parent/profile" element={<ProtectedRoute allowedRoles={['Parent']}><AppShell title="👤 Comprehensive Student Dossier"><ParentStudentDossier /></AppShell></ProtectedRoute>} />

      {/* Root redirect & 404 */}
      <Route path="/" element={<RoleRedirect />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

// ─── Root export ──────────────────────────────────────────────────────────────
function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <LockerProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </LockerProvider>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
