import React, { useState, useEffect, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import Toast from '../common/Toast';

const NOTE_CATEGORIES = ['DBMS & SQL', 'Applied Statistics', 'OOPS in Java', 'FEE (Electrical Eng.)', 'General'];

/**
 * MyNotes Component (Student View)
 * Upgraded with two clean tabs:
 * 1. My Personal Study Notes (Create, Edit, Delete, Categories/Folders, Search, Autosave)
 * 2. Faculty Mentor Guidance Notes (existing synced feed from mentors)
 */
function MyNotes() {
  const { personalNotes, savePersonalNote, deletePersonalNote, mentorFeedback } = useData();

  const [activeTab, setActiveTab] = useState('personal'); // 'personal' | 'mentor'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [toast, setToast] = useState(null);

  // Personal note editor state (with autosave)
  const [editingId, setEditingId] = useState(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState('DBMS & SQL');
  const [noteContent, setNoteContent] = useState('');
  const [autosaveStatus, setAutosaveStatus] = useState('');
  const [formError, setFormError] = useState('');

  // Autosave when editing an existing personal note
  useEffect(() => {
    if (!editingId) return;
    if (!noteTitle.trim() && !noteContent.trim()) return;

    setAutosaveStatus('Saving...');
    const timer = setTimeout(() => {
      savePersonalNote({
        id: editingId,
        title: noteTitle.trim() || 'Untitled Note',
        category: noteCategory,
        content: noteContent,
      });
      setAutosaveStatus('Saved ✓');
    }, 600);

    return () => clearTimeout(timer);
  }, [editingId, noteTitle, noteCategory, noteContent]);

  const handleSaveNewNote = (e) => {
    e.preventDefault();
    if (!noteTitle.trim()) {
      setFormError('Note title is required.');
      return;
    }
    if (!noteContent.trim()) {
      setFormError('Note content cannot be empty.');
      return;
    }
    setFormError('');

    savePersonalNote({
      id: editingId || undefined,
      title: noteTitle.trim(),
      category: noteCategory,
      content: noteContent.trim(),
    });

    setToast({
      message: editingId ? 'Note updated!' : 'Personal note created!',
      type: 'success',
    });
    setEditingId(null);
    setNoteTitle('');
    setNoteContent('');
    setAutosaveStatus('');
  };

  const handleSelectEdit = (note) => {
    setEditingId(note.id);
    setNoteTitle(note.title);
    setNoteCategory(note.category || 'General');
    setNoteContent(note.content);
    setFormError('');
    setAutosaveStatus('Loaded');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setNoteTitle('');
    setNoteContent('');
    setFormError('');
    setAutosaveStatus('');
  };

  const handleDeletePersonal = (id) => {
    deletePersonalNote(id);
    if (editingId === id) handleCancelEdit();
    setToast({ message: 'Note deleted.', type: 'info' });
  };

  // Filtered personal notes
  const filteredPersonal = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return personalNotes.filter((n) => {
      const matchCat = selectedCategory === 'All' || n.category === selectedCategory;
      const matchSearch =
        !term ||
        n.title.toLowerCase().includes(term) ||
        n.content.toLowerCase().includes(term) ||
        n.category.toLowerCase().includes(term);
      return matchCat && matchSearch;
    });
  }, [personalNotes, selectedCategory, searchTerm]);

  // Filtered mentor notes
  const filteredMentorNotes = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return mentorFeedback.filter((note) => {
      const matchCat = selectedCategory === 'All' || note.subject === selectedCategory;
      const matchSearch =
        !term ||
        (note.subject && note.subject.toLowerCase().includes(term)) ||
        (note.text && note.text.toLowerCase().includes(term)) ||
        (note.mentorName && note.mentorName.toLowerCase().includes(term));
      return matchCat && matchSearch;
    });
  }, [mentorFeedback, selectedCategory, searchTerm]);

  const handleCopyNote = (note) => {
    const textToCopy = `Course: ${note.subject}\nMentor: ${note.mentorName || 'Faculty Mentor'}\nDate: ${note.date}\nGuidance: ${note.text}`;
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(textToCopy);
    }
    setToast({ message: 'Note copied to clipboard! 📋', type: 'success' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Banner */}
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              📝 My Study Notes &amp; Mentor Guidance
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '6px', fontSize: '0.95rem' }}>
              Create and organize personal study notes with folder categories and autosave, or review faculty mentor guidance.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className={activeTab === 'personal' ? 'btn-primary' : 'btn-secondary'}
              style={{ width: 'auto' }}
              onClick={() => setActiveTab('personal')}
            >
              📓 My Personal Notes ({personalNotes.length})
            </button>
            <button
              type="button"
              className={activeTab === 'mentor' ? 'btn-primary' : 'btn-secondary'}
              style={{ width: 'auto' }}
              onClick={() => setActiveTab('mentor')}
            >
              👨‍🏫 Mentor Guidance ({mentorFeedback.length})
            </button>
          </div>
        </div>
      </div>

      {/* Search & Folder Filter Bar */}
      <div className="card" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <input
            type="text"
            className="form-input"
            placeholder="🔍 Search notes by title, content, or folder..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flex: 1, minWidth: '220px' }}
          />

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['All', ...NOTE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                className={selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}
                style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'All' ? '📂 All Folders' : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeTab === 'personal' ? (
        <>
          {/* Create / Edit Personal Note Card */}
          <section className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, color: 'var(--primary-dark)' }}>
                {editingId ? '✏️ Edit Study Note' : '➕ Create New Study Note'}
              </h3>
              {autosaveStatus && (
                <span style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: '600' }}>
                  {autosaveStatus}
                </span>
              )}
            </div>

            {formError && <div className="error-message">{formError}</div>}

            <form onSubmit={handleSaveNewNote} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                <div>
                  <label className="form-label" htmlFor="note-title">Note Title</label>
                  <input
                    id="note-title"
                    type="text"
                    className="form-input"
                    placeholder="e.g. ACID Properties & Transactions"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="note-folder">Folder / Category</label>
                  <select
                    id="note-folder"
                    className="form-select"
                    value={noteCategory}
                    onChange={(e) => setNoteCategory(e.target.value)}
                  >
                    {NOTE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="note-content">Note Content</label>
                <textarea
                  id="note-content"
                  className="form-textarea"
                  rows="4"
                  placeholder="Write your study notes, formulas, or key takeaways here..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
                  {editingId ? '💾 Done Editing' : '💾 Save Note'}
                </button>
                {editingId && (
                  <button type="button" className="btn-secondary" onClick={handleCancelEdit}>
                    ✖ Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Personal Notes Grid */}
          {filteredPersonal.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No personal notes match your search or folder filter.
            </div>
          ) : (
            <div className="notes-grid">
              {filteredPersonal.map((note) => (
                <article
                  key={note.id}
                  className="note-card"
                  style={{
                    backgroundColor: '#ffffff',
                    borderLeft: '5px solid var(--primary-medium)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: '700', backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)', padding: '3px 8px', borderRadius: '6px' }}>
                        📁 {note.category}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{note.updatedAt}</span>
                    </div>
                    <h4 className="note-card-title" style={{ marginTop: '10px' }}>{note.title}</h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>
                      {note.content}
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                      onClick={() => handleSelectEdit(note)}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '4px 10px', fontSize: '0.8rem', color: '#dc2626' }}
                      onClick={() => handleDeletePersonal(note.id)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Mentor Guidance Notes Tab */
        <section>
          {filteredMentorNotes.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-secondary)' }}>
              No mentor notes match your filter.
            </div>
          ) : (
            <div className="notes-grid">
              {filteredMentorNotes.map((item) => (
                <article
                  key={item.id}
                  className="note-card"
                  style={{
                    borderLeft: '5px solid var(--primary-medium)',
                    backgroundColor: 'var(--bg-white)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '14px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                      <span style={{ fontSize: '0.78rem', backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)', padding: '3px 8px', borderRadius: '6px', fontWeight: '700' }}>
                        {item.studentName === 'All Students' ? '📢 All Students' : `👤 ${item.studentName}`}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>📅 {item.date}</span>
                    </div>
                    <h4 className="note-card-title" style={{ marginTop: '12px' }}>📚 {item.subject}</h4>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', fontWeight: '500' }}>
                      👨‍🏫 Mentor: <strong>{item.mentorName || 'Faculty Mentor'}</strong>
                    </div>
                    <div style={{ fontSize: '0.92rem', color: 'var(--text-primary)', marginTop: '10px', backgroundColor: 'var(--accent-cream)', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      "{item.text}"
                    </div>
                    {item.suggestions && (
                      <div style={{ marginTop: '8px', fontSize: '0.85rem', color: '#0369a1' }}>
                        💡 <strong>Suggestion:</strong> {item.suggestions}
                      </div>
                    )}
                  </div>
                  <div style={{ paddingTop: '10px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleCopyNote(item)}
                      style={{ fontSize: '0.8rem', padding: '5px 12px', width: 'auto' }}
                    >
                      📋 Copy Text
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default MyNotes;
