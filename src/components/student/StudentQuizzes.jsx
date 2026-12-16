import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import Toast from '../common/Toast';
import ProgressBar from '../common/ProgressBar';

function StudentQuizzes({ user = {} }) {
  const { quizzes, quizSubmissions, submitQuizAttempt } = useData();
  const [toast, setToast] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [reviewingQuiz, setReviewingQuiz] = useState(null);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [filterView, setFilterView] = useState('All'); // 'All' | 'Pending' | 'Completed' | 'History'

  useEffect(() => {
    if (!activeQuiz || secondsRemaining <= 0) return;
    const interval = setInterval(() => {
      setSecondsRemaining((sec) => {
        if (sec <= 1) {
          clearInterval(interval);
          handleSubmitQuiz();
          return 0;
        }
        return sec - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeQuiz, secondsRemaining]);

  const handleStartQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setReviewingQuiz(null);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setSecondsRemaining((quiz.durationMinutes || 10) * 60);
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleSelectOption = (qId, optionIdx) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;

    let score = 0;
    const questions = activeQuiz.questions || [];
    const pointsPerQuestion = questions.length > 0 ? activeQuiz.totalMarks / questions.length : 10;

    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score += pointsPerQuestion;
      }
    });

    const percentage = Math.round((score / activeQuiz.totalMarks) * 100);

    const newSubmission = {
      quizId: activeQuiz.id,
      quizTitle: activeQuiz.title,
      subject: activeQuiz.subject,
      studentId: user?.id || 'STU2026',
      studentName: user?.name || 'Aarav Sharma',
      studentRoll: user?.roll || '22CS101',
      score: Math.round(score),
      totalMarks: activeQuiz.totalMarks,
      percentage,
      submittedAt: new Date().toLocaleString(),
      answers: selectedAnswers,
      timeTakenSeconds: activeQuiz.durationMinutes * 60 - secondsRemaining,
    };

    submitQuizAttempt(newSubmission);
    setActiveQuiz(null);
    setReviewingQuiz({ quiz: activeQuiz, submission: newSubmission });
    setToast({
      message: `Quiz submitted! Score: ${newSubmission.score} / ${newSubmission.totalMarks} (${percentage}%)`,
      type: 'success',
    });
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const getSubmission = (quizId) => quizSubmissions.find((s) => s.quizId === quizId);

  const filteredQuizzes = quizzes.filter((quiz) => {
    const hasSubmitted = Boolean(getSubmission(quiz.id));
    if (filterView === 'Pending') return !hasSubmitted;
    if (filterView === 'Completed') return hasSubmitted;
    return true;
  });

  const avgQuizScore = quizSubmissions.length
    ? Math.round(quizSubmissions.reduce((acc, s) => acc + s.percentage, 0) / quizSubmissions.length)
    : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Banner */}
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              📝 Quizzes, Assessments &amp; Review History
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
              Attempt mentor-published quizzes and review past quiz scores, answers, and faculty explanations.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['All', 'Pending', 'Completed', 'History'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={filterView === tab ? 'btn-primary' : 'btn-secondary'}
                style={{ width: 'auto', padding: '6px 14px', fontSize: '0.85rem' }}
                onClick={() => setFilterView(tab)}
              >
                {tab === 'History' ? '📊 Quiz History' : tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ACTIVE QUIZ TAKING INTERFACE */}
      {activeQuiz && (
        <section className="card" style={{ border: '2px solid var(--primary-medium)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                {activeQuiz.subject}
              </span>
              <h3 style={{ margin: '6px 0 0 0', color: 'var(--primary-dark)', fontSize: '1.3rem' }}>{activeQuiz.title}</h3>
            </div>
            <div style={{ backgroundColor: secondsRemaining < 120 ? '#fee2e2' : '#eff6ff', color: secondsRemaining < 120 ? '#dc2626' : 'var(--primary-medium)', padding: '8px 16px', borderRadius: '24px', fontWeight: 'bold' }}>
              ⏱️ Time Left: {formatTime(secondsRemaining)}
            </div>
          </div>

          <div style={{ marginTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              <span>Question {currentQuestionIndex + 1} of {activeQuiz.questions.length}</span>
              <span>{Math.round(((currentQuestionIndex + 1) / activeQuiz.questions.length) * 100)}% Completed</span>
            </div>
            <ProgressBar percentage={Math.round(((currentQuestionIndex + 1) / activeQuiz.questions.length) * 100)} height="8px" />
          </div>

          {(() => {
            const currentQ = activeQuiz.questions[currentQuestionIndex];
            const currentSelected = selectedAnswers[currentQ.id];
            return (
              <div style={{ marginTop: '24px' }}>
                <h4 style={{ fontSize: '1.15rem', color: 'var(--primary-dark)', margin: '0 0 18px 0' }}>
                  {currentQuestionIndex + 1}. {currentQ.questionText}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {currentQ.options.map((opt, oIdx) => {
                    const isSelected = currentSelected === oIdx;
                    return (
                      <div
                        key={oIdx}
                        onClick={() => handleSelectOption(currentQ.id, oIdx)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '14px 18px',
                          borderRadius: '8px',
                          border: `2px solid ${isSelected ? 'var(--primary-medium)' : 'var(--border-color)'}`,
                          backgroundColor: isSelected ? 'var(--primary-subtle)' : 'var(--bg-white)',
                          cursor: 'pointer',
                        }}
                      >
                        <strong>{String.fromCharCode(65 + oIdx)}.</strong>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={currentQuestionIndex === 0}
                    onClick={() => setCurrentQuestionIndex((i) => i - 1)}
                  >
                    ← Previous
                  </button>
                  {currentQuestionIndex < activeQuiz.questions.length - 1 ? (
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ width: 'auto' }}
                      onClick={() => setCurrentQuestionIndex((i) => i + 1)}
                    >
                      Next →
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ width: 'auto', background: '#16a34a' }}
                      onClick={handleSubmitQuiz}
                    >
                      🏁 Submit Quiz
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </section>
      )}

      {/* REVIEW ANSWERS / RESULT PANEL */}
      {reviewingQuiz && (
        <section className="card" style={{ border: '2px solid var(--primary-medium)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <span style={{ backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                {reviewingQuiz.quiz.subject}
              </span>
              <h3 style={{ margin: '6px 0 0 0', color: 'var(--primary-dark)', fontSize: '1.3rem' }}>
                Scorecard &amp; Solution Review: {reviewingQuiz.quiz.title}
              </h3>
            </div>
            <button type="button" className="btn-secondary" onClick={() => setReviewingQuiz(null)}>
              ✖ Close Review
            </button>
          </div>

          <div
            style={{
              backgroundColor: reviewingQuiz.submission.percentage >= 60 ? '#f0fdf4' : '#fef2f2',
              border: `2px solid ${reviewingQuiz.submission.percentage >= 60 ? '#86efac' : '#fca5a5'}`,
              borderRadius: '10px',
              padding: '18px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '20px',
            }}
          >
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Assessment Result</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 'bold' }}>
                {reviewingQuiz.submission.score} / {reviewingQuiz.submission.totalMarks} ({reviewingQuiz.submission.percentage}%)
              </div>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Submitted: {reviewingQuiz.submission.submittedAt}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {reviewingQuiz.quiz.questions.map((q, idx) => {
              const studentAnswerIdx = reviewingQuiz.submission.answers[q.id];
              const isCorrect = studentAnswerIdx === q.correctIndex;
              return (
                <div
                  key={q.id || idx}
                  style={{
                    padding: '16px',
                    borderRadius: '8px',
                    border: `1px solid ${isCorrect ? '#86efac' : '#fca5a5'}`,
                    backgroundColor: '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <strong>Question {idx + 1}</strong>
                    <span style={{ fontWeight: 'bold', color: isCorrect ? '#16a34a' : '#dc2626' }}>
                      {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                    </span>
                  </div>
                  <p style={{ margin: '0 0 10px 0' }}>{q.questionText}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px', fontSize: '0.88rem' }}>
                    {q.options.map((opt, oIdx) => {
                      const isTargetCorrect = q.correctIndex === oIdx;
                      const isStudentPick = studentAnswerIdx === oIdx;
                      return (
                        <div
                          key={oIdx}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '6px',
                            backgroundColor: isTargetCorrect ? '#dcfce7' : isStudentPick ? '#fee2e2' : '#f8fafc',
                            border: `1px solid ${isTargetCorrect ? '#86efac' : isStudentPick ? '#fca5a5' : 'var(--border-color)'}`,
                          }}
                        >
                          <strong>{String.fromCharCode(65 + oIdx)}:</strong> {opt}
                        </div>
                      );
                    })}
                  </div>
                  {q.explanation && (
                    <div style={{ marginTop: '10px', backgroundColor: '#f1f5f9', padding: '10px 12px', borderRadius: '6px', fontSize: '0.85rem' }}>
                      💡 <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* QUIZ HISTORY & PERFORMANCE VIEW */}
      {filterView === 'History' ? (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, color: 'var(--primary-dark)' }}>📊 Quiz Attempt History &amp; Performance</h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Total Attempted: <strong>{quizSubmissions.length}</strong> · Average Accuracy: <strong>{avgQuizScore}%</strong>
              </p>
            </div>
          </div>

          {quizSubmissions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No quizzes attempted yet.</p>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Quiz Title</th>
                    <th>Subject</th>
                    <th>Date Attempted</th>
                    <th>Score</th>
                    <th>Percentage</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {quizSubmissions.map((sub, idx) => {
                    const quizObj = quizzes.find((q) => q.id === sub.quizId);
                    return (
                      <tr key={sub.quizId + idx}>
                        <td><strong>{quizObj?.title || sub.quizTitle || sub.quizId}</strong></td>
                        <td>{quizObj?.subject || sub.subject || 'Course Quiz'}</td>
                        <td>{sub.submittedAt}</td>
                        <td><strong>{sub.score} / {sub.totalMarks}</strong></td>
                        <td>
                          <span className={`badge ${sub.percentage >= 75 ? 'badge-excellent' : 'badge-ontrack'}`}>
                            {sub.percentage}%
                          </span>
                        </td>
                        <td>
                          {quizObj && (
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                              onClick={() => setReviewingQuiz({ quiz: quizObj, submission: sub })}
                            >
                              Review Answers
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        /* QUIZ LIST */
        <section>
          <h3 style={{ margin: '0 0 16px 0', color: 'var(--primary-dark)', fontSize: '1.3rem' }}>
            📚 Available Course Quizzes ({filteredQuizzes.length})
          </h3>
          {filteredQuizzes.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
              No quizzes match this filter.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {filteredQuizzes.map((quiz) => {
                const submission = getSubmission(quiz.id);
                return (
                  <article key={quiz.id} className="card" style={{ borderLeft: `5px solid ${submission ? '#16a34a' : 'var(--primary-medium)'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <span style={{ backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)', padding: '3px 8px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                          📚 {quiz.subject} · ⏱️ {quiz.durationMinutes}m · ❓ {quiz.questions?.length || 0} Questions
                        </span>
                        <h4 style={{ margin: '8px 0 4px 0', color: 'var(--primary-dark)', fontSize: '1.2rem' }}>{quiz.title}</h4>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{quiz.description}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.15rem', fontWeight: 'bold' }}>{quiz.totalMarks} Marks</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Due: {quiz.dueDate}</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        👨‍🏫 Mentor: <strong>{quiz.mentorName}</strong>
                      </div>
                      {submission ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span className="badge badge-excellent">
                            Score: {submission.score}/{submission.totalMarks} ({submission.percentage}%)
                          </span>
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => setReviewingQuiz({ quiz, submission })}
                          >
                            📊 Review Answers
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ width: 'auto' }}
                          onClick={() => handleStartQuiz(quiz)}
                        >
                          🚀 Start Quiz
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default StudentQuizzes;
