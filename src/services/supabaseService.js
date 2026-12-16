import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export { isSupabaseConfigured };


export async function updateStudentTableProfile(studentRecordId, updates) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return null;
  const { data, error } = await supabase
    .from('students')
    .update({
      full_name: updates.name,
      email: updates.email,
      department: updates.department,
      semester: updates.semester,
    })
    .eq('id', studentRecordId)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateMentorTableProfile(mentorRecordId, updates) {
  if (!isSupabaseConfigured || !supabase || !mentorRecordId) return null;
  const { data, error } = await supabase
    .from('mentors')
    .update({
      designation: updates.designation,
      department: updates.department,
      cabin: updates.cabin,
      office_hours: updates.officeHours,
      specialization: updates.specialization,
    })
    .eq('id', mentorRecordId)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchAuthorizedMenteesFromDb() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('student_id', { ascending: true });
  if (error) throw error;
  return data || [];
}


export async function fetchMarksFromDb(studentRecordId = null) {
  if (!isSupabaseConfigured || !supabase) return [];
  let query = supabase.from('academic_marks').select('*, students(student_id)');
  if (studentRecordId) {
    query = query.eq('student_id', studentRecordId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function upsertMarkInDb({ studentRecordId, mentorRecordId, subject, obtained, total = 100, semester = 'Sem 6' }) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return null;
  const { data: existing } = await supabase
    .from('academic_marks')
    .select('id')
    .eq('student_id', studentRecordId)
    .eq('subject', subject)
    .maybeSingle();

  if (existing?.id) {
    const { data, error } = await supabase
      .from('academic_marks')
      .update({ obtained_marks: obtained, total_marks: total })
      .eq('id', existing.id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase
    .from('academic_marks')
    .insert({
      student_id: studentRecordId,
      mentor_id: mentorRecordId || null,
      subject,
      semester,
      obtained_marks: obtained,
      total_marks: total,
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── ATTENDANCE ──────────────────────────────────────────────────────────────
export async function fetchAttendanceFromDb(studentRecordId = null) {
  if (!isSupabaseConfigured || !supabase) return [];
  let query = supabase
    .from('attendance_records')
    .select('*, students(student_id)')
    .order('class_date', { ascending: false });
  if (studentRecordId) {
    query = query.eq('student_id', studentRecordId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function insertAttendanceInDb({ studentRecordId, mentorRecordId, subject, classDate, timeSlot, room, status, remarks }) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return null;
  const { data, error } = await supabase
    .from('attendance_records')
    .insert({
      student_id: studentRecordId,
      mentor_id: mentorRecordId || null,
      subject,
      class_date: classDate,
      time_slot: timeSlot,
      room,
      status,
      remarks,
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── ASSIGNMENTS & SUBMISSIONS ───────────────────────────────────────────────
export async function fetchAssignmentsFromDb() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('assignments')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function insertAssignmentInDb({ mentorRecordId, title, subject, description, targetGroup, dueDate, maxMarks, resourceUrl }) {
  if (!isSupabaseConfigured || !supabase || !mentorRecordId) return null;
  const { data, error } = await supabase
    .from('assignments')
    .insert({
      mentor_id: mentorRecordId,
      title,
      subject,
      description,
      target_group: targetGroup,
      due_date: dueDate,
      max_marks: maxMarks,
      resource_url: resourceUrl,
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchSubmissionsFromDb(studentRecordId = null) {
  if (!isSupabaseConfigured || !supabase) return [];
  let query = supabase
    .from('assignment_submissions')
    .select('*, students(student_id, full_name, roll_number)');
  if (studentRecordId) {
    query = query.eq('student_id', studentRecordId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function upsertSubmissionInDb({ assignmentId, studentRecordId, fileName, fileUrl, fileType, studentNotes }) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return null;
  const { data, error } = await supabase
    .from('assignment_submissions')
    .upsert(
      {
        assignment_id: assignmentId,
        student_id: studentRecordId,
        file_name: fileName,
        file_url: fileUrl,
        file_type: fileType,
        student_notes: studentNotes,
        status: 'Submitted',
      },
      { onConflict: 'assignment_id,student_id' }
    )
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateSubmissionGradeInDb({ submissionId, marksObtained, mentorFeedbackText }) {
  if (!isSupabaseConfigured || !supabase || !submissionId) return null;
  const { data, error } = await supabase
    .from('assignment_submissions')
    .update({
      status: 'Graded',
      marks_obtained: marksObtained,
      mentor_feedback: mentorFeedbackText,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', submissionId)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── QUIZZES & SUBMISSIONS ───────────────────────────────────────────────────
export async function fetchQuizzesFromDb() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('quizzes')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function insertQuizInDb({ mentorRecordId, title, subject, description, targetAudience, durationMinutes, totalMarks, dueDate, questions }) {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase
    .from('quizzes')
    .insert({
      mentor_id: mentorRecordId || null,
      title,
      subject,
      description,
      target_audience: targetAudience,
      duration_minutes: durationMinutes,
      total_marks: totalMarks,
      due_date: dueDate,
      questions,
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function deleteQuizInDb(quizId) {
  if (!isSupabaseConfigured || !supabase || !quizId) return;
  const { error } = await supabase.from('quizzes').delete().eq('id', quizId);
  if (error) throw error;
}

export async function fetchQuizSubmissionsFromDb(studentRecordId = null) {
  if (!isSupabaseConfigured || !supabase) return [];
  let query = supabase
    .from('quiz_submissions')
    .select('*, students(student_id, full_name, roll_number)');
  if (studentRecordId) {
    query = query.eq('student_id', studentRecordId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function insertQuizSubmissionInDb({ quizId, studentRecordId, score, totalMarks, percentage, answers, timeTakenSeconds }) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return null;
  const { data, error } = await supabase
    .from('quiz_submissions')
    .upsert(
      {
        quiz_id: quizId,
        student_id: studentRecordId,
        score,
        total_marks: totalMarks,
        percentage,
        answers,
        time_taken_seconds: timeTakenSeconds,
      },
      { onConflict: 'quiz_id,student_id' }
    )
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── STUDENT NOTES, PLANS, RESOURCES, FOCUS SESSIONS ─────────────────────────
export async function fetchPersonalNotesFromDb(studentRecordId) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return [];
  const { data, error } = await supabase
    .from('student_notes')
    .select('*')
    .eq('student_id', studentRecordId)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function upsertPersonalNoteInDb({ id, studentRecordId, title, category, content }) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return null;
  if (id && /^[0-9a-f-]{36}$/i.test(String(id))) {
    const { data, error } = await supabase
      .from('student_notes')
      .update({ title, category, content })
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from('student_notes')
    .insert({ student_id: studentRecordId, title, category, content })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function deletePersonalNoteInDb(noteId) {
  if (!isSupabaseConfigured || !supabase || !noteId) return;
  await supabase.from('student_notes').delete().eq('id', noteId);
}

export async function fetchStudyPlansFromDb(studentRecordId) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return [];
  const { data, error } = await supabase
    .from('study_plans')
    .select('*')
    .eq('student_id', studentRecordId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function insertStudyPlanInDb({ studentRecordId, title, subject, planType, dueDate, reminderTime }) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return null;
  const { data, error } = await supabase
    .from('study_plans')
    .insert({
      student_id: studentRecordId,
      title,
      subject,
      plan_type: planType,
      due_date: dueDate,
      reminder_time: reminderTime,
      completed: false,
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function toggleStudyPlanInDb(planId, completed) {
  if (!isSupabaseConfigured || !supabase || !planId) return;
  await supabase.from('study_plans').update({ completed }).eq('id', planId);
}

export async function deleteStudyPlanInDb(planId) {
  if (!isSupabaseConfigured || !supabase || !planId) return;
  await supabase.from('study_plans').delete().eq('id', planId);
}

export async function fetchStudyResourcesFromDb() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('study_resources')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function insertStudyResourceInDb({ studentRecordId, title, subject, category, resourceUrl, description }) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return null;
  const { data, error } = await supabase
    .from('study_resources')
    .insert({
      student_id: studentRecordId,
      title,
      subject,
      category,
      resource_url: resourceUrl,
      description,
      file_size: resourceUrl ? 'External Link' : 'Saved Note',
      is_in_locker: true,
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function deleteStudyResourceInDb(resourceId) {
  if (!isSupabaseConfigured || !supabase || !resourceId) return;
  await supabase.from('study_resources').delete().eq('id', resourceId);
}

export async function fetchFocusSessionsFromDb(studentRecordId) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return [];
  const { data, error } = await supabase
    .from('focus_sessions')
    .select('*')
    .eq('student_id', studentRecordId)
    .order('completed_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function insertFocusSessionInDb({ studentRecordId, sessionType, durationMinutes }) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return null;
  const { data, error } = await supabase
    .from('focus_sessions')
    .insert({
      student_id: studentRecordId,
      session_type: sessionType,
      duration_minutes: durationMinutes,
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── NOTIFICATIONS, FEEDBACK, TIMETABLE, EXAMS ───────────────────────────────
export async function fetchNotificationsFromDb() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function insertNotificationInDb({ targetRole, category, title, message, createdBy }) {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      target_role: targetRole,
      category,
      title,
      message,
      created_by: createdBy || null,
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function markNotificationReadInDb(notifId) {
  if (!isSupabaseConfigured || !supabase || !notifId) return;
  await supabase.from('notifications').update({ is_read: true }).eq('id', notifId);
}

export async function fetchMentorFeedbackFromDb() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('mentor_feedback')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function insertMentorFeedbackInDb({ mentorRecordId, studentRecordId, studentName, subject, feedbackText, suggestions }) {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase
    .from('mentor_feedback')
    .insert({
      mentor_id: mentorRecordId || null,
      student_id: studentRecordId || null,
      student_name: studentName,
      subject,
      feedback_text: feedbackText,
      improvement_suggestions: suggestions,
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function deleteMentorFeedbackInDb(feedbackId) {
  if (!isSupabaseConfigured || !supabase || !feedbackId) return;
  await supabase.from('mentor_feedback').delete().eq('id', feedbackId);
}

export async function fetchTimetableFromDb() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('class_timetables')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function upsertTimetableInDb({ id, mentorRecordId, entry }) {
  if (!isSupabaseConfigured || !supabase) return null;
  const payload = {
    mentor_id: mentorRecordId || null,
    subject: entry.subject,
    subject_code: entry.subjectCode,
    day_of_week: entry.dayOfWeek,
    class_date: entry.classDate || null,
    start_time: entry.startTime,
    end_time: entry.endTime,
    room: entry.room,
    target_section: entry.targetSection || 'CSE-A',
    details: entry.details,
  };
  if (id && /^[0-9a-f-]{36}$/i.test(String(id))) {
    const { data, error } = await supabase
      .from('class_timetables')
      .update(payload)
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from('class_timetables')
    .insert(payload)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function deleteTimetableInDb(entryId) {
  if (!isSupabaseConfigured || !supabase || !entryId) return;
  await supabase.from('class_timetables').delete().eq('id', entryId);
}

export async function fetchExamSchedulesFromDb() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('exam_schedules')
    .select('*')
    .order('exam_date', { ascending: true });
  if (error) throw error;
  return data || [];
}

// ─── LEAVE REQUESTS, FEES & DISCIPLINE ───────────────────────────────────────
export async function fetchLeaveRequestsFromDb(studentRecordId = null) {
  if (!isSupabaseConfigured || !supabase) return [];
  let query = supabase
    .from('leave_requests')
    .select('*, students(student_id, full_name)')
    .order('created_at', { ascending: false });
  if (studentRecordId) {
    query = query.eq('student_id', studentRecordId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function insertLeaveRequestInDb({ parentRecordId, studentRecordId, startDate, endDate, reason }) {
  if (!isSupabaseConfigured || !supabase || !parentRecordId || !studentRecordId) return null;
  const { data, error } = await supabase
    .from('leave_requests')
    .insert({
      parent_id: parentRecordId,
      student_id: studentRecordId,
      start_date: startDate,
      end_date: endDate,
      reason,
      status: 'Pending',
    })
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateLeaveRequestStatusInDb({ leaveId, status, mentorRemarks }) {
  if (!isSupabaseConfigured || !supabase || !leaveId) return;
  await supabase
    .from('leave_requests')
    .update({ status, mentor_remarks: mentorRemarks })
    .eq('id', leaveId);
}

export async function fetchFeesFromDb(studentRecordId) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return [];
  const { data, error } = await supabase
    .from('fee_records')
    .select('*')
    .eq('student_id', studentRecordId);
  if (error) throw error;
  return data || [];
}

export async function fetchDisciplineFromDb(studentRecordId) {
  if (!isSupabaseConfigured || !supabase || !studentRecordId) return [];
  const { data, error } = await supabase
    .from('discipline_records')
    .select('*')
    .eq('student_id', studentRecordId);
  if (error) throw error;
  return data || [];
}
