import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StudentAvatarIcon } from '../common/Icons';
import ChangePasswordCard from '../common/ChangePasswordCard';
import { LinkedChildManager } from './LinkedChildCard';

/**
 * ParentStudentDossier Component
 * Displays linked child details, academic standing, clearances,
 * linked child account management (correcting Student ID), and password update.
 */
function ParentStudentDossier() {
  const { linkedStudent } = useAuth();
  const { studentDossier } = useData();
  const { personal, academicStanding, mentor, parentContact, institutionalClearances } = studentDossier;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Linked Child Account Management */}
      <LinkedChildManager />

      {linkedStudent && (
        <>
          <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
                  👤 Comprehensive Student Academic Dossier
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
                  Official university student record file for <strong>{linkedStudent.fullName}</strong> (ID: {linkedStudent.studentId}).
                </p>
              </div>
              <span style={{ backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)', padding: '6px 14px', borderRadius: '16px', fontWeight: 'bold', fontSize: '0.85rem' }}>
                🔒 Read-Only Verified Record
              </span>
            </div>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div
                style={{
                  width: '96px',
                  height: '96px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-subtle)',
                  border: '3px solid var(--primary-medium)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <StudentAvatarIcon size={56} />
              </div>

              <div style={{ flex: 1, minWidth: '260px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <h2 style={{ margin: 0, color: 'var(--primary-dark)', fontSize: '1.8rem' }}>
                    {linkedStudent.fullName}
                  </h2>
                  <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '4px 10px', borderRadius: '12px', fontSize: '0.82rem', fontWeight: 'bold' }}>
                    Student ID: {linkedStudent.studentId}
                  </span>
                  <span style={{ backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '12px', fontSize: '0.82rem' }}>
                    Roll: {linkedStudent.roll || personal.universityRollNo}
                  </span>
                </div>

                <div style={{ marginTop: '8px', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                  <strong>{personal.program}</strong> | {linkedStudent.department}
                </div>
                <div style={{ marginTop: '4px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  {linkedStudent.semester} | Section {linkedStudent.section || personal.section}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            <section className="card">
              <h3 style={{ margin: '0 0 16px 0', color: 'var(--primary-dark)', fontSize: '1.25rem' }}>
                🎓 Academic Standing
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Cumulative CGPA</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 'bold', color: 'var(--primary-medium)' }}>{academicStanding.cgpa} / 10.0</div>
                </div>
                <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Semester SGPA</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 'bold', color: 'var(--primary-dark)' }}>{academicStanding.sgpaLastSem}</div>
                </div>
              </div>
            </section>

            <section className="card">
              <h3 style={{ margin: '0 0 16px 0', color: 'var(--primary-dark)', fontSize: '1.25rem' }}>
                📋 Institutional Clearances
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                  <span>Tuition Fee Dues:</span>
                  <strong style={{ color: '#16a34a' }}>{institutionalClearances.tuitionFeeStatus}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                  <span>Library &amp; Lab:</span>
                  <strong style={{ color: '#16a34a' }}>{institutionalClearances.libraryDues}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                  <span>Admit Card Status:</span>
                  <strong>{institutionalClearances.admitCardStatus}</strong>
                </div>
              </div>
            </section>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            <section className="card">
              <h3 style={{ margin: '0 0 12px 0', color: 'var(--primary-dark)' }}>👨‍🏫 Assigned Faculty Mentor</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' }}>
                <div><strong>Name:</strong> {mentor.name}</div>
                <div><strong>Department:</strong> {mentor.department}</div>
                <div><strong>Cabin:</strong> {mentor.cabin}</div>
                <div><strong>Email:</strong> {mentor.email}</div>
              </div>
            </section>

            <section className="card">
              <h3 style={{ margin: '0 0 12px 0', color: 'var(--primary-dark)' }}>👨‍👩‍👦 Registered Residence Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' }}>
                <div><strong>Mobile:</strong> {parentContact.registeredPhone}</div>
                <div><strong>Emergency Contact:</strong> {parentContact.emergencyContact}</div>
                <div><strong>Address:</strong> {parentContact.permanentAddress}</div>
              </div>
            </section>
          </div>
        </>
      )}

      <ChangePasswordCard />
    </div>
  );
}

export default ParentStudentDossier;
