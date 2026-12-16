import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import ProgressBar from '../common/ProgressBar';
import Toast from '../common/Toast';

/**
 * StudentPlanner Component
 * Daily & Weekly Study Planner with subject-wise goals,
 * deadlines, reminders, and completion tracking.
 */
function StudentPlanner() {
  const { studyPlans, addStudyPlan, toggleStudyPlan, deleteStudyPlan } = useData();

  const [planTypeFilter, setPlanTypeFilter] = useState('all'); // 'all' | 'daily' | 'weekly'
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('DBMS & SQL');
  const [planType, setPlanType] = useState('daily');
  const [dueDate, setDueDate] = useState('2026-12-16');
  const [reminderTime, setReminderTime] = useState('19:00');
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const subjects = ['DBMS & SQL', 'Applied Statistics', 'OOPS in Java', 'FEE (Electrical Eng.)', 'Database Systems Lab', 'General'];

  const handleCreate = (e) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Please enter a study goal of at least 3 characters.');
      return;
    }
    if (!dueDate) {
      setError('Please select a target deadline date.');
      return;
    }
    setError('');

    addStudyPlan({
      title: title.trim(),
      subject,
      planType,
      dueDate,
      reminderTime,
    });
    setTitle('');
    setToast({ message: 'Study plan goal added!', type: 'success' });
  };

  const filteredPlans = studyPlans.filter((p) =>
    planTypeFilter === 'all' ? true : p.planType === planTypeFilter
  );

  const completedCount = studyPlans.filter((p) => p.completed).length;
  const totalCount = studyPlans.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const upcomingReminders = studyPlans.filter((p) => !p.completed && p.reminderTime);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              📅 Daily &amp; Weekly Study Planner
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
              Organize subject-wise study goals, set deadlines, and manage reminders.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { id: 'all', label: 'All Plans' },
              { id: 'daily', label: 'Daily' },
              { id: 'weekly', label: 'Weekly' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={planTypeFilter === tab.id ? 'btn-primary' : 'btn-secondary'}
                style={{ width: 'auto', padding: '6px 14px', fontSize: '0.85rem' }}
                onClick={() => setPlanTypeFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reminder Alert Banner */}
      {upcomingReminders.length > 0 && (
        <div className="card" style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderLeft: '5px solid #f59e0b' }}>
          <h4 style={{ margin: '0 0 6px 0', color: '#92400e' }}>⏰ Upcoming Study Reminders ({upcomingReminders.length})</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '0.86rem', color: '#78350f' }}>
            {upcomingReminders.slice(0, 3).map((r) => (
              <span key={r.id} style={{ backgroundColor: '#fef3c7', padding: '4px 10px', borderRadius: '6px' }}>
                <strong>{r.subject}:</strong> {r.title} ({r.dueDate} at {r.reminderTime})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Goal Progress */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h3 style={{ margin: 0, color: 'var(--primary-dark)' }}>🎯 Overall Study Plan Completion</h3>
          <span style={{ fontWeight: '800', color: 'var(--primary-medium)' }}>
            {completedCount} / {totalCount} ({progressPct}%)
          </span>
        </div>
        <ProgressBar percentage={progressPct} height="12px" />
      </div>

      {/* Add Study Goal Form */}
      <div className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>➕ Add New Study Task / Goal</h3>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="plan-title">Study Goal / Task</label>
            <input
              id="plan-title"
              type="text"
              className="form-input"
              placeholder="e.g. Revise BCNF & SQL Joins"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="plan-subject">Subject</label>
            <select id="plan-subject" className="form-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="plan-type">Plan Type</label>
            <select id="plan-type" className="form-select" value={planType} onChange={(e) => setPlanType(e.target.value)}>
              <option value="daily">Daily Plan</option>
              <option value="weekly">Weekly Plan</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="plan-date">Deadline</label>
            <input id="plan-date" type="date" className="form-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="plan-time">Reminder Time</label>
            <input id="plan-time" type="time" className="form-input" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} />
          </div>

          <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
            + Add Goal
          </button>
        </form>
      </div>

      {/* Tasks List */}
      <div className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          📋 Upcoming &amp; Active Study Tasks ({filteredPlans.length})
        </h3>
        {filteredPlans.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No study goals added for this view yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filteredPlans.map((plan) => (
              <div
                key={plan.id}
                className="task-item-interactive"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  border: '1px solid var(--border-color)',
                  padding: '12px 14px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                  <input
                    type="checkbox"
                    checked={plan.completed}
                    onChange={() => toggleStudyPlan(plan.id)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <div>
                    <div style={{ fontWeight: '600', textDecoration: plan.completed ? 'line-through' : 'none', color: plan.completed ? 'var(--text-muted)' : 'var(--primary-dark)' }}>
                      {plan.title}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      📚 {plan.subject} · 🏷️ {plan.planType === 'daily' ? 'Daily' : 'Weekly'} · 📅 Due: {plan.dueDate}
                      {plan.reminderTime && ` · ⏰ ${plan.reminderTime}`}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className={`badge ${plan.completed ? 'badge-excellent' : 'badge-ontrack'}`}>
                    {plan.completed ? 'Completed' : 'Upcoming'}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '4px 10px', fontSize: '0.8rem', color: '#dc2626' }}
                    onClick={() => deleteStudyPlan(plan.id)}
                    title="Delete task"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentPlanner;
