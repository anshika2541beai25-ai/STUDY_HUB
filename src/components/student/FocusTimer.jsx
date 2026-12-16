import React, { useState, useEffect } from 'react';
import { TimerIcon } from '../common/Icons';
import { useData } from '../../context/DataContext';
import Toast from '../common/Toast';





function FocusTimer() {
  const { focusHistory, addFocusSession } = useData();

  const [sessionMode, setSessionMode] = useState('focus');
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState('25');
  const [sessionLabel, setSessionLabel] = useState('DBMS & SQL Study');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let interval;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      addFocusSession({
        sessionType: sessionMode,
        durationMinutes: selectedMinutes,
        label: sessionMode === 'focus' ? sessionLabel.trim() || 'Focus Study' : 'Break Time',
      });
      setToast({
        message:
          sessionMode === 'focus'
            ? `🎉 ${selectedMinutes}-minute Focus Session completed & logged!`
            : `☕ ${selectedMinutes}-minute Break finished! Ready to focus.`,
        type: 'success',
      });
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, sessionMode, selectedMinutes, sessionLabel, addFocusSession]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSelectMode = (mode, mins) => {
    setSessionMode(mode);
    setSelectedMinutes(mins);
    setCustomMinutes(String(mins));
    setTimeLeft(mins * 60);
    setIsActive(false);
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    const mins = Math.max(1, Math.min(180, Number(customMinutes) || 25));
    setSelectedMinutes(mins);
    setCustomMinutes(String(mins));
    setTimeLeft(mins * 60);
    setIsActive(false);
  };

  const handleCompleteNow = () => {
    setIsActive(false);
    addFocusSession({
      sessionType: sessionMode,
      durationMinutes: selectedMinutes,
      label: sessionMode === 'focus' ? sessionLabel.trim() || 'Focus Study' : 'Break Time',
    });
    setTimeLeft(selectedMinutes * 60);
    setToast({ message: `Logged ${selectedMinutes}m ${sessionMode} session!`, type: 'success' });
  };

  const completedFocusSessions = focusHistory.filter((h) => h.sessionType === 'focus');
  const totalFocusMinutes = completedFocusSessions.reduce((acc, h) => acc + h.durationMinutes, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      
      <div className="card timer-card" style={{ maxWidth: '640px', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '8px', color: 'var(--primary-dark)' }}>
          <TimerIcon size={32} />
          <h2 style={{ margin: 0, fontSize: '1.7rem' }}>Pomodoro Focus &amp; Break Timer</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '20px' }}>
          Alternate between focused study blocks and restorative breaks with customizable durations.
        </p>

        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {[
            { label: '🍅 25m Focus', mode: 'focus', mins: 25 },
            { label: '📚 45m Deep Study', mode: 'focus', mins: 45 },
            { label: '☕ 5m Short Break', mode: 'break', mins: 5 },
            { label: '🌿 15m Long Break', mode: 'break', mins: 15 },
          ].map((preset) => {
            const isSelected = sessionMode === preset.mode && selectedMinutes === preset.mins;
            return (
              <button
                key={preset.label}
                type="button"
                className={isSelected ? 'btn-primary' : 'btn-secondary'}
                style={{ width: 'auto', padding: '6px 14px', fontSize: '0.85rem' }}
                onClick={() => handleSelectMode(preset.mode, preset.mins)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        
        <form
          onSubmit={handleApplyCustom}
          style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginBottom: '18px' }}
        >
          <input
            type="text"
            className="form-input"
            placeholder="Session topic (e.g. DBMS)"
            value={sessionLabel}
            onChange={(e) => setSessionLabel(e.target.value)}
            style={{ width: '210px' }}
          />
          <input
            type="number"
            min="1"
            max="180"
            className="form-input"
            value={customMinutes}
            onChange={(e) => setCustomMinutes(e.target.value)}
            style={{ width: '90px' }}
            aria-label="Custom duration in minutes"
          />
          <button type="submit" className="btn-secondary" style={{ width: 'auto' }}>
            Set Mins
          </button>
        </form>

        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: sessionMode === 'focus' ? 'var(--primary-medium)' : '#16a34a', textTransform: 'uppercase' }}>
          {sessionMode === 'focus' ? `🎯 Focus Mode — ${sessionLabel || 'Study'}` : '☕ Break Mode — Relax & Recharge'}
        </div>

        <div className="timer-display">{formatTime(timeLeft)}</div>

        <div className="timer-controls" style={{ flexWrap: 'wrap' }}>
          {!isActive ? (
            <button type="button" className="btn-primary" onClick={() => setIsActive(true)} style={{ width: 'auto', minWidth: '130px' }}>
              ▶️ Start
            </button>
          ) : (
            <button type="button" className="btn-secondary" onClick={() => setIsActive(false)} style={{ width: 'auto', minWidth: '130px' }}>
              ⏸️ Pause
            </button>
          )}
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setIsActive(false);
              setTimeLeft(selectedMinutes * 60);
            }}
          >
            🔄 Reset
          </button>
          <button type="button" className="btn-secondary" onClick={handleCompleteNow}>
            ✓ Log Session
          </button>
        </div>
      </div>

      {/* Study History & Statistics */}
      <div className="dashboard-grid">
        <div className="card" style={{ borderTop: '4px solid #2563eb' }}>
          <div className="stat-card-lbl">🍅 Focus Sessions Completed</div>
          <div className="stat-card-val">{completedFocusSessions.length}</div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #16a34a' }}>
          <div className="stat-card-lbl">⏱️ Total Focus Minutes</div>
          <div className="stat-card-val">{totalFocusMinutes} mins</div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #8b5cf6' }}>
          <div className="stat-card-lbl">☕ Breaks Taken</div>
          <div className="stat-card-val">{focusHistory.filter((h) => h.sessionType === 'break').length}</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ margin: '0 0 14px 0', color: 'var(--primary-dark)' }}>
          📜 Recent Study &amp; Break History ({focusHistory.length})
        </h3>
        {focusHistory.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>Complete a focus session to record your study history.</p>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Session Type</th>
                  <th>Topic / Label</th>
                  <th>Duration</th>
                  <th>Completed At</th>
                </tr>
              </thead>
              <tbody>
                {focusHistory.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className={`badge ${item.sessionType === 'focus' ? 'badge-ontrack' : 'badge-excellent'}`}>
                        {item.sessionType === 'focus' ? '🎯 Focus' : '☕ Break'}
                      </span>
                    </td>
                    <td><strong>{item.label}</strong></td>
                    <td>{item.durationMinutes} mins</td>
                    <td style={{ color: 'var(--text-muted)' }}>{item.completedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default FocusTimer;
