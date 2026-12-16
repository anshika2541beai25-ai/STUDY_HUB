CREATE EXTENSION IF NOT EXISTS "pgcrypto";


CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Student', 'Mentor', 'Parent')),
  code_id TEXT,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 2. MENTOR DETAILS
CREATE TABLE IF NOT EXISTS public.mentors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  employee_code TEXT UNIQUE NOT NULL,
  designation TEXT DEFAULT 'Faculty Mentor',
  department TEXT DEFAULT 'Computer Science & Engineering',
  cabin TEXT,
  office_hours TEXT,
  specialization TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. STUDENT DETAILS
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  roll_number TEXT UNIQUE,
  registration_no TEXT,
  program TEXT DEFAULT 'B.Tech CSE',
  department TEXT DEFAULT 'Computer Science & Engineering',
  semester TEXT DEFAULT 'Semester 6',
  section TEXT DEFAULT 'CSE-A',
  batch TEXT DEFAULT '2023 - 2027',
  cgpa NUMERIC(4,2) DEFAULT 0.00,
  sgpa NUMERIC(4,2) DEFAULT 0.00,
  advisor_mentor_id UUID REFERENCES public.mentors(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PARENT DETAILS (No duplicate student info stored here)
CREATE TABLE IF NOT EXISTS public.parents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  occupation TEXT,
  emergency_contact TEXT,
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PARENT-STUDENT RELATIONSHIPS
CREATE TABLE IF NOT EXISTS public.parent_student_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.parents(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL DEFAULT 'Parent',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (parent_user_id, student_user_id),
  UNIQUE (parent_user_id)
);

-- 6. ACADEMIC MARKS
CREATE TABLE IF NOT EXISTS public.academic_marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  mentor_id UUID REFERENCES public.mentors(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  subject_code TEXT,
  semester TEXT NOT NULL DEFAULT 'Sem 6',
  exam_type TEXT NOT NULL DEFAULT 'Semester Final',
  obtained_marks NUMERIC(5,2) NOT NULL CHECK (obtained_marks >= 0),
  total_marks NUMERIC(5,2) NOT NULL CHECK (total_marks > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ATTENDANCE RECORDS
CREATE TABLE IF NOT EXISTS public.attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  mentor_id UUID REFERENCES public.mentors(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  subject_code TEXT,
  class_date DATE NOT NULL DEFAULT CURRENT_DATE,
  time_slot TEXT,
  room TEXT,
  status TEXT NOT NULL CHECK (status IN ('Present', 'Absent', 'Late')),
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. ASSIGNMENTS
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id UUID NOT NULL REFERENCES public.mentors(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  target_group TEXT NOT NULL DEFAULT 'All Students',
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
  due_date DATE NOT NULL,
  max_marks INTEGER NOT NULL DEFAULT 100,
  resource_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. ASSIGNMENT SUBMISSIONS
CREATE TABLE IF NOT EXISTS public.assignment_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT,
  file_type TEXT,
  student_notes TEXT,
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Graded')),
  marks_obtained NUMERIC(5,2),
  mentor_feedback TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  UNIQUE (assignment_id, student_id)
);

-- 10. QUIZZES
CREATE TABLE IF NOT EXISTS public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id UUID REFERENCES public.mentors(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  target_audience TEXT NOT NULL DEFAULT 'All Students',
  duration_minutes INTEGER NOT NULL DEFAULT 15,
  total_marks INTEGER NOT NULL DEFAULT 20,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Published',
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. QUIZ SUBMISSIONS
CREATE TABLE IF NOT EXISTS public.quiz_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  score NUMERIC(5,2) NOT NULL,
  total_marks NUMERIC(5,2) NOT NULL,
  percentage INTEGER NOT NULL,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  time_taken_seconds INTEGER DEFAULT 0,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (quiz_id, student_id)
);

-- 12. STUDENT PERSONAL NOTES
CREATE TABLE IF NOT EXISTS public.student_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. STUDY PLANS
CREATE TABLE IF NOT EXISTS public.study_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT 'General',
  plan_type TEXT NOT NULL DEFAULT 'daily' CHECK (plan_type IN ('daily', 'weekly')),
  due_date DATE,
  reminder_time TEXT,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. STUDY RESOURCES & LOCKER
CREATE TABLE IF NOT EXISTS public.study_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Reference',
  resource_url TEXT,
  file_size TEXT,
  description TEXT,
  faculty_tag TEXT,
  downloads INTEGER NOT NULL DEFAULT 0,
  is_in_locker BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. FOCUS SESSIONS
CREATE TABLE IF NOT EXISTS public.focus_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  session_type TEXT NOT NULL CHECK (session_type IN ('focus', 'break')),
  duration_minutes INTEGER NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. NOTIFICATIONS & ANNOUNCEMENTS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_role TEXT NOT NULL DEFAULT 'All' CHECK (target_role IN ('Student', 'Parent', 'Mentor', 'All')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. FEEDBACK & REMARKS
CREATE TABLE IF NOT EXISTS public.mentor_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id UUID REFERENCES public.mentors(id) ON DELETE SET NULL,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL DEFAULT 'All Students',
  subject TEXT NOT NULL,
  feedback_text TEXT NOT NULL,
  improvement_suggestions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. CLASS TIMETABLES
CREATE TABLE IF NOT EXISTS public.class_timetables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id UUID REFERENCES public.mentors(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  subject_code TEXT,
  day_of_week TEXT NOT NULL,
  class_date DATE,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  room TEXT NOT NULL,
  target_section TEXT DEFAULT 'CSE-A',
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. EXAM SCHEDULES
CREATE TABLE IF NOT EXISTS public.exam_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  subject_code TEXT,
  exam_name TEXT NOT NULL,
  exam_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  room TEXT NOT NULL,
  semester TEXT DEFAULT 'Semester 6',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. LEAVE REQUESTS
CREATE TABLE IF NOT EXISTS public.leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.parents(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  mentor_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. FEE RECORDS
CREATE TABLE IF NOT EXISTS public.fee_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  academic_term TEXT NOT NULL,
  total_amount NUMERIC(10,2) NOT NULL,
  paid_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Paid', 'Pending', 'Partial')),
  receipt_number TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. DISCIPLINE & UMC RECORDS
CREATE TABLE IF NOT EXISTS public.discipline_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  case_code TEXT UNIQUE NOT NULL,
  case_type TEXT NOT NULL,
  severity TEXT NOT NULL,
  incident_date DATE NOT NULL,
  examination TEXT,
  subject TEXT,
  exam_hall TEXT,
  reported_by TEXT,
  charges TEXT,
  committee_verdict TEXT,
  action_taken TEXT,
  current_status TEXT NOT NULL,
  parent_action_required TEXT,
  cleared_for_admit_card BOOLEAN DEFAULT FALSE,
  issued_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- HELPER FUNCTIONS FOR ROLE-BASED ROW LEVEL SECURITY (RLS)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_parent_of(target_student_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.parent_student_links psl
    WHERE psl.parent_user_id = auth.uid() AND psl.student_id = target_student_id
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Securely verify whether a Student ID exists without exposing the students table
CREATE OR REPLACE FUNCTION public.verify_student_id(p_student_id TEXT)
RETURNS TABLE (
  student_record_id UUID,
  student_user_id UUID,
  student_id TEXT,
  full_name TEXT,
  department TEXT,
  semester TEXT
) AS $$
  SELECT s.id, s.user_id, s.student_id, s.full_name, s.department, s.semester
  FROM public.students s
  WHERE UPPER(TRIM(s.student_id)) = UPPER(TRIM(p_student_id))
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Securely link the authenticated Parent to a verified Student ID
CREATE OR REPLACE FUNCTION public.link_parent_to_student(p_student_id TEXT)
RETURNS JSONB AS $$
DECLARE
  v_role TEXT;
  v_parent_id UUID;
  v_student RECORD;
BEGIN
  v_role := public.get_user_role();
  IF v_role <> 'Parent' THEN
    RAISE EXCEPTION 'Only Parent accounts can link to a student.';
  END IF;

  SELECT id, user_id, student_id, full_name, department, semester
  INTO v_student
  FROM public.students
  WHERE UPPER(TRIM(student_id)) = UPPER(TRIM(p_student_id))
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid Student ID: % was not found.', p_student_id;
  END IF;

  INSERT INTO public.parents (user_id)
  VALUES (auth.uid())
  ON CONFLICT (user_id) DO NOTHING;

  SELECT id INTO v_parent_id FROM public.parents WHERE user_id = auth.uid();

  INSERT INTO public.parent_student_links (parent_user_id, student_user_id, parent_id, student_id)
  VALUES (auth.uid(), v_student.user_id, v_parent_id, v_student.id)
  ON CONFLICT (parent_user_id) DO UPDATE
    SET student_user_id = EXCLUDED.student_user_id,
        student_id = EXCLUDED.student_id;

  RETURN jsonb_build_object(
    'student_id', v_student.student_id,
    'student_user_id', v_student.user_id,
    'full_name', v_student.full_name,
    'department', v_student.department,
    'semester', v_student.semester
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_own_student(target_student_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = target_student_id AND s.user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.get_my_mentor_id()
RETURNS UUID AS $$
  SELECT id FROM public.mentors WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_mentor_of(target_student_id UUID)
RETURNS BOOLEAN AS $$
  SELECT public.get_user_role() = 'Mentor' AND EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = target_student_id
      AND (s.advisor_mentor_id = public.get_my_mentor_id() OR s.advisor_mentor_id IS NULL)
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_timetables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discipline_records ENABLE ROW LEVEL SECURITY;

-- Profiles: users read/update own profile; mentors can read student/mentor profiles
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.get_user_role() = 'Mentor');
CREATE POLICY "profiles_insert" ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Students: own record, authorized mentor, or linked parent
CREATE POLICY "students_select" ON public.students FOR SELECT
  USING (user_id = auth.uid() OR public.is_mentor_of(id) OR public.is_parent_of(id));
CREATE POLICY "students_insert" ON public.students FOR INSERT
  WITH CHECK (user_id = auth.uid() OR public.get_user_role() = 'Mentor');
CREATE POLICY "students_update" ON public.students FOR UPDATE
  USING (user_id = auth.uid() OR public.is_mentor_of(id));

-- Mentors: readable by authenticated users, editable by self
CREATE POLICY "mentors_select" ON public.mentors FOR SELECT
  USING (auth.role() = 'authenticated');
CREATE POLICY "mentors_write" ON public.mentors FOR ALL
  USING (user_id = auth.uid());

-- Parents: readable/editable by self or mentor
CREATE POLICY "parents_select" ON public.parents FOR SELECT
  USING (user_id = auth.uid() OR public.get_user_role() = 'Mentor');
CREATE POLICY "parents_write" ON public.parents FOR ALL
  USING (user_id = auth.uid());

-- Parent-Student Links: Parents only see their own link; linking happens via secure RPC
CREATE POLICY "links_select" ON public.parent_student_links FOR SELECT
  USING (
    parent_user_id = auth.uid()
    OR student_user_id = auth.uid()
    OR public.get_user_role() = 'Mentor'
  );

-- Academic Marks: Authorized Mentors manage; Students & linked Parents read-only
CREATE POLICY "marks_select" ON public.academic_marks FOR SELECT
  USING (public.is_own_student(student_id) OR public.is_parent_of(student_id) OR public.is_mentor_of(student_id));
CREATE POLICY "marks_mentor_write" ON public.academic_marks FOR ALL
  USING (public.is_mentor_of(student_id))
  WITH CHECK (public.is_mentor_of(student_id));

-- Attendance: Authorized Mentors manage; Students & linked Parents read-only
CREATE POLICY "attendance_select" ON public.attendance_records FOR SELECT
  USING (public.is_own_student(student_id) OR public.is_parent_of(student_id) OR public.is_mentor_of(student_id));
CREATE POLICY "attendance_mentor_write" ON public.attendance_records FOR ALL
  USING (public.is_mentor_of(student_id))
  WITH CHECK (public.is_mentor_of(student_id));

-- Assignments: Mentors manage; Students & linked Parents read
CREATE POLICY "assignments_select" ON public.assignments FOR SELECT
  USING (
    public.get_user_role() = 'Mentor'
    OR student_id IS NULL
    OR public.is_own_student(student_id)
    OR public.is_parent_of(student_id)
  );
CREATE POLICY "assignments_mentor_write" ON public.assignments FOR ALL
  USING (public.get_user_role() = 'Mentor');

-- Assignment Submissions: Students submit own; Mentors review & grade; Parents read child's
CREATE POLICY "submissions_select" ON public.assignment_submissions FOR SELECT
  USING (public.is_own_student(student_id) OR public.is_parent_of(student_id) OR public.get_user_role() = 'Mentor');
CREATE POLICY "submissions_student_insert" ON public.assignment_submissions FOR INSERT
  WITH CHECK (public.is_own_student(student_id));
CREATE POLICY "submissions_update" ON public.assignment_submissions FOR UPDATE
  USING (public.is_own_student(student_id) OR public.get_user_role() = 'Mentor');

-- Quizzes & Quiz Submissions
CREATE POLICY "quizzes_select" ON public.quizzes FOR SELECT
  USING (auth.role() = 'authenticated');
CREATE POLICY "quizzes_mentor_write" ON public.quizzes FOR ALL
  USING (public.get_user_role() = 'Mentor');

CREATE POLICY "quiz_subs_select" ON public.quiz_submissions FOR SELECT
  USING (public.is_own_student(student_id) OR public.is_parent_of(student_id) OR public.get_user_role() = 'Mentor');
CREATE POLICY "quiz_subs_student_insert" ON public.quiz_submissions FOR INSERT
  WITH CHECK (public.is_own_student(student_id));

-- Student Personal Notes, Study Plans, Study Resources, Focus Sessions (Student-owned)
CREATE POLICY "student_notes_own" ON public.student_notes FOR ALL
  USING (public.is_own_student(student_id));
CREATE POLICY "study_plans_own" ON public.study_plans FOR ALL
  USING (public.is_own_student(student_id));
CREATE POLICY "study_resources_select" ON public.study_resources FOR SELECT
  USING (student_id IS NULL OR public.is_own_student(student_id) OR public.get_user_role() = 'Mentor');
CREATE POLICY "study_resources_write" ON public.study_resources FOR ALL
  USING (public.is_own_student(student_id) OR (student_id IS NULL AND public.get_user_role() = 'Mentor'))
  WITH CHECK (public.is_own_student(student_id) OR (student_id IS NULL AND public.get_user_role() = 'Mentor'));
CREATE POLICY "focus_sessions_own" ON public.focus_sessions FOR ALL
  USING (public.is_own_student(student_id));

-- Notifications: Recipient or target role reads/marks read; Mentors create
CREATE POLICY "notifications_select" ON public.notifications FOR SELECT
  USING (
    recipient_user_id = auth.uid()
    OR target_role = 'All'
    OR target_role = public.get_user_role()
    OR public.get_user_role() = 'Mentor'
  );
CREATE POLICY "notifications_insert" ON public.notifications FOR INSERT
  WITH CHECK (public.get_user_role() = 'Mentor' OR auth.uid() = created_by);
CREATE POLICY "notifications_update" ON public.notifications FOR UPDATE
  USING (recipient_user_id = auth.uid() OR target_role = public.get_user_role() OR target_role = 'All');

-- Mentor Feedback: Mentors manage; Students & Parents read
CREATE POLICY "feedback_select" ON public.mentor_feedback FOR SELECT
  USING (
    public.get_user_role() = 'Mentor'
    OR student_id IS NULL
    OR public.is_own_student(student_id)
    OR public.is_parent_of(student_id)
  );
CREATE POLICY "feedback_mentor_write" ON public.mentor_feedback FOR ALL
  USING (public.get_user_role() = 'Mentor');

-- Timetables & Exam Schedules: Authenticated read; Mentors manage
CREATE POLICY "timetable_select" ON public.class_timetables FOR SELECT
  USING (auth.role() = 'authenticated');
CREATE POLICY "timetable_mentor_write" ON public.class_timetables FOR ALL
  USING (public.get_user_role() = 'Mentor');

CREATE POLICY "exams_select" ON public.exam_schedules FOR SELECT
  USING (auth.role() = 'authenticated');
CREATE POLICY "exams_mentor_write" ON public.exam_schedules FOR ALL
  USING (public.get_user_role() = 'Mentor');

-- Leave Requests: Parents create/view for linked child; Mentors view & approve/reject
CREATE POLICY "leave_select" ON public.leave_requests FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.parents p WHERE p.id = parent_id AND p.user_id = auth.uid())
    OR public.is_own_student(student_id)
    OR public.get_user_role() = 'Mentor'
  );
CREATE POLICY "leave_parent_insert" ON public.leave_requests FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.parents p WHERE p.id = parent_id AND p.user_id = auth.uid())
    AND public.is_parent_of(student_id)
  );
CREATE POLICY "leave_mentor_update" ON public.leave_requests FOR UPDATE
  USING (public.get_user_role() = 'Mentor');

-- Fee Records & Discipline Records: Student, linked Parent read; Mentor reads/manages
CREATE POLICY "fees_select" ON public.fee_records FOR SELECT
  USING (public.is_own_student(student_id) OR public.is_parent_of(student_id) OR public.get_user_role() = 'Mentor');
CREATE POLICY "discipline_select" ON public.discipline_records FOR SELECT
  USING (public.is_own_student(student_id) OR public.is_parent_of(student_id) OR public.get_user_role() = 'Mentor');

-- ============================================================================
-- SUPABASE STORAGE BUCKET FOR ASSIGNMENT SUBMISSIONS (PDF / DOCX)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('assignments', 'assignments', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users can upload assignment files"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'assignments');

CREATE POLICY "Authenticated users can read assignment files"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'assignments');

-- ============================================================================
-- SUPABASE REALTIME PUBLICATION FOR PARENT & STUDENT LIVE SYNC
-- ============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.academic_marks;
ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance_records;
ALTER PUBLICATION supabase_realtime ADD TABLE public.assignment_submissions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
