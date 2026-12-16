import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import ProgressBar from '../common/ProgressBar';
import Toast from '../common/Toast';

/**
 * MentorAttendance Component
 * Enables Mentors to view mentee attendance, mark/update attendance records,
 * inspect monthly attendance reports, spot low-attendance students (< 75%),
 * and review parent-submitted leave requests.
 */
function MentorAttendance({ user = {} }) {
  const {
    studentsProgress,
    attendanceByStudent,
    subjectAttendance: defaultSubjects,
    attendanceLog: defaultLog,
    attendanceSummary: defaultSummary,
    leaveRequests,
    markAttendanceRecord,
    updateLeaveRequestStatus,
  } = useData();

  const [selectedStudentId, setSelectedStudentId] = useState('STU2026');

  const selectedStudentObj = studentsProgress.find((s) => s.id === selectedStudentId);
  const selectedAtt = attendanceByStudent[selectedStudentId] || {
    summary: defaultSummary,
    subjects: defaultSubjects,
    log: defaultLog,
  };
  const subjectAttendance = selectedAtt.subjects;
  const attendanceSummary = selectedAtt.summary;
  const attendanceLog = selectedAtt.log;
  const [subject, setSubject] = useState('Applied Statistics');
  const [classDate, setClassDate] = useState('2026-12-16');
  const [timeSlot, setTimeSlot] = useState('09:00 - 10:00 AM');
  const [room, setRoom] = useState('LH-201');
  const [status, setStatus] = useState('Present');
  const [remarks, setRemarks] = useState('');
  const [toast, setToast] = useState(null);

  const lowAttendanceStudents = studentsProgress.filter((s) => s.attendance < 75);

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    await markAttendanceRecord({
      studentId: selectedStudentId,
      subject,
      classDate,
      timeSlot,
      room,
      status,
      remarks: remarks.trim(),
      facultyName: user?.name || 'Dr. Ramesh Verma',
    });
    const studentName = studentsProgress.find((s) => s.id === selectedStudentId)?.name || 'Student';
    setToast({
      message: `Marked ${studentName} as ${status} in ${subject}. Student & Parent views updated!`,
      type: 'success',
    });
    setRemarks('');
  };

  const handleLeaveAction = async (leaveId, nextStatus) => {
    const note =
      nextStatus === 'Approved'
        ? 'Leave approved by mentor. Please cover missed class notes.'
        : 'Leave declined due to low attendance standing.';
    await updateLeaveRequestStatus({ leaveId, status: nextStatus, mentorRemarks: note });
    setToast({ message: `Leave request ${nextStatus.toLowerCase()}.`, type: 'info' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
          📅 Mentor Attendance &amp; Leave Management
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
          Mark class attendance, monitor monthly attendance reports, identify shortage risks, and process parent leave requests.
        </p>
      </div>

      {/* Low Attendance Alert Summary */}
      {lowAttendanceStudents.length > 0 && (
        <div className="card" style={{ backgroundColor: '#fff1f2', border: '1px solid #fecdd3', borderLeft: '5px solid #e11d48' }}>
          <h3 style={{ margin: '0 0 8px 0', color: '#9f1239' }}>
            ⚠️ Low Attendance Alert (&lt; 75% Mandatory Threshold)
          </h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {lowAttendanceStudents.map((s) => (
              <span key={s.id} style={{ backgroundColor: '#ffe4e6', color: '#9f1239', padding: '5px 12px', borderRadius: '8px', fontSize: '0.86rem', fontWeight: '600' }}>
                {s.name} ({s.roll}): {s.attendance}%
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Mark / Update Attendance Form */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>✏️ Mark / Update Class Attendance</h3>
        <form onSubmit={handleMarkAttendance} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <div>
            <label className="form-label" htmlFor="att-student">Mentee</label>
            <select id="att-student" className="form-select" value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)}>
              {studentsProgress.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.roll})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="att-subject">Subject</label>
            <select id="att-subject" className="form-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {subjectAttendance.map((sub) => (
                <option key={sub.id} value={sub.subject}>{sub.subject}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="att-date">Date</label>
            <input id="att-date" type="date" className="form-input" value={classDate} onChange={(e) => setClassDate(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="att-status">Status</label>
            <select id="att-status" className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Present">✓ Present</option>
              <option value="Absent">✗ Absent</option>
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="att-room">Room / Time</label>
            <input id="att-room" type="text" className="form-input" value={room} onChange={(e) => setRoom(e.target.value)} placeholder="LH-201" />
          </div>
          <div>
            <label className="form-label" htmlFor="att-remarks">Remarks</label>
            <input id="att-remarks" type="text" className="form-input" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional note..." />
          </div>
          <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
            💾 Save Attendance
          </button>
        </form>
      </section>

      {/* Monthly / Subject Report for Primary Mentee */}
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ margin: 0, color: 'var(--primary-dark)' }}>
            📊 Monthly &amp; Subject Attendance Report ({selectedStudentObj?.name || 'Student'} — Overall: {attendanceSummary.overallPercentage}%)
          </h3>
        </div>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Held</th>
                <th>Attended</th>
                <th>Absent</th>
                <th>Percentage</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {subjectAttendance.map((sub) => (
                <tr key={sub.id}>
                  <td><strong>{sub.subject}</strong></td>
                  <td>{sub.conducted}</td>
                  <td style={{ color: '#16a34a', fontWeight: '600' }}>{sub.attended}</td>
                  <td style={{ color: '#dc2626', fontWeight: '600' }}>{sub.absent}</td>
                  <td style={{ minWidth: '140px' }}>
                    <div style={{ fontWeight: '700', fontSize: '0.84rem' }}>{sub.percentage}%</div>
                    <ProgressBar percentage={sub.percentage} height="6px" />
                  </td>
                  <td>
                    <span className={`badge ${sub.percentage < 75 ? 'badge-needs-support' : 'badge-excellent'}`}>
                      {sub.percentage < 75 ? 'Low Attendance' : 'Eligible'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Parent Leave Requests Approval Queue */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          📝 Parent Leave Requests ({leaveRequests.length})
        </h3>
        {leaveRequests.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No leave requests submitted.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {leaveRequests.map((req) => (
              <div key={req.id} style={{ padding: '12px 14px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <strong>{req.studentName}</strong> (Submitted by {req.parentName}) · 📅 {req.startDate} to {req.endDate}
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Reason: {req.reason}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className={`badge ${req.status === 'Approved' ? 'badge-excellent' : req.status === 'Rejected' ? 'badge-needs-support' : 'badge-ontrack'}`}>
                    {req.status}
                  </span>
                  {req.status === 'Pending' && (
                    <>
                      <button type="button" className="btn-primary" style={{ width: 'auto', padding: '5px 12px', fontSize: '0.8rem', background: '#16a34a' }} onClick={() => handleLeaveAction(req.id, 'Approved')}>
                        ✓ Approve
                      </button>
                      <button type="button" className="btn-secondary" style={{ padding: '5px 12px', fontSize: '0.8rem', color: '#dc2626' }} onClick={() => handleLeaveAction(req.id, 'Rejected')}>
                        ✕ Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Attendance Log */}
      <section className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>🕒 Recent Attendance Entries</h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Date &amp; Time</th>
                <th>Subject</th>
                <th>Room</th>
                <th>Status</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {attendanceLog.slice(0, 8).map((log) => (
                <tr key={log.id}>
                  <td><strong>{log.date}</strong> <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({log.time})</span></td>
                  <td>{log.subject}</td>
                  <td>{log.room}</td>
                  <td>
                    <span className={`badge ${log.status === 'Present' ? 'badge-excellent' : 'badge-needs-support'}`}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{log.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default MentorAttendance;
