import { useState } from 'react';
import { useApp } from '../store/AppContext';
import { SUBJECTS } from '../utils/contentProcessor';
import './ChaptersPage.css';

export default function ChaptersPage({ onNavigate }) {
  const { schoolChapters: chapters, deleteChapter } = useApp();
  const chs = chapters || [];
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSubject, setFilterSubject] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = chs
    .filter(ch => {
      const matchSearch = ch.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchSubject = filterSubject === 'all' || ch.subject === filterSubject;
      return matchSearch && matchSubject;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.created_at) - new Date(a.created_at);
      if (sortBy === 'oldest') return new Date(a.created_at) - new Date(b.created_at);
      if (sortBy === 'progress') return (b.progress || 0) - (a.progress || 0);
      if (sortBy === 'az') return a.title.localeCompare(b.title);
      return 0;
    });

  const usedSubjects = [...new Set(chs.map(c => c.subject))];

  const handleDelete = (id) => {
    deleteChapter(id);
    setConfirmDelete(null);
  };

  if (chs.length === 0) {
    return (
      <div className="chapters-page">
        <div className="section-header">
          <h1 className="section-title">📚 My Chapters</h1>
        </div>
        <div className="empty-state card" style={{ textAlign: 'center', padding: '60px 32px' }}>
          <div className="empty-emoji float">📂</div>
          <h2>No Chapters Yet!</h2>
          <p>Upload your first chapter to get started on your learning journey! 🚀</p>
          <button className="btn btn-primary" onClick={() => onNavigate('upload')}>📤 Upload Chapter</button>
        </div>
      </div>
    );
  }

  return (
    <div className="chapters-page">
      {/* Header */}
      <div className="chapters-header">
        <div>
          <h1 className="section-title">📚 My Chapters</h1>
          <p className="section-subtitle">{chs.length} chapter{chs.length !== 1 ? 's' : ''} uploaded</p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('upload')}>📤 Upload More</button>
      </div>

      {/* Filters */}
      <div className="chapters-filters card">
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            className="input-field search-input"
            type="text"
            placeholder="Search chapters..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => setSearchQuery('')}>✕</button>
          )}
        </div>

        <div className="filter-row">
          <div className="filter-group">
            <label className="filter-label">Subject</label>
            <select className="input-field filter-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
              <option value="all">All Subjects</option>
              {usedSubjects.map(s => (
                <option key={s} value={s}>{SUBJECTS[s]?.icon} {SUBJECTS[s]?.label}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label">Sort By</label>
            <select className="input-field filter-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="progress">Most Progress</option>
              <option value="az">A → Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results count */}
      {searchQuery && (
        <div className="results-count">
          Found {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "<strong>{searchQuery}</strong>"
        </div>
      )}

      {/* Chapter Grid */}
      {filtered.length > 0 ? (
        <div className="chapters-full-grid">
          {filtered.map(chapter => {
            const subj = SUBJECTS[chapter.subject] || SUBJECTS.general;
            const prog = chapter.progress || 0;
            return (
              <div key={chapter.id} className="chapter-full-card" style={{ '--subject-color': subj.color }}>
                <div className="chapter-full-top">
                  <span className="chapter-subject-badge">{subj.icon} {subj.label}</span>
                  <div className="chapter-top-actions">
                    {chapter.completed && <span className="chapter-done-badge">✅ Done!</span>}
                    <button
                      className="btn-icon delete-btn"
                      onClick={() => setConfirmDelete(chapter.id)}
                      title="Delete chapter"
                    >🗑️</button>
                  </div>
                </div>

                <div className="chapter-full-icon">{subj.icon}</div>
                <h3 className="chapter-full-title">{chapter.title}</h3>

                {chapter.summary && (
                  <p className="chapter-full-summary">{chapter.summary.slice(0, 100)}...</p>
                )}

                <div className="chapter-full-meta">
                  <span>💡 {chapter.concepts?.length || 0} concepts</span>
                  <span>❓ {chapter.quiz?.length || 0} questions</span>
                </div>

                <div className="chapter-full-progress">
                  <div className="chapter-progress-label">
                    <span>Progress</span><span>{prog}%</span>
                  </div>
                  <div className="progress-bar-container">
                    <div className="progress-bar-fill" style={{ width: `${prog}%` }}></div>
                  </div>
                </div>

                <div className="chapter-full-actions">
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => onNavigate('learn', chapter.id)}>
                    {prog > 0 ? '▶ Continue' : '🚀 Start'}
                  </button>
                  <button className="btn btn-ghost" onClick={() => onNavigate('quiz')}>
                    ❓ Quiz
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="no-results card" style={{ textAlign: 'center', padding: '48px' }}>
          <div style={{ fontSize: '3rem' }}>🔍</div>
          <h3>No chapters found</h3>
          <p>Try a different search or filter!</p>
          <button className="btn btn-ghost" onClick={() => { setSearchQuery(''); setFilterSubject('all'); }}>
            Clear Filters
          </button>
        </div>
      )}

      {/* Delete confirm modal */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '12px' }}>🗑️</div>
            <h3 className="modal-title">Delete Chapter?</h3>
            <p className="modal-text">This can't be undone! Are you sure you want to delete this chapter?</p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(confirmDelete)}>Yes, Delete!</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
