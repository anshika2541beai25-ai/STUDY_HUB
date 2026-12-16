import React, { useState } from 'react';
import { useLocker } from '../../context/LockerContext';
import { useData } from '../../context/DataContext';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import Toast from '../common/Toast';
import Modal from '../common/Modal';

const STUDY_MATERIALS = [
  {
    id: 'mat-1',
    title: 'Database System Concepts (7th Edition) - Silberschatz & Korth',
    subject: 'DBMS & SQL',
    type: 'Core Textbook',
    fileSize: '18.4 MB · PDF',
    downloads: 1420,
    facultyTag: 'Mandatory Reading by Dr. Ramesh Verma',
    description: 'The primary reference textbook covering ER models, relational algebra, SQL DDL/DML, normalization up to 5NF, and transaction processing.',
  },
  {
    id: 'mat-2',
    title: 'DBMS Sessional Test 1 & 2 Solved Question Papers (2022-2025)',
    subject: 'DBMS & SQL',
    type: 'Solved Papers',
    fileSize: '4.2 MB · PDF',
    downloads: 980,
    facultyTag: 'Exam Cell Archive',
    description: 'Previous 3 years university question papers with model answers, SQL queries, and normalization schema derivations.',
  },
  {
    id: 'mat-3',
    title: 'Applied Probability & Statistical Inference Quick Formula Sheet',
    subject: 'Applied Statistics',
    type: 'Formula Sheet',
    fileSize: '1.8 MB · PDF',
    downloads: 2150,
    facultyTag: 'Recommended by Prof. Sunita Rao',
    description: 'Comprehensive formula cheat sheet covering Poisson, Binomial, Normal distributions, Hypothesis testing, and ANOVA tables.',
  },
  {
    id: 'mat-4',
    title: 'Core Java & Object-Oriented Programming Lab Code Manual',
    subject: 'OOPS in Java',
    type: 'Lab Manual',
    fileSize: '6.5 MB · ZIP',
    downloads: 870,
    facultyTag: 'Lab In-Charge Approved',
    description: 'Complete source code repository and lab assignments covering multithreading, collections framework, and JDBC connectivity.',
  },
  {
    id: 'mat-5',
    title: 'Foundations of Electrical Engineering (FEE) Circuit Analysis Handbook',
    subject: 'FEE (Electrical Eng.)',
    type: 'Lecture Notes',
    fileSize: '8.1 MB · PDF',
    downloads: 760,
    facultyTag: 'Dr. Harish Chandra Lecture Series',
    description: 'Detailed derivations for Thevenin, Norton, Superposition theorems, AC resonance circuits, and 3-phase transformers.',
  },
  {
    id: 'mat-6',
    title: 'Database Systems Lab SQL Queries & Triggers Worksheets',
    subject: 'Database Systems Lab',
    type: 'Lab Manual',
    fileSize: '3.1 MB · SQL Scripts',
    downloads: 1100,
    facultyTag: 'Er. Neha Gupta Verified',
    description: 'Hands-on practice scripts for PostgreSQL & MySQL: nested subqueries, stored procedures, triggers, and indexing.',
  },
];

const RESOURCE_CATEGORIES = ['All', 'Core Textbook', 'Solved Papers', 'Formula Sheet', 'Lab Manual', 'Lecture Notes', 'Resource Link'];

function StudyMaterialStore() {
  const { lockerItems, totalCount, addToLocker, removeFromLocker, clearLocker, isInLocker } = useLocker();
  const { customResources, addCustomResource, removeCustomResource } = useData();

  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLockerModalOpen, setIsLockerModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Form state for adding custom student study resource
  const [resTitle, setResTitle] = useState('');
  const [resSubject, setResSubject] = useState('DBMS & SQL');
  const [resCategory, setResCategory] = useState('Resource Link');
  const [resUrl, setResUrl] = useState('');
  const [resDescription, setResDescription] = useState('');
  const [formError, setFormError] = useState('');

  const subjects = ['All', 'DBMS & SQL', 'Applied Statistics', 'OOPS in Java', 'FEE (Electrical Eng.)', 'Database Systems Lab', 'General'];
  const allMaterials = isSupabaseConfigured ? customResources : [...customResources, ...STUDY_MATERIALS];

  const filteredMaterials = allMaterials.filter((item) => {
    const matchSub = selectedSubject === 'All' || item.subject === selectedSubject;
    const matchCat = selectedCategory === 'All' || item.type === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subject.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q));
    return matchSub && matchCat && matchSearch;
  });

  const handleToggleLocker = (item) => {
    if (isInLocker(item.id)) {
      removeFromLocker(item.id);
      setToast({ message: `Removed "${item.title.slice(0, 30)}..." from locker.`, type: 'info' });
    } else {
      addToLocker(item);
      setToast({ message: `Saved "${item.title.slice(0, 30)}..." to Study Locker!`, type: 'success' });
    }
  };

  const handleSaveCustomResource = (e) => {
    e.preventDefault();
    if (!resTitle.trim()) {
      setFormError('Resource title is required.');
      return;
    }
    if (resUrl.trim() && !/^https?:\/\/.+/i.test(resUrl.trim())) {
      setFormError('Please enter a valid URL starting with http:// or https://');
      return;
    }
    setFormError('');

    const created = addCustomResource({
      title: resTitle.trim(),
      subject: resSubject,
      category: resCategory,
      resourceUrl: resUrl.trim(),
      description: resDescription.trim(),
    });
    addToLocker(created);
    setResTitle('');
    setResUrl('');
    setResDescription('');
    setIsAddModalOpen(false);
    setToast({ message: 'Custom study resource saved to your Study Locker!', type: 'success' });
  };

  const handleDeleteCustom = (item) => {
    removeCustomResource(item.id);
    if (isInLocker(item.id)) removeFromLocker(item.id);
    setToast({ message: 'Custom resource deleted.', type: 'info' });
  };

  const handleDownloadAll = () => {
    if (lockerItems.length === 0) return;
    setToast({
      message: `Prepared ${lockerItems.length} study items in your offline bundle!`,
      type: 'success',
    });
    setIsLockerModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Banner */}
      <div className="card" style={{ backgroundColor: 'var(--accent-cream)', borderLeft: '5px solid var(--primary-medium)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h2 style={{ color: 'var(--primary-dark)', margin: 0, fontSize: '1.6rem' }}>
              📚 Study Locker &amp; Resource Library
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
              Save textbooks, past papers, or add your own custom document links organized by category.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ width: 'auto', padding: '10px 16px' }}
              onClick={() => setIsAddModalOpen(true)}
            >
              ➕ Add Resource Link
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontSize: '0.95rem' }}
              onClick={() => setIsLockerModalOpen(true)}
            >
              <span>🛒 Open Study Locker</span>
              <span style={{ backgroundColor: '#ffffff', color: 'var(--primary-medium)', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '0.85rem' }}>
                {totalCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Search, Subject, and Category Filter Bar */}
      <div className="card" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '12px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="🔍 Search textbooks, formulas, resource links..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ flex: 1, minWidth: '220px' }}
          />
          <select
            className="form-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{ width: 'auto', minWidth: '170px' }}
          >
            {RESOURCE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {subjects.map((sub) => (
            <button
              key={sub}
              type="button"
              className={selectedSubject === sub ? 'btn-primary' : 'btn-secondary'}
              style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
              onClick={() => setSelectedSubject(sub)}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* Materials Grid */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ margin: 0, color: 'var(--primary-dark)', fontSize: '1.3rem' }}>
            Available Study Resources ({filteredMaterials.length})
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '18px' }}>
          {filteredMaterials.map((item) => {
            const inLocker = isInLocker(item.id);

            return (
              <article
                key={item.id}
                className="card"
                style={{
                  borderLeft: `5px solid ${inLocker ? '#16a34a' : 'var(--primary-medium)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '14px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                    <span style={{ fontSize: '0.75rem', backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                      {item.subject}
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {item.isCustom ? '⭐ Custom Link' : `📥 ${item.downloads} downloads`}
                    </span>
                  </div>

                  <h4 style={{ margin: '10px 0 6px 0', fontSize: '1.1rem', color: 'var(--primary-dark)', lineHeight: '1.4' }}>
                    {item.title}
                  </h4>

                  <div style={{ display: 'inline-block', backgroundColor: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '4px', fontSize: '0.78rem', fontWeight: '600', marginBottom: '8px' }}>
                    🏷️ {item.type} · {item.fileSize}
                  </div>

                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    {item.description}
                  </p>

                  {item.resourceUrl && (
                    <div style={{ marginTop: '8px' }}>
                      <a href={item.resourceUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.84rem', color: 'var(--primary-medium)', fontWeight: '600' }}>
                        🔗 Open Resource Link ↗
                      </a>
                    </div>
                  )}
                </div>

                <div style={{ paddingTop: '10px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.8rem', color: inLocker ? '#16a34a' : 'var(--text-muted)', fontWeight: inLocker ? 'bold' : 'normal' }}>
                    {inLocker ? '✓ Saved in Locker' : 'Available'}
                  </span>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    {item.isCustom && (
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '6px 10px', fontSize: '0.8rem', color: '#dc2626' }}
                        onClick={() => handleDeleteCustom(item)}
                      >
                        🗑️
                      </button>
                    )}
                    <button
                      type="button"
                      className={inLocker ? 'btn-secondary' : 'btn-primary'}
                      style={{ width: 'auto', fontSize: '0.85rem', padding: '6px 14px' }}
                      onClick={() => handleToggleLocker(item)}
                    >
                      {inLocker ? '❌ Remove' : '🛒 Add to Locker'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Add Custom Resource Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="➕ Save Study Resource / Link"
        maxWidth="520px"
      >
        {formError && <div className="error-message">{formError}</div>}
        <form onSubmit={handleSaveCustomResource} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label className="form-label" htmlFor="res-title">Resource Title</label>
            <input
              id="res-title"
              type="text"
              className="form-input"
              placeholder="e.g. GeeksforGeeks SQL Cheat Sheet"
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="form-label" htmlFor="res-subject">Subject</label>
              <select id="res-subject" className="form-select" value={resSubject} onChange={(e) => setResSubject(e.target.value)}>
                {subjects.filter((s) => s !== 'All').map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="res-cat">Category</label>
              <select id="res-cat" className="form-select" value={resCategory} onChange={(e) => setResCategory(e.target.value)}>
                {RESOURCE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="form-label" htmlFor="res-url">Document / Resource Link (URL)</label>
            <input
              id="res-url"
              type="url"
              className="form-input"
              placeholder="https://example.com/study-guide.pdf"
              value={resUrl}
              onChange={(e) => setResUrl(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label" htmlFor="res-desc">Description</label>
            <textarea
              id="res-desc"
              className="form-textarea"
              rows="2"
              placeholder="Short note about this study resource..."
              value={resDescription}
              onChange={(e) => setResDescription(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <button type="button" className="btn-secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ width: 'auto' }}>Save to Locker</button>
          </div>
        </form>
      </Modal>

      {/* Study Locker Modal */}
      <Modal
        isOpen={isLockerModalOpen}
        onClose={() => setIsLockerModalOpen(false)}
        title={`🛒 My Study Locker (${totalCount} Items)`}
        maxWidth="640px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ width: 'auto', fontSize: '0.85rem', color: '#dc2626' }}
              onClick={clearLocker}
              disabled={lockerItems.length === 0}
            >
              Empty Locker
            </button>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" className="btn-secondary" onClick={() => setIsLockerModalOpen(false)}>
                Close
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ width: 'auto', fontSize: '0.85rem' }}
                onClick={handleDownloadAll}
                disabled={lockerItems.length === 0}
              >
                📦 Save Bundle
              </button>
            </div>
          </div>
        }
      >
        {lockerItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
            Your Study Locker is empty. Add resources above to organize them here.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {lockerItems.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 14px',
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  gap: '10px',
                }}
              >
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: '0.72rem', backgroundColor: 'var(--primary-subtle)', color: 'var(--primary-medium)', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                    {item.subject} · {item.type}
                  </span>
                  <div style={{ fontWeight: 'bold', fontSize: '0.92rem', color: 'var(--primary-dark)', marginTop: '4px' }}>
                    {item.title}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromLocker(item.id)}
                  style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' }}
                >
                  ✕ Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default StudyMaterialStore;
