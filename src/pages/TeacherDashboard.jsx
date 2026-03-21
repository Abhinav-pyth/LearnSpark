import { useState } from 'react';
import { useApp } from '../store/AppContext';
import { SUBJECTS } from '../utils/contentProcessor';
import './TeacherDashboard.css';

export default function TeacherDashboard() {
  const { userState, schoolUsers, schoolExams, addExam, schoolChapters } = useApp();
  const [examTitle, setExamTitle] = useState('');
  const [examDate, setExamDate] = useState('');
  const [examChapter, setExamChapter] = useState('');
  
  if (userState?.role !== 'teacher') {
    return (
      <div className="empty-state card" style={{margin: '2rem'}}>
        <div className="empty-emoji">🔒</div>
        <h2 className="empty-title">Access Denied</h2>
        <p className="empty-sub">Teacher access required.</p>
      </div>
    );
  }

  // Rank students within this specific school
  const students = schoolUsers.filter(u => u.role === 'student');
  const rankedStudents = [...students].sort((a, b) => b.xp - a.xp);

  const handleScheduleExam = (e) => {
    e.preventDefault();
    if (!examTitle || !examDate) return;
    
    addExam({ 
      id: Date.now().toString(), 
      title: examTitle, 
      date: examDate,
      chapterId: examChapter || null 
    });
    
    setExamTitle('');
    setExamDate('');
    setExamChapter('');
    alert("Lesson/Exam Scheduled for your campus!");
  };

  const gapAnalysis = Object.values(SUBJECTS).map(subj => {
    const mockProgress = Math.floor(Math.random() * 60) + 20;
    return { ...subj, progress: mockProgress };
  });

  return (
    <div className="planner-dashboard">
      <div className="emoji-header" style={{marginBottom: '2rem'}}>
        <div className="emoji-icon">📊</div>
        <div>
          <h1 className="section-title">Teacher Planner</h1>
          <p className="section-subtitle">Track progress, identify learning gaps, and structure your student's week.</p>
        </div>
      </div>

      <div className="planner-grid">
        
        {/* GAP ANALYSIS */}
        <div className="card gap-analysis-card">
          <div className="card-header-row">
            <h2 className="card-title">🔍 Subject Gap Analysis</h2>
            <span className="badge-hint">School Avg</span>
          </div>
          <p className="card-desc">Identify which subjects require more focus this week.</p>
          
          <div className="gap-list">
            {gapAnalysis.sort((a,b) => a.progress - b.progress).map(subj => (
              <div key={subj.id} className="gap-item">
                <div className="gap-subj-info">
                  <span className="gap-icon">{subj.icon}</span>
                  <span className="gap-label">{subj.label}</span>
                </div>
                <div className="gap-bar-container">
                  <div className="gap-bar-fill" style={{ 
                    width: `${subj.progress}%`, 
                    background: subj.progress < 40 ? 'var(--red)' : subj.progress < 70 ? 'var(--gold)' : 'var(--green)' 
                  }}></div>
                </div>
                <div className="gap-pct" style={{
                  color: subj.progress < 40 ? 'var(--red)' : subj.progress < 70 ? 'var(--gold)' : 'var(--green)' 
                }}>{subj.progress}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* CALENDAR SCHEDULING */}
        <div className="card schedule-card">
          <h2 className="card-title">📅 Schedule Lesson / Exam</h2>
          <p className="card-desc">Assign specific chapters to your calendar.</p>
          <form onSubmit={handleScheduleExam} className="schedule-form">
            <div className="form-group">
              <label className="form-label">Title / Topic</label>
              <input 
                required 
                className="form-input" 
                value={examTitle} 
                onChange={e => setExamTitle(e.target.value)} 
                placeholder="e.g. Science Midterm or Reading Hour" 
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Link to Chapter (Optional)</label>
              <select className="form-input" value={examChapter} onChange={e => setExamChapter(e.target.value)}>
                <option value="">-- General / Mixed Exam --</option>
                {schoolChapters.map(ch => (
                  <option key={ch.id} value={ch.id}>{ch.title}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Date & Time</label>
              <input 
                required 
                type="datetime-local" 
                className="form-input" 
                value={examDate} 
                onChange={e => setExamDate(e.target.value)} 
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{width: '100%', background: 'var(--blue)'}}>
               Add to Planner
            </button>
          </form>

          <div className="scheduled-events">
            <h3 className="scheduled-title">Upcoming Agenda</h3>
            {schoolExams.length === 0 ? (
              <div className="agenda-empty">Your week is clear! Schedule a lesson above.</div>
            ) : (
              <ul className="agenda-list">
                {schoolExams.map(ex => (
                  <li key={ex.id} className="agenda-item">
                    <div className="agenda-icon">🗓️</div>
                    <div className="agenda-info">
                      <strong>{ex.title}</strong>
                      <span>{new Date(ex.date).toLocaleString([], {weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'})}</span>
                      {ex.chapterId && <span style={{color:'var(--blue)', fontSize:'0.8rem', fontWeight:'700'}}>Linked to Chapter</span>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* STUDENT ROSTER */}
        <div className="card roster-card">
          <h2 className="card-title">🧑‍🎓 Student Roster & Tracking</h2>
          <p className="card-desc">Monitor overall XP and level progression for students at your school.</p>
          
          <div className="roster-list">
            {rankedStudents.length === 0 && (
              <div className="agenda-empty">No students registered yet.</div>
            )}
            {rankedStudents.map((st, i) => (
              <div key={st.id} className="roster-item">
                <div className="roster-pos">{i === 0 ? '👑' : `#${i + 1}`}</div>
                <div className="roster-avatar">{st.name[0].toUpperCase()}</div>
                <div className="roster-details">
                  <div className="roster-name">{st.name}</div>
                  <div className="roster-level">Level {st.level} • {st.xp} XP</div>
                </div>
                <div className="roster-streak" title={`${st.streak || 0} Day Streak`}>🔥 {st.streak || 0}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
