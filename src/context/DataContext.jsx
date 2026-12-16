import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';
import * as db from '../services/supabaseService';
import {
  DEMO_STUDENTS_PROGRESS,
  DEMO_STUDENT_MARKS,
  INITIAL_SEMESTER_HISTORY,
  INITIAL_ASSIGNMENTS,
  INITIAL_ASSIGNMENT_SUBMISSIONS,
  INITIAL_COLLEGE_QUIZZES,
  INITIAL_QUIZ_SUBMISSIONS,
  INITIAL_STUDY_PLANS,
  INITIAL_PERSONAL_NOTES,
  INITIAL_FOCUS_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_TEACHER_FEEDBACK,
  INITIAL_TIMETABLE,
  INITIAL_EXAM_SCHEDULES,
  INITIAL_FEE_RECORDS,
  INITIAL_LEAVE_REQUESTS,
  STUDENT_ATTENDANCE_SUMMARY,
  STUDENT_SUBJECT_ATTENDANCE,
  STUDENT_RECENT_ATTENDANCE_LOG,
  STUDENT_UMC_DISCIPLINE_RECORDS,
  STUDENT_COMPREHENSIVE_DOSSIER,
} from '../data/mockData';

const DataContext = createContext(null);

const STORAGE_KEYS = {
  studentsProgress: 'studysphere_students_progress',
  marksByStudent: 'studysphere_marks_by_student',
  assignments: 'studysphere_assignments',
  assignmentSubmissions: 'studysphere_assignment_submissions',
  quizzes: 'studysphere_quizzes',
  quizSubmissions: 'studysphere_quiz_submissions',
  studyPlans: 'studysphere_study_plans',
  personalNotes: 'studysphere_personal_notes',
  mentorNotes: 'studysphere_mentor_notes',
  focusHistory: 'studysphere_focus_history',
  notifications: 'studysphere_notifications',
  timetable: 'studysphere_timetable',
  examSchedules: 'studysphere_exam_schedules',
  feesByStudent: 'studysphere_fees_by_student',
  leaveRequests: 'studysphere_leave_requests',
  attendanceByStudent: 'studysphere_attendance_by_student',
  customResources: 'studysphere_custom_resources',
};

const DEFAULT_MARKS_BY_STUDENT = {
  STU2026: DEMO_STUDENT_MARKS,
  STU2027: [
    { id: 1, subject: 'FEE (Electrical Eng.)', obtained: 84, total: 100 },
    { id: 2, subject: 'Applied Statistics', obtained: 88, total: 100 },
    { id: 3, subject: 'OOPS in Java', obtained: 82, total: 100 },
    { id: 4, subject: 'DBMS & SQL', obtained: 85, total: 100 },
    { id: 5, subject: 'Coursera NPTEL Elective', obtained: 86, total: 100 },
  ],
  STU2028: [
    { id: 1, subject: 'FEE (Electrical Eng.)', obtained: 58, total: 100 },
    { id: 2, subject: 'Applied Statistics', obtained: 54, total: 100 },
    { id: 3, subject: 'OOPS in Java', obtained: 61, total: 100 },
    { id: 4, subject: 'DBMS & SQL', obtained: 60, total: 100 },
    { id: 5, subject: 'Coursera NPTEL Elective', obtained: 59, total: 100 },
  ],
};

const DEFAULT_ATTENDANCE_BY_STUDENT = {
  STU2026: {
    summary: STUDENT_ATTENDANCE_SUMMARY,
    subjects: STUDENT_SUBJECT_ATTENDANCE,
    log: STUDENT_RECENT_ATTENDANCE_LOG,
  },
  STU2027: {
    summary: {
      totalConducted: 180,
      totalAttended: 156,
      totalAbsent: 24,
      overallPercentage: 86.7,
      minimumRequired: 75.0,
      shortageCount: 0,
      status: 'Good',
      lastUpdated: '18 Oct 2026',
    },
    subjects: STUDENT_SUBJECT_ATTENDANCE.map((s) => ({
      ...s,
      conducted: 30,
      attended: 26,
      absent: 4,
      percentage: 86.7,
      status: 'Good',
      requiredClassesToReach75: 0,
      allowBunk: 4,
    })),
    log: [],
  },
  STU2028: {
    summary: {
      totalConducted: 180,
      totalAttended: 115,
      totalAbsent: 65,
      overallPercentage: 63.9,
      minimumRequired: 75.0,
      shortageCount: 15,
      status: 'Critical Shortage',
      lastUpdated: '18 Oct 2026',
    },
    subjects: STUDENT_SUBJECT_ATTENDANCE.map((s) => ({
      ...s,
      conducted: 30,
      attended: 19,
      absent: 11,
      percentage: 63.3,
      status: 'Shortage Warning',
      requiredClassesToReach75: 8,
      allowBunk: 0,
    })),
    log: [],
  },
};

function createStarterMarks() {
  return [
    { id: 1, subject: 'FEE (Electrical Eng.)', obtained: 75, total: 100 },
    { id: 2, subject: 'Applied Statistics', obtained: 78, total: 100 },
    { id: 3, subject: 'OOPS in Java', obtained: 80, total: 100 },
    { id: 4, subject: 'DBMS & SQL', obtained: 82, total: 100 },
  ];
}

function createStarterAttendance() {
  return {
    summary: {
      totalConducted: 20,
      totalAttended: 17,
      totalAbsent: 3,
      overallPercentage: 85.0,
      minimumRequired: 75.0,
      shortageCount: 0,
      status: 'Good',
      lastUpdated: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    },
    subjects: STUDENT_SUBJECT_ATTENDANCE.slice(0, 4).map((s) => ({
      ...s,
      conducted: 5,
      attended: 4,
      absent: 1,
      percentage: 80.0,
      status: 'Good',
      requiredClassesToReach75: 0,
      allowBunk: 1,
    })),
    log: [],
  };
}

function buildAttendanceSummaryFromRows(rows) {
  if (!rows || rows.length === 0) {
    return {
      summary: {
        totalConducted: 0,
        totalAttended: 0,
        totalAbsent: 0,
        overallPercentage: 0,
        minimumRequired: 75.0,
        shortageCount: 0,
        status: 'No Classes Recorded',
        lastUpdated: '-',
      },
      subjects: [],
      log: [],
    };
  }

  const totalConducted = rows.length;
  const totalAttended = rows.filter((r) => r.status === 'Present').length;
  const overallPercentage = Number(((totalAttended / totalConducted) * 100).toFixed(1));

  // Group by subject
  const subjectMap = {};
  rows.forEach((r) => {
    if (!subjectMap[r.subject]) {
      subjectMap[r.subject] = {
        id: r.subject,
        code: r.subject_code || 'COURSE',
        subject: r.subject,
        faculty: 'Faculty Mentor',
        conducted: 0,
        attended: 0,
        absent: 0,
      };
    }
    subjectMap[r.subject].conducted += 1;
    if (r.status === 'Present') subjectMap[r.subject].attended += 1;
    else subjectMap[r.subject].absent += 1;
  });

  const subjects = Object.values(subjectMap).map((s) => {
    const pct = Number(((s.attended / s.conducted) * 100).toFixed(1));
    return {
      ...s,
      percentage: pct,
      status: pct < 75 ? 'Shortage Warning' : 'Good',
      requiredClassesToReach75: pct < 75 ? Math.max(1, Math.ceil(3 * s.conducted - 4 * s.attended)) : 0,
      allowBunk: pct >= 75 ? Math.max(0, Math.floor((s.attended - 0.75 * s.conducted) / 0.75)) : 0,
    };
  });

  const log = rows.map((r) => ({
    id: r.id,
    studentId: r.students?.student_id || '',
    date: r.class_date,
    time: r.time_slot || '09:00 AM',
    subject: r.subject,
    faculty: 'Faculty Mentor',
    status: r.status,
    room: r.room || 'LH-201',
    remarks: r.remarks || '',
  }));

  return {
    summary: {
      totalConducted,
      totalAttended,
      totalAbsent: totalConducted - totalAttended,
      overallPercentage,
      minimumRequired: 75.0,
      shortageCount: overallPercentage < 75 ? Math.max(1, Math.ceil(3 * totalConducted - 4 * totalAttended)) : 0,
      status: overallPercentage < 75 ? 'Critical Shortage' : 'Good',
      lastUpdated: rows[0]?.class_date || '-',
    },
    subjects,
    log,
  };
}

function mapAssignmentRow(a) {
  return {
    id: a.id,
    title: a.title,
    subject: a.subject,
    description: a.description,
    targetGroup: a.target_group || 'All Students',
    dueDate: a.due_date,
    maxMarks: a.max_marks || 100,
    resourceUrl: a.resource_url || '',
    mentorName: 'Faculty Mentor',
    createdAt: a.created_at ? String(a.created_at).split('T')[0] : '',
  };
}

function mapSubmissionRow(s, fallbackStudentId = '', fallbackStudentName = '') {
  return {
    id: s.id,
    assignmentId: s.assignment_id,
    studentId: s.students?.student_id || fallbackStudentId,
    studentName: s.students?.full_name || fallbackStudentName || 'Student',
    studentRoll: s.students?.roll_number || fallbackStudentId,
    fileName: s.file_name,
    fileType: s.file_type,
    fileUrl: s.file_url,
    studentNotes: s.student_notes || '',
    status: s.status,
    marksObtained: s.marks_obtained !== null ? Number(s.marks_obtained) : null,
    mentorFeedback: s.mentor_feedback || '',
    submittedAt: s.submitted_at ? new Date(s.submitted_at).toLocaleString() : '',
    reviewedAt: s.reviewed_at ? new Date(s.reviewed_at).toLocaleString() : null,
  };
}

function mapQuizRow(q) {
  return {
    id: q.id,
    title: q.title,
    subject: q.subject,
    description: q.description || '',
    targetAudience: q.target_audience || 'All Students',
    durationMinutes: q.duration_minutes || 15,
    totalMarks: q.total_marks || 20,
    dueDate: q.due_date,
    status: q.status || 'Published',
    questions: Array.isArray(q.questions) ? q.questions : [],
    mentorName: 'Faculty Mentor',
    createdAt: q.created_at ? String(q.created_at).split('T')[0] : '',
  };
}

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Could not save to localStorage:', err);
  }
}


export function DataProvider({ children }) {
  const { currentUser, userRole, linkedStudent, studentsDirectory } = useAuth();

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(() => new Date().toLocaleTimeString());

  const activeStudentId = useMemo(() => {
    if (userRole === 'Student') return currentUser?.studentId || currentUser?.id || 'STU2026';
    if (userRole === 'Parent') return linkedStudent?.studentId || null;
    return 'STU2026';
  }, [userRole, currentUser, linkedStudent]);

  // Core shared state (when Supabase is configured, starts empty and loads from DB!)
  const [studentsProgress, setStudentsProgress] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.studentsProgress, DEMO_STUDENTS_PROGRESS)
  );
  const [marksByStudent, setMarksByStudent] = useState(() =>
    isSupabaseConfigured ? {} : readLocal(STORAGE_KEYS.marksByStudent, DEFAULT_MARKS_BY_STUDENT)
  );
  const [attendanceByStudent, setAttendanceByStudent] = useState(() =>
    isSupabaseConfigured ? {} : readLocal(STORAGE_KEYS.attendanceByStudent, DEFAULT_ATTENDANCE_BY_STUDENT)
  );
  const [assignments, setAssignments] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.assignments, INITIAL_ASSIGNMENTS)
  );
  const [assignmentSubmissions, setAssignmentSubmissions] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.assignmentSubmissions, INITIAL_ASSIGNMENT_SUBMISSIONS)
  );
  const [quizzes, setQuizzes] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.quizzes, INITIAL_COLLEGE_QUIZZES)
  );
  const [quizSubmissions, setQuizSubmissions] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.quizSubmissions, INITIAL_QUIZ_SUBMISSIONS)
  );
  const [studyPlans, setStudyPlans] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.studyPlans, INITIAL_STUDY_PLANS)
  );
  const [personalNotes, setPersonalNotes] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.personalNotes, INITIAL_PERSONAL_NOTES)
  );
  const [focusHistory, setFocusHistory] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.focusHistory, INITIAL_FOCUS_HISTORY)
  );
  const [customResources, setCustomResources] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.customResources, [])
  );
  const [mentorFeedback, setMentorFeedback] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.mentorNotes, INITIAL_TEACHER_FEEDBACK)
  );
  const [notifications, setNotifications] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [timetable, setTimetable] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.timetable, INITIAL_TIMETABLE)
  );
  const [examSchedules, setExamSchedules] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.examSchedules, INITIAL_EXAM_SCHEDULES)
  );
  const [feesByStudent, setFeesByStudent] = useState(() =>
    isSupabaseConfigured ? {} : readLocal(STORAGE_KEYS.feesByStudent, { STU2026: INITIAL_FEE_RECORDS })
  );
  const [leaveRequests, setLeaveRequests] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.leaveRequests, INITIAL_LEAVE_REQUESTS)
  );
  const [disciplineByStudent, setDisciplineByStudent] = useState(() =>
    isSupabaseConfigured ? {} : { STU2026: STUDENT_UMC_DISCIPLINE_RECORDS }
  );

  // Local Demo Mode: sync newly registered students into Mentor cohort
  useEffect(() => {
    if (isSupabaseConfigured || !studentsDirectory || studentsDirectory.length === 0) return;

    setStudentsProgress((prev) => {
      const next = [...prev];
      let changed = false;
      studentsDirectory.forEach((stu) => {
        if (!next.some((p) => p.id.toUpperCase() === stu.studentId.toUpperCase())) {
          next.push({
            id: stu.studentId,
            name: stu.fullName,
            roll: stu.roll || stu.studentId,
            completion: 75,
            score: 79,
            status: 'On track',
            attendance: 85.0,
            hasUMC: false,
            department: stu.department,
            semester: stu.semester,
          });
          changed = true;
        }
      });
      return changed ? next : prev;
    });

    setMarksByStudent((prev) => {
      const next = { ...prev };
      let changed = false;
      studentsDirectory.forEach((stu) => {
        if (!next[stu.studentId]) {
          next[stu.studentId] = createStarterMarks();
          changed = true;
        }
      });
      return changed ? next : prev;
    });

    setAttendanceByStudent((prev) => {
      const next = { ...prev };
      let changed = false;
      studentsDirectory.forEach((stu) => {
        if (!next[stu.studentId]) {
          next[stu.studentId] = createStarterAttendance();
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [studentsDirectory]);

  // Persist to localStorage only in Local Demo Mode
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.studentsProgress, studentsProgress); }, [studentsProgress]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.marksByStudent, marksByStudent); }, [marksByStudent]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.attendanceByStudent, attendanceByStudent); }, [attendanceByStudent]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.assignments, assignments); }, [assignments]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.assignmentSubmissions, assignmentSubmissions); }, [assignmentSubmissions]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.quizzes, quizzes); }, [quizzes]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.quizSubmissions, quizSubmissions); }, [quizSubmissions]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.studyPlans, studyPlans); }, [studyPlans]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.personalNotes, personalNotes); }, [personalNotes]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.mentorNotes, mentorFeedback); }, [mentorFeedback]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.focusHistory, focusHistory); }, [focusHistory]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.notifications, notifications); }, [notifications]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.timetable, timetable); }, [timetable]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.feesByStudent, feesByStudent); }, [feesByStudent]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.leaveRequests, leaveRequests); }, [leaveRequests]);
  useEffect(() => { if (!isSupabaseConfigured) writeLocal(STORAGE_KEYS.customResources, customResources); }, [customResources]);

  // ─── SUPABASE DYNAMIC LOADERS (STUDENT, MENTOR, PARENT) ────────────────────
  const loadStudentDataFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !currentUser?.studentRecordId) return;
    setLoading(true);
    setApiError('');
    try {
      const sid = currentUser.studentRecordId;
      const code = currentUser.studentId || currentUser.id;
      const [
        marksRows, attRows, assignRows, subRows, quizRows, qSubRows,
        noteRows, planRows, resRows, focusRows, notifRows, fbRows, ttRows, examRows, feeRows, discRows,
      ] = await Promise.all([
        db.fetchMarksFromDb(sid),
        db.fetchAttendanceFromDb(sid),
        db.fetchAssignmentsFromDb(),
        db.fetchSubmissionsFromDb(sid),
        db.fetchQuizzesFromDb(),
        db.fetchQuizSubmissionsFromDb(sid),
        db.fetchPersonalNotesFromDb(sid),
        db.fetchStudyPlansFromDb(sid),
        db.fetchStudyResourcesFromDb(),
        db.fetchFocusSessionsFromDb(sid),
        db.fetchNotificationsFromDb(),
        db.fetchMentorFeedbackFromDb(),
        db.fetchTimetableFromDb(),
        db.fetchExamSchedulesFromDb(),
        db.fetchFeesFromDb(sid),
        db.fetchDisciplineFromDb(sid),
      ]);

      setMarksByStudent((prev) => ({
        ...prev,
        [code]: marksRows.map((m) => ({
          id: m.id,
          subject: m.subject,
          semester: m.semester || 'Sem 6',
          obtained: Number(m.obtained_marks),
          total: Number(m.total_marks),
        })),
      }));

      setAttendanceByStudent((prev) => ({
        ...prev,
        [code]: buildAttendanceSummaryFromRows(attRows),
      }));

      setAssignments(assignRows.map(mapAssignmentRow));
      setAssignmentSubmissions(subRows.map((s) => mapSubmissionRow(s, code, currentUser.name)));
      setQuizzes(quizRows.map(mapQuizRow));
      setQuizSubmissions(
        qSubRows.map((qs) => ({
          quizId: qs.quiz_id,
          studentId: code,
          studentName: currentUser.name,
          score: Number(qs.score),
          totalMarks: Number(qs.total_marks),
          percentage: qs.percentage,
          answers: qs.answers || {},
          timeTakenSeconds: qs.time_taken_seconds || 0,
          submittedAt: new Date(qs.submitted_at).toLocaleString(),
        }))
      );
      setPersonalNotes(
        noteRows.map((n) => ({
          id: n.id,
          title: n.title,
          category: n.category,
          content: n.content,
          updatedAt: new Date(n.updated_at).toLocaleString(),
        }))
      );
      setStudyPlans(
        planRows.map((p) => ({
          id: p.id,
          title: p.title,
          subject: p.subject,
          planType: p.plan_type,
          dueDate: p.due_date || '',
          reminderTime: p.reminder_time || '',
          completed: p.completed,
        }))
      );
      setCustomResources(
        resRows.map((r) => ({
          id: r.id,
          title: r.title,
          subject: r.subject,
          type: r.category,
          fileSize: r.file_size || 'Link',
          resourceUrl: r.resource_url || '',
          downloads: r.downloads || 0,
          facultyTag: r.faculty_tag || 'Study Resource',
          description: r.description || '',
          isCustom: Boolean(r.student_id),
        }))
      );
      setFocusHistory(
        focusRows.map((f) => ({
          id: f.id,
          sessionType: f.session_type,
          durationMinutes: f.duration_minutes,
          label: f.session_type === 'focus' ? 'Focus Session' : 'Break',
          completedAt: new Date(f.completed_at).toLocaleString(),
        }))
      );
      setNotifications(
        notifRows.map((n) => ({
          id: n.id,
          targetRole: n.target_role,
          category: n.category,
          title: n.title,
          message: n.message,
          createdAt: new Date(n.created_at).toLocaleString(),
          isRead: n.is_read,
        }))
      );
      setMentorFeedback(
        fbRows.map((f) => ({
          id: f.id,
          studentName: f.student_name,
          subject: f.subject,
          text: f.feedback_text,
          suggestions: f.improvement_suggestions || '',
          mentorName: 'Faculty Mentor',
          date: String(f.created_at).split('T')[0],
        }))
      );
      setTimetable(
        ttRows.map((t) => ({
          id: t.id,
          subject: t.subject,
          subjectCode: t.subject_code || '',
          dayOfWeek: t.day_of_week,
          classDate: t.class_date || '',
          startTime: t.start_time,
          endTime: t.end_time,
          room: t.room,
          targetSection: t.target_section || 'CSE-A',
          mentorName: 'Faculty Mentor',
          details: t.details || '',
        }))
      );
      setExamSchedules(
        examRows.map((e) => ({
          id: e.id,
          examName: e.exam_name,
          subject: e.subject,
          subjectCode: e.subject_code || '',
          examDate: e.exam_date,
          startTime: e.start_time,
          endTime: e.end_time,
          room: e.room,
          semester: e.semester,
        }))
      );
      setFeesByStudent((prev) => ({ ...prev, [code]: feeRows }));
      setDisciplineByStudent((prev) => ({ ...prev, [code]: discRows }));
      setLastSyncedAt(new Date().toLocaleTimeString());
    } catch (err) {
      setApiError(err.message || 'Failed to load student data from Supabase.');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  const loadMentorDataFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || userRole !== 'Mentor') return;
    setLoading(true);
    setApiError('');
    try {
      const [
        menteesRows, marksRows, attRows, assignRows, subRows, quizRows,
        qSubRows, fbRows, notifRows, ttRows, examRows, leaveRows,
      ] = await Promise.all([
        db.fetchAuthorizedMenteesFromDb(),
        db.fetchMarksFromDb(),
        db.fetchAttendanceFromDb(),
        db.fetchAssignmentsFromDb(),
        db.fetchSubmissionsFromDb(),
        db.fetchQuizzesFromDb(),
        db.fetchQuizSubmissionsFromDb(),
        db.fetchMentorFeedbackFromDb(),
        db.fetchNotificationsFromDb(),
        db.fetchTimetableFromDb(),
        db.fetchExamSchedulesFromDb(),
        db.fetchLeaveRequestsFromDb(),
      ]);

      // Group marks & attendance by student_id code
      const groupedMarks = {};
      marksRows.forEach((m) => {
        const code = m.students?.student_id;
        if (!code) return;
        if (!groupedMarks[code]) groupedMarks[code] = [];
        groupedMarks[code].push({
          id: m.id,
          subject: m.subject,
          semester: m.semester || 'Sem 6',
          obtained: Number(m.obtained_marks),
          total: Number(m.total_marks),
        });
      });
      setMarksByStudent(groupedMarks);

      const groupedAttRows = {};
      attRows.forEach((a) => {
        const code = a.students?.student_id;
        if (!code) return;
        if (!groupedAttRows[code]) groupedAttRows[code] = [];
        groupedAttRows[code].push(a);
      });
      const groupedAtt = {};
      Object.keys(groupedAttRows).forEach((code) => {
        groupedAtt[code] = buildAttendanceSummaryFromRows(groupedAttRows[code]);
      });
      setAttendanceByStudent(groupedAtt);

      setStudentsProgress(
        menteesRows.map((stu) => {
          const sMarks = groupedMarks[stu.student_id] || [];
          const avgScore = sMarks.length
            ? Math.round(sMarks.reduce((a, m) => a + (m.obtained / m.total) * 100, 0) / sMarks.length)
            : 0;
          const attPct = groupedAtt[stu.student_id]?.summary?.overallPercentage ?? 100;
          return {
            id: stu.student_id,
            recordId: stu.id,
            name: stu.full_name,
            roll: stu.roll_number || stu.student_id,
            department: stu.department,
            semester: stu.semester,
            completion: 80,
            score: avgScore,
            attendance: attPct,
            status: avgScore >= 85 ? 'Excellent' : avgScore < 60 || attPct < 75 ? 'Needs support' : 'On track',
            hasUMC: false,
          };
        })
      );

      setAssignments(assignRows.map(mapAssignmentRow));
      setAssignmentSubmissions(subRows.map((s) => mapSubmissionRow(s)));
      setQuizzes(quizRows.map(mapQuizRow));
      setQuizSubmissions(
        qSubRows.map((qs) => ({
          quizId: qs.quiz_id,
          studentId: qs.students?.student_id || '',
          studentName: qs.students?.full_name || 'Student',
          studentRoll: qs.students?.roll_number || '',
          score: Number(qs.score),
          totalMarks: Number(qs.total_marks),
          percentage: qs.percentage,
          submittedAt: new Date(qs.submitted_at).toLocaleString(),
        }))
      );
      setMentorFeedback(
        fbRows.map((f) => ({
          id: f.id,
          studentName: f.student_name,
          subject: f.subject,
          text: f.feedback_text,
          suggestions: f.improvement_suggestions || '',
          mentorName: currentUser?.name || 'Faculty Mentor',
          date: String(f.created_at).split('T')[0],
        }))
      );
      setNotifications(
        notifRows.map((n) => ({
          id: n.id,
          targetRole: n.target_role,
          category: n.category,
          title: n.title,
          message: n.message,
          createdAt: new Date(n.created_at).toLocaleString(),
          isRead: n.is_read,
        }))
      );
      setTimetable(
        ttRows.map((t) => ({
          id: t.id,
          subject: t.subject,
          subjectCode: t.subject_code || '',
          dayOfWeek: t.day_of_week,
          classDate: t.class_date || '',
          startTime: t.start_time,
          endTime: t.end_time,
          room: t.room,
          targetSection: t.target_section || 'CSE-A',
          mentorName: currentUser?.name || 'Faculty Mentor',
          details: t.details || '',
        }))
      );
      setExamSchedules(
        examRows.map((e) => ({
          id: e.id,
          examName: e.exam_name,
          subject: e.subject,
          subjectCode: e.subject_code || '',
          examDate: e.exam_date,
          startTime: e.start_time,
          endTime: e.end_time,
          room: e.room,
          semester: e.semester,
        }))
      );
      setLeaveRequests(
        leaveRows.map((l) => ({
          id: l.id,
          studentId: l.students?.student_id || '',
          studentName: l.students?.full_name || 'Student',
          parentName: 'Parent',
          startDate: l.start_date,
          endDate: l.end_date,
          reason: l.reason,
          status: l.status,
          mentorRemarks: l.mentor_remarks || '',
          createdAt: String(l.created_at).split('T')[0],
        }))
      );
      setLastSyncedAt(new Date().toLocaleTimeString());
    } catch (err) {
      setApiError(err.message || 'Failed to load mentor data from Supabase.');
    } finally {
      setLoading(false);
    }
  }, [userRole, currentUser]);

  // Fetch fresh child data for Parent (from Supabase or localStorage)
  const syncChildData = useCallback(async () => {
    if (isSupabaseConfigured && supabase && linkedStudent?.recordId) {
      setLoading(true);
      setApiError('');
      try {
        const sid = linkedStudent.recordId;
        const code = linkedStudent.studentId;
        const [
          marksRows, attRows, assignRows, subRows, notifRows,
          leaveRows, feeRows, ttRows, examRows, fbRows, discRows,
        ] = await Promise.all([
          db.fetchMarksFromDb(sid),
          db.fetchAttendanceFromDb(sid),
          db.fetchAssignmentsFromDb(),
          db.fetchSubmissionsFromDb(sid),
          db.fetchNotificationsFromDb(),
          db.fetchLeaveRequestsFromDb(sid),
          db.fetchFeesFromDb(sid),
          db.fetchTimetableFromDb(),
          db.fetchExamSchedulesFromDb(),
          db.fetchMentorFeedbackFromDb(),
          db.fetchDisciplineFromDb(sid),
        ]);

        setMarksByStudent((prev) => ({
          ...prev,
          [code]: marksRows.map((m) => ({
            id: m.id,
            subject: m.subject,
            semester: m.semester || 'Sem 6',
            obtained: Number(m.obtained_marks),
            total: Number(m.total_marks),
          })),
        }));

        setAttendanceByStudent((prev) => ({
          ...prev,
          [code]: buildAttendanceSummaryFromRows(attRows),
        }));

        setAssignments(assignRows.map(mapAssignmentRow));
        setAssignmentSubmissions(subRows.map((s) => mapSubmissionRow(s, code, linkedStudent.fullName)));
        setNotifications(
          notifRows.map((n) => ({
            id: n.id,
            targetRole: n.target_role,
            studentId: code,
            category: n.category,
            title: n.title,
            message: n.message,
            createdAt: new Date(n.created_at).toLocaleString(),
            isRead: n.is_read,
          }))
        );
        setLeaveRequests(
          leaveRows.map((l) => ({
            id: l.id,
            studentId: code,
            studentName: linkedStudent.fullName,
            parentName: currentUser?.name || 'Parent',
            startDate: l.start_date,
            endDate: l.end_date,
            reason: l.reason,
            status: l.status,
            mentorRemarks: l.mentor_remarks || '',
            createdAt: String(l.created_at).split('T')[0],
          }))
        );
        setFeesByStudent((prev) => ({
          ...prev,
          [code]: feeRows.map((f) => ({
            id: f.id,
            title: f.title,
            academicTerm: f.academic_term,
            totalAmount: Number(f.total_amount),
            paidAmount: Number(f.paid_amount),
            dueDate: f.due_date,
            status: f.status,
            receiptNumber: f.receipt_number,
            paidAt: f.paid_at,
          })),
        }));
        setTimetable(
          ttRows.map((t) => ({
            id: t.id,
            subject: t.subject,
            subjectCode: t.subject_code || '',
            dayOfWeek: t.day_of_week,
            classDate: t.class_date || '',
            startTime: t.start_time,
            endTime: t.end_time,
            room: t.room,
            targetSection: t.target_section || 'CSE-A',
            mentorName: 'Faculty Mentor',
            details: t.details || '',
          }))
        );
        setExamSchedules(
          examRows.map((e) => ({
            id: e.id,
            examName: e.exam_name,
            subject: e.subject,
            subjectCode: e.subject_code || '',
            examDate: e.exam_date,
            startTime: e.start_time,
            endTime: e.end_time,
            room: e.room,
            semester: e.semester,
          }))
        );
        setMentorFeedback(
          fbRows.map((f) => ({
            id: f.id,
            studentName: f.student_name,
            subject: f.subject,
            text: f.feedback_text,
            suggestions: f.improvement_suggestions || '',
            mentorName: 'Faculty Mentor',
            date: String(f.created_at).split('T')[0],
          }))
        );
        setDisciplineByStudent((prev) => ({
          ...prev,
          [code]: discRows.map((d) => ({
            id: d.case_code || d.id,
            caseType: d.case_type,
            severity: d.severity,
            incidentDate: d.incident_date,
            examination: d.examination,
            subject: d.subject,
            examHall: d.exam_hall,
            reportedBy: d.reported_by,
            charges: d.charges,
            committeeVerdict: d.committee_verdict,
            actionTaken: d.action_taken,
            currentStatus: d.current_status,
            parentActionRequired: d.parent_action_required,
            clearedForAdmitCard: d.cleared_for_admit_card,
            issuedBy: d.issued_by,
          })),
        }));
      } catch (err) {
        setApiError(err.message || 'Failed to sync Supabase child data.');
      } finally {
        setLoading(false);
        setLastSyncedAt(new Date().toLocaleTimeString());
      }
      return;
    }

    // Local Demo Mode refresh
    setMarksByStudent(readLocal(STORAGE_KEYS.marksByStudent, DEFAULT_MARKS_BY_STUDENT));
    setAttendanceByStudent(readLocal(STORAGE_KEYS.attendanceByStudent, DEFAULT_ATTENDANCE_BY_STUDENT));
    setAssignmentSubmissions(readLocal(STORAGE_KEYS.assignmentSubmissions, INITIAL_ASSIGNMENT_SUBMISSIONS));
    setLastSyncedAt(new Date().toLocaleTimeString());
  }, [linkedStudent, currentUser]);

  // Trigger role-appropriate Supabase loading on sign-in
  useEffect(() => {
    if (!isSupabaseConfigured || !currentUser) return;
    if (userRole === 'Student') loadStudentDataFromSupabase();
    else if (userRole === 'Mentor') loadMentorDataFromSupabase();
    else if (userRole === 'Parent' && linkedStudent) syncChildData();
  }, [userRole, currentUser, linkedStudent, loadStudentDataFromSupabase, loadMentorDataFromSupabase, syncChildData]);

  // Supabase Realtime listener for Parent live synchronization
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || userRole !== 'Parent' || !linkedStudent?.recordId) {
      return undefined;
    }

    const channel = supabase
      .channel(`parent-sync-${linkedStudent.recordId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'academic_marks', filter: `student_id=eq.${linkedStudent.recordId}` }, () => syncChildData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance_records', filter: `student_id=eq.${linkedStudent.recordId}` }, () => syncChildData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assignment_submissions', filter: `student_id=eq.${linkedStudent.recordId}` }, () => syncChildData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => syncChildData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userRole, linkedStudent, syncChildData]);

  // Cross-tab storage sync in Local Demo Mode
  useEffect(() => {
    if (isSupabaseConfigured) return undefined;
    const handleStorage = () => {
      setMarksByStudent(readLocal(STORAGE_KEYS.marksByStudent, DEFAULT_MARKS_BY_STUDENT));
      setAttendanceByStudent(readLocal(STORAGE_KEYS.attendanceByStudent, DEFAULT_ATTENDANCE_BY_STUDENT));
      setAssignmentSubmissions(readLocal(STORAGE_KEYS.assignmentSubmissions, INITIAL_ASSIGNMENT_SUBMISSIONS));
      setAssignments(readLocal(STORAGE_KEYS.assignments, INITIAL_ASSIGNMENTS));
      setNotifications(readLocal(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS));
      setLeaveRequests(readLocal(STORAGE_KEYS.leaveRequests, INITIAL_LEAVE_REQUESTS));
      setLastSyncedAt(new Date().toLocaleTimeString());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Derived student-scoped data
  const studentMarks = useMemo(() => {
    if (!activeStudentId) return [];
    if (isSupabaseConfigured) return marksByStudent[activeStudentId] || [];
    return marksByStudent[activeStudentId] || createStarterMarks();
  }, [activeStudentId, marksByStudent]);

  // Compute semester history dynamically from marks when available (falls back in Demo Mode)
  const semesterHistory = useMemo(() => {
    if (!isSupabaseConfigured) return INITIAL_SEMESTER_HISTORY;
    if (studentMarks.length === 0) return [];
    const bySem = {};
    studentMarks.forEach((m) => {
      const sem = m.semester || 'Sem 6';
      if (!bySem[sem]) bySem[sem] = { obtained: 0, total: 0 };
      bySem[sem].obtained += m.obtained;
      bySem[sem].total += m.total;
    });
    return Object.entries(bySem).map(([semester, agg]) => {
      const percentage = agg.total > 0 ? Math.round((agg.obtained / agg.total) * 100) : 0;
      return {
        semester,
        sgpa: Number((percentage / 10).toFixed(2)),
        percentage,
        credits: 24,
      };
    });
  }, [studentMarks]);

  const activeAttendance = useMemo(() => {
    if (!activeStudentId) {
      return {
        summary: { totalConducted: 0, totalAttended: 0, totalAbsent: 0, overallPercentage: 0, minimumRequired: 75, shortageCount: 0, status: 'No Student Linked', lastUpdated: '-' },
        subjects: [],
        log: [],
      };
    }
    if (isSupabaseConfigured) {
      return attendanceByStudent[activeStudentId] || buildAttendanceSummaryFromRows([]);
    }
    return attendanceByStudent[activeStudentId] || createStarterAttendance();
  }, [activeStudentId, attendanceByStudent]);

  const feeRecords = useMemo(() => {
    if (!activeStudentId) return [];
    if (isSupabaseConfigured) return feesByStudent[activeStudentId] || [];
    return feesByStudent[activeStudentId] || (activeStudentId === 'STU2026' ? INITIAL_FEE_RECORDS : []);
  }, [activeStudentId, feesByStudent]);

  const studentDossier = useMemo(() => {
    if (userRole === 'Parent' && linkedStudent) {
      if (!isSupabaseConfigured && linkedStudent.studentId === 'STU2026') {
        return STUDENT_COMPREHENSIVE_DOSSIER;
      }
      return {
        ...STUDENT_COMPREHENSIVE_DOSSIER,
        personal: {
          ...STUDENT_COMPREHENSIVE_DOSSIER.personal,
          fullName: linkedStudent.fullName,
          universityRollNo: linkedStudent.roll || linkedStudent.studentId,
          registrationNo: `REG-${linkedStudent.studentId}`,
          program: linkedStudent.program || 'Bachelor of Technology (B.Tech)',
          department: linkedStudent.department,
          semester: linkedStudent.semester,
          section: linkedStudent.section || 'CSE-A',
        },
      };
    }
    return STUDENT_COMPREHENSIVE_DOSSIER;
  }, [userRole, linkedStudent]);

  const disciplineRecords = useMemo(() => {
    if (!activeStudentId) return [];
    return disciplineByStudent[activeStudentId] || [];
  }, [activeStudentId, disciplineByStudent]);

  // ─── MUTATIONS (WRITE TO SUPABASE WHEN CONFIGURED) ─────────────────────────
  const pushNotification = async ({ targetRole = 'Student', studentId = null, category = 'General', title, message }) => {
    let createdId = `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    if (isSupabaseConfigured) {
      try {
        const inserted = await db.insertNotificationInDb({
          targetRole,
          category,
          title,
          message,
          createdBy: currentUser?.uid,
        });
        if (inserted?.id) createdId = inserted.id;
      } catch (err) {
        console.warn('Notification insert skipped:', err.message);
      }
    }
    const newNotif = {
      id: createdId,
      targetRole,
      studentId,
      category,
      title,
      message,
      createdAt: new Date().toLocaleString(),
      isRead: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    return newNotif;
  };

  const markNotificationRead = async (notifId) => {
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n)));
    if (isSupabaseConfigured) await db.markNotificationReadInDb(notifId);
  };

  const markAllNotificationsRead = async (role) => {
    const targets = notifications.filter((n) => !n.isRead && (n.targetRole === role || n.targetRole === 'All'));
    setNotifications((prev) =>
      prev.map((n) => (n.targetRole === role || n.targetRole === 'All' ? { ...n, isRead: true } : n))
    );
    if (isSupabaseConfigured) {
      await Promise.all(targets.map((t) => db.markNotificationReadInDb(t.id)));
    }
  };

  const createAssignment = async (assignmentInput) => {
    setLoading(true);
    setApiError('');
    try {
      let id = `assign-${Date.now()}`;
      if (isSupabaseConfigured && currentUser?.mentorRecordId) {
        const inserted = await db.insertAssignmentInDb({
          mentorRecordId: currentUser.mentorRecordId,
          title: assignmentInput.title,
          subject: assignmentInput.subject,
          description: assignmentInput.description,
          targetGroup: assignmentInput.targetGroup || 'All Students',
          dueDate: assignmentInput.dueDate,
          maxMarks: Number(assignmentInput.maxMarks) || 100,
          resourceUrl: assignmentInput.resourceUrl || '',
        });
        if (inserted?.id) id = inserted.id;
      }

      const newAssignment = {
        id,
        title: assignmentInput.title,
        subject: assignmentInput.subject,
        description: assignmentInput.description,
        targetGroup: assignmentInput.targetGroup || 'All Students',
        dueDate: assignmentInput.dueDate,
        maxMarks: Number(assignmentInput.maxMarks) || 100,
        resourceUrl: assignmentInput.resourceUrl || '',
        mentorName: assignmentInput.mentorName || currentUser?.name || 'Faculty Mentor',
        createdAt: new Date().toISOString().split('T')[0],
      };

      setAssignments((prev) => [newAssignment, ...prev]);
      await pushNotification({
        targetRole: 'Student',
        category: 'Assignment',
        title: `New Assignment: ${newAssignment.title}`,
        message: `${newAssignment.mentorName} posted a ${newAssignment.subject} assignment due ${newAssignment.dueDate}.`,
      });
      await pushNotification({
        targetRole: 'Parent',
        category: 'Assignment',
        title: `Homework Assigned: ${newAssignment.title}`,
        message: `${newAssignment.subject} assignment due on ${newAssignment.dueDate}.`,
      });
      return { ok: true, data: newAssignment };
    } catch (err) {
      setApiError(err.message || 'Failed to create assignment');
      return { ok: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  const submitAssignment = async ({ assignmentId, student, file, studentNotes }) => {
    setLoading(true);
    try {
      const targetStudentId = student?.studentId || student?.id || activeStudentId || 'STU2026';
      let fileUrl = '';
      let submissionId = `subm-${Date.now()}`;

      if (isSupabaseConfigured && supabase && student?.studentRecordId) {
        if (file) {
          const path = `${targetStudentId}/${assignmentId}_${Date.now()}_${file.name}`;
          const { error: upErr } = await supabase.storage.from('assignments').upload(path, file);
          if (!upErr) {
            const { data: pub } = supabase.storage.from('assignments').getPublicUrl(path);
            fileUrl = pub?.publicUrl || path;
          }
        }
        const saved = await db.upsertSubmissionInDb({
          assignmentId,
          studentRecordId: student.studentRecordId,
          fileName: file?.name || 'submission.pdf',
          fileUrl,
          fileType: file?.type || 'application/pdf',
          studentNotes: studentNotes || '',
        });
        if (saved?.id) submissionId = saved.id;
      }

      const submission = {
        id: submissionId,
        assignmentId,
        studentId: targetStudentId,
        studentName: student?.name || 'Student',
        studentRoll: student?.roll || targetStudentId,
        fileName: file?.name || 'submission.pdf',
        fileType: file?.type || 'application/pdf',
        fileSize: file ? `${(file.size / 1024).toFixed(1)} KB` : '120 KB',
        fileUrl,
        studentNotes: studentNotes || '',
        status: 'Submitted',
        marksObtained: null,
        mentorFeedback: '',
        submittedAt: new Date().toLocaleString(),
        reviewedAt: null,
      };

      setAssignmentSubmissions((prev) => [
        submission,
        ...prev.filter((s) => !(s.assignmentId === assignmentId && s.studentId === targetStudentId)),
      ]);
      setLastSyncedAt(new Date().toLocaleTimeString());
      return { ok: true, data: submission };
    } finally {
      setLoading(false);
    }
  };

  const gradeAssignmentSubmission = async ({ submissionId, marksObtained, maxMarks, mentorFeedbackText }) => {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        await db.updateSubmissionGradeInDb({
          submissionId,
          marksObtained: Number(marksObtained),
          mentorFeedbackText,
        });
      }

      let targetSubmission = null;
      setAssignmentSubmissions((prev) =>
        prev.map((sub) => {
          if (sub.id === submissionId) {
            targetSubmission = {
              ...sub,
              status: 'Graded',
              marksObtained: Number(marksObtained),
              maxMarks: maxMarks || sub.maxMarks || 100,
              mentorFeedback: mentorFeedbackText,
              reviewedAt: new Date().toLocaleString(),
            };
            return targetSubmission;
          }
          return sub;
        })
      );

      await pushNotification({
        targetRole: 'Parent',
        studentId: targetSubmission?.studentId || null,
        category: 'Marks',
        title: 'Assignment Evaluation Updated',
        message: `Scored ${marksObtained} marks in an assignment.`,
      });
      setLastSyncedAt(new Date().toLocaleTimeString());
      return { ok: true, data: targetSubmission };
    } finally {
      setLoading(false);
    }
  };

  const markAttendanceRecord = async ({ studentId, subject, classDate, timeSlot, room, status, remarks, facultyName }) => {
    const targetId = studentId || 'STU2026';
    const studentObj = studentsProgress.find((s) => s.id === targetId);

    if (isSupabaseConfigured && studentObj?.recordId) {
      await db.insertAttendanceInDb({
        studentRecordId: studentObj.recordId,
        mentorRecordId: currentUser?.mentorRecordId,
        subject,
        classDate: classDate || new Date().toISOString().split('T')[0],
        timeSlot: timeSlot || '10:00 - 11:00 AM',
        room: room || 'LH-203',
        status,
        remarks,
      });
    }

    const newEntry = {
      id: Date.now(),
      studentId: targetId,
      date: classDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      time: timeSlot || '10:00 - 11:00 AM',
      subject,
      faculty: facultyName || currentUser?.name || 'Faculty Mentor',
      status,
      room: room || 'LH-203',
      remarks: remarks || (status === 'Present' ? 'Attended class' : 'Marked absent by mentor'),
    };

    setAttendanceByStudent((prev) => {
      const current = prev[targetId] || (isSupabaseConfigured ? buildAttendanceSummaryFromRows([]) : createStarterAttendance());
      const existingSub = current.subjects.find((s) => s.subject === subject);
      const updatedSubjects = existingSub
        ? current.subjects.map((sub) => {
            if (sub.subject !== subject) return sub;
            const conducted = sub.conducted + 1;
            const attended = status === 'Present' ? sub.attended + 1 : sub.attended;
            const absent = status === 'Absent' ? sub.absent + 1 : sub.absent;
            const percentage = Number(((attended / conducted) * 100).toFixed(1));
            return { ...sub, conducted, attended, absent, percentage, status: percentage < 75 ? 'Shortage Warning' : 'Good' };
          })
        : [
            ...current.subjects,
            {
              id: subject,
              subject,
              conducted: 1,
              attended: status === 'Present' ? 1 : 0,
              absent: status === 'Absent' ? 1 : 0,
              percentage: status === 'Present' ? 100 : 0,
              status: status === 'Present' ? 'Good' : 'Shortage Warning',
            },
          ];

      const totalConducted = updatedSubjects.reduce((a, b) => a + b.conducted, 0);
      const totalAttended = updatedSubjects.reduce((a, b) => a + b.attended, 0);
      const totalAbsent = updatedSubjects.reduce((a, b) => a + b.absent, 0);
      const overallPercentage = totalConducted > 0 ? Number(((totalAttended / totalConducted) * 100).toFixed(1)) : 0;

      setStudentsProgress((prevProg) =>
        prevProg.map((p) => (p.id === targetId ? { ...p, attendance: overallPercentage } : p))
      );

      return {
        ...prev,
        [targetId]: {
          summary: {
            ...current.summary,
            totalConducted,
            totalAttended,
            totalAbsent,
            overallPercentage,
            status: overallPercentage < 75 ? 'Critical Shortage' : 'Good',
            lastUpdated: newEntry.date,
          },
          subjects: updatedSubjects,
          log: [newEntry, ...current.log],
        },
      };
    });

    await pushNotification({
      targetRole: 'Parent',
      studentId: targetId,
      category: 'Attendance',
      title: `Attendance Updated: ${subject} (${status})`,
      message: `Attendance marked as ${status} on ${newEntry.date} by ${newEntry.faculty}.`,
    });
    setLastSyncedAt(new Date().toLocaleTimeString());
    return { ok: true, data: newEntry };
  };

  const updateStudentMark = async ({ studentId = 'STU2026', subject, obtained }) => {
    const targetId = studentId || 'STU2026';
    const numericScore = Number(obtained);
    const studentObj = studentsProgress.find((s) => s.id === targetId);

    if (isSupabaseConfigured && studentObj?.recordId) {
      await db.upsertMarkInDb({
        studentRecordId: studentObj.recordId,
        mentorRecordId: currentUser?.mentorRecordId,
        subject,
        obtained: numericScore,
      });
    }

    setMarksByStudent((prev) => {
      const currentList = prev[targetId] || (isSupabaseConfigured ? [] : createStarterMarks());
      const exists = currentList.some((m) => m.subject === subject);
      const updatedList = exists
        ? currentList.map((m) => (m.subject === subject ? { ...m, obtained: numericScore } : m))
        : [...currentList, { id: Date.now(), subject, obtained: numericScore, total: 100 }];

      const avg = updatedList.length
        ? Math.round(updatedList.reduce((acc, m) => acc + (m.obtained / m.total) * 100, 0) / updatedList.length)
        : 0;

      setStudentsProgress((prevProg) =>
        prevProg.map((p) => (p.id === targetId ? { ...p, score: avg } : p))
      );

      return { ...prev, [targetId]: updatedList };
    });

    await pushNotification({
      targetRole: 'Parent',
      studentId: targetId,
      category: 'Marks',
      title: `Academic Marks Updated: ${subject}`,
      message: `Score in ${subject} updated to ${numericScore}/100.`,
    });
    setLastSyncedAt(new Date().toLocaleTimeString());
  };

  const addMentorFeedback = async ({ studentName, subject, text, suggestions, mentorName }) => {
    let feedbackId = Date.now();
    const stuObj = studentsProgress.find((s) => s.name === studentName);

    if (isSupabaseConfigured) {
      const inserted = await db.insertMentorFeedbackInDb({
        mentorRecordId: currentUser?.mentorRecordId,
        studentRecordId: stuObj?.recordId || null,
        studentName: studentName || 'All Students',
        subject: subject.trim(),
        feedbackText: text.trim(),
        suggestions: suggestions?.trim() || '',
      });
      if (inserted?.id) feedbackId = inserted.id;
    }

    const newItem = {
      id: feedbackId,
      studentName: studentName || 'All Students',
      subject: subject.trim(),
      text: text.trim(),
      suggestions: suggestions?.trim() || '',
      mentorName: mentorName || currentUser?.name || 'Faculty Mentor',
      date: new Date().toISOString().split('T')[0],
    };
    setMentorFeedback((prev) => [newItem, ...prev]);

    await pushNotification({
      targetRole: 'Student',
      category: 'Feedback',
      title: `New Mentor Feedback (${newItem.subject})`,
      message: `${newItem.mentorName}: "${newItem.text}"`,
    });
    return { ok: true, data: newItem };
  };

  const deleteMentorFeedback = async (id) => {
    setMentorFeedback((prev) => prev.filter((f) => f.id !== id));
    if (isSupabaseConfigured) await db.deleteMentorFeedbackInDb(id);
  };

  const createAnnouncement = async ({ title, message, targetRole = 'All', category = 'Announcement' }) => {
    return pushNotification({ targetRole, category, title, message });
  };

  const saveTimetableEntry = async (entry) => {
    if (isSupabaseConfigured) {
      const saved = await db.upsertTimetableInDb({
        id: entry.id,
        mentorRecordId: currentUser?.mentorRecordId,
        entry,
      });
      const mapped = { ...entry, id: saved?.id || entry.id || `tt-${Date.now()}` };
      if (entry.id) setTimetable((prev) => prev.map((t) => (t.id === entry.id ? mapped : t)));
      else setTimetable((prev) => [mapped, ...prev]);
      return;
    }

    if (entry.id) setTimetable((prev) => prev.map((t) => (t.id === entry.id ? entry : t)));
    else setTimetable((prev) => [{ ...entry, id: `tt-${Date.now()}` }, ...prev]);
  };

  const deleteTimetableEntry = async (id) => {
    setTimetable((prev) => prev.filter((t) => t.id !== id));
    if (isSupabaseConfigured) await db.deleteTimetableInDb(id);
  };

  const addStudyPlan = async (plan) => {
    let id = `plan-${Date.now()}`;
    if (isSupabaseConfigured && currentUser?.studentRecordId) {
      const saved = await db.insertStudyPlanInDb({
        studentRecordId: currentUser.studentRecordId,
        title: plan.title,
        subject: plan.subject || 'General',
        planType: plan.planType || 'daily',
        dueDate: plan.dueDate || null,
        reminderTime: plan.reminderTime || '',
      });
      if (saved?.id) id = saved.id;
    }
    const newPlan = {
      id,
      title: plan.title,
      subject: plan.subject || 'General',
      planType: plan.planType || 'daily',
      dueDate: plan.dueDate || new Date().toISOString().split('T')[0],
      reminderTime: plan.reminderTime || '',
      completed: false,
    };
    setStudyPlans((prev) => [newPlan, ...prev]);
    return newPlan;
  };

  const toggleStudyPlan = async (id) => {
    const target = studyPlans.find((p) => p.id === id);
    const nextVal = target ? !target.completed : true;
    setStudyPlans((prev) => prev.map((p) => (p.id === id ? { ...p, completed: nextVal } : p)));
    if (isSupabaseConfigured) await db.toggleStudyPlanInDb(id, nextVal);
  };

  const deleteStudyPlan = async (id) => {
    setStudyPlans((prev) => prev.filter((p) => p.id !== id));
    if (isSupabaseConfigured) await db.deleteStudyPlanInDb(id);
  };

  const savePersonalNote = async (note) => {
    const nowStr = new Date().toLocaleString();
    let finalId = note.id;

    if (isSupabaseConfigured && currentUser?.studentRecordId) {
      const saved = await db.upsertPersonalNoteInDb({
        id: note.id,
        studentRecordId: currentUser.studentRecordId,
        title: note.title || 'Untitled Note',
        category: note.category || 'General',
        content: note.content || '',
      });
      if (saved?.id) finalId = saved.id;
    }

    if (note.id) {
      setPersonalNotes((prev) =>
        prev.map((n) => (n.id === note.id ? { ...n, ...note, id: finalId || note.id, updatedAt: nowStr } : n))
      );
      return finalId || note.id;
    }

    const newId = finalId || `pnote-${Date.now()}`;
    setPersonalNotes((prev) => [
      { id: newId, title: note.title || 'Untitled Note', category: note.category || 'General', content: note.content || '', updatedAt: nowStr },
      ...prev,
    ]);
    return newId;
  };

  const deletePersonalNote = async (id) => {
    setPersonalNotes((prev) => prev.filter((n) => n.id !== id));
    if (isSupabaseConfigured) await db.deletePersonalNoteInDb(id);
  };

  const addFocusSession = async ({ sessionType, durationMinutes, label }) => {
    let id = `foc-${Date.now()}`;
    if (isSupabaseConfigured && currentUser?.studentRecordId) {
      const saved = await db.insertFocusSessionInDb({
        studentRecordId: currentUser.studentRecordId,
        sessionType,
        durationMinutes,
      });
      if (saved?.id) id = saved.id;
    }
    const entry = {
      id,
      sessionType,
      durationMinutes,
      label: label || (sessionType === 'focus' ? 'Deep Study Session' : 'Break'),
      completedAt: new Date().toLocaleString(),
    };
    setFocusHistory((prev) => [entry, ...prev]);
    return entry;
  };

  const addCustomResource = async (res) => {
    let id = `custom-${Date.now()}`;
    if (isSupabaseConfigured && currentUser?.studentRecordId) {
      const saved = await db.insertStudyResourceInDb({
        studentRecordId: currentUser.studentRecordId,
        title: res.title,
        subject: res.subject || 'General',
        category: res.category || 'Resource Link',
        resourceUrl: res.resourceUrl || '',
        description: res.description || '',
      });
      if (saved?.id) id = saved.id;
    }
    const item = {
      id,
      title: res.title,
      subject: res.subject || 'General',
      type: res.category || 'Resource Link',
      fileSize: res.resourceUrl ? 'External Link' : 'Saved Note',
      resourceUrl: res.resourceUrl || '',
      downloads: 1,
      facultyTag: 'Added by Student',
      description: res.description || 'Personal study reference saved to locker.',
      isCustom: true,
    };
    setCustomResources((prev) => [item, ...prev]);
    return item;
  };

  const removeCustomResource = async (id) => {
    setCustomResources((prev) => prev.filter((r) => r.id !== id));
    if (isSupabaseConfigured) await db.deleteStudyResourceInDb(id);
  };

  const saveQuiz = async (quiz) => {
    let finalQuiz = quiz;
    if (isSupabaseConfigured) {
      const saved = await db.insertQuizInDb({
        mentorRecordId: currentUser?.mentorRecordId,
        title: quiz.title,
        subject: quiz.subject,
        description: quiz.description,
        targetAudience: quiz.targetAudience,
        durationMinutes: quiz.durationMinutes,
        totalMarks: quiz.totalMarks,
        dueDate: quiz.dueDate,
        questions: quiz.questions,
      });
      if (saved?.id) finalQuiz = { ...quiz, id: saved.id };
    }
    setQuizzes((prev) => [finalQuiz, ...prev]);
    await pushNotification({
      targetRole: 'Student',
      category: 'Quiz',
      title: `New Quiz Published: ${finalQuiz.title}`,
      message: `${finalQuiz.mentorName} published a ${finalQuiz.subject} quiz due ${finalQuiz.dueDate}.`,
    });
  };

  const deleteQuiz = async (id) => {
    setQuizzes((prev) => prev.filter((q) => q.id !== id));
    if (isSupabaseConfigured) await db.deleteQuizInDb(id);
  };

  const submitQuizAttempt = async (submission) => {
    if (isSupabaseConfigured && currentUser?.studentRecordId) {
      await db.insertQuizSubmissionInDb({
        quizId: submission.quizId,
        studentRecordId: currentUser.studentRecordId,
        score: submission.score,
        totalMarks: submission.totalMarks,
        percentage: submission.percentage,
        answers: submission.answers,
        timeTakenSeconds: submission.timeTakenSeconds,
      });
    }
    setQuizSubmissions((prev) => [
      submission,
      ...prev.filter((s) => !(s.quizId === submission.quizId && s.studentId === submission.studentId)),
    ]);
  };

  const submitLeaveRequest = async ({ startDate, endDate, reason, parentName }) => {
    const targetId = activeStudentId || 'STU2026';
    const targetName = linkedStudent?.fullName || 'Student';
    let id = `leave-${Date.now()}`;

    if (isSupabaseConfigured && currentUser?.parentRecordId && linkedStudent?.recordId) {
      const saved = await db.insertLeaveRequestInDb({
        parentRecordId: currentUser.parentRecordId,
        studentRecordId: linkedStudent.recordId,
        startDate,
        endDate,
        reason,
      });
      if (saved?.id) id = saved.id;
    }

    const req = {
      id,
      studentId: targetId,
      studentName: targetName,
      parentName: parentName || currentUser?.name || 'Parent',
      startDate,
      endDate,
      reason,
      status: 'Pending',
      mentorRemarks: '',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setLeaveRequests((prev) => [req, ...prev]);
    await pushNotification({
      targetRole: 'Mentor',
      category: 'Announcement',
      title: `Leave Request: ${req.studentName}`,
      message: `${req.parentName} requested leave from ${startDate} to ${endDate}.`,
    });
    return { ok: true, data: req };
  };

  const updateLeaveRequestStatus = async ({ leaveId, status, mentorRemarks }) => {
    setLeaveRequests((prev) =>
      prev.map((l) => (l.id === leaveId ? { ...l, status, mentorRemarks: mentorRemarks || '' } : l))
    );
    if (isSupabaseConfigured) {
      await db.updateLeaveRequestStatusInDb({ leaveId, status, mentorRemarks });
    }
    await pushNotification({
      targetRole: 'Parent',
      category: 'Announcement',
      title: `Leave Request ${status}`,
      message: `Your leave request has been marked as ${status}. ${mentorRemarks ? `Remarks: ${mentorRemarks}` : ''}`,
    });
  };

  const scopedLeaveRequests = useMemo(() => {
    if (userRole === 'Parent') {
      if (!activeStudentId) return [];
      return leaveRequests.filter((l) => !l.studentId || l.studentId === activeStudentId);
    }
    return leaveRequests;
  }, [userRole, activeStudentId, leaveRequests]);

  const scopedNotifications = useMemo(() => {
    if (userRole === 'Parent') {
      if (!activeStudentId) return [];
      return notifications.filter((n) => !n.studentId || n.studentId === activeStudentId);
    }
    return notifications;
  }, [userRole, activeStudentId, notifications]);

  return (
    <DataContext.Provider
      value={{
        loading,
        apiError,
        lastSyncedAt,
        activeStudentId,
        syncChildData,
        studentsProgress,
        marksByStudent,
        attendanceByStudent,
        studentMarks,
        semesterHistory,
        assignments,
        assignmentSubmissions,
        quizzes,
        quizSubmissions,
        studyPlans,
        personalNotes,
        focusHistory,
        customResources,
        mentorFeedback,
        notifications: scopedNotifications,
        timetable,
        examSchedules,
        attendanceSummary: activeAttendance.summary,
        subjectAttendance: activeAttendance.subjects,
        attendanceLog: activeAttendance.log,
        feeRecords,
        leaveRequests: scopedLeaveRequests,
        disciplineRecords,
        studentDossier,
        // Actions
        pushNotification,
        markNotificationRead,
        markAllNotificationsRead,
        createAssignment,
        submitAssignment,
        gradeAssignmentSubmission,
        markAttendanceRecord,
        addMentorFeedback,
        deleteMentorFeedback,
        createAnnouncement,
        saveTimetableEntry,
        deleteTimetableEntry,
        addStudyPlan,
        toggleStudyPlan,
        deleteStudyPlan,
        savePersonalNote,
        deletePersonalNote,
        addFocusSession,
        addCustomResource,
        removeCustomResource,
        saveQuiz,
        deleteQuiz,
        submitQuizAttempt,
        submitLeaveRequest,
        updateLeaveRequestStatus,
        updateStudentMark,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used inside a DataProvider');
  }
  return ctx;
}
