import { useApp } from '../store/AppContext';
import './ProgressPage.css';

const WEEKLY_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ProgressPage() {
  const { userState, quizResults, schoolChapters: chapters } = useApp();

  if (!userState) return null;
  const results = quizResults || [];
  const chs = chapters || [];

  const totalQuestions = results.reduce((s, r) => s + (r.total || 0), 0);
  const totalCorrect = results.reduce((s, r) => s + (r.score || 0), 0);
  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  const completedChapters = chs.filter(c => c.completed).length;
  const nextLevel = userState.level * 200;
  const levelProgress = Math.round((userState.xp % nextLevel) / nextLevel * 100);

  // Mock weekly activity — in production would use real dates
  const weeklyActivity = WEEKLY_DAYS.map((day, i) => ({
    day,
    active: Math.random() > 0.4, // demo only
    xp: Math.floor(Math.random() * 120),
  }));

  const stats = [
    { icon: '⭐', label: 'Total XP', value: userState.xp.toLocaleString(), color: '#FFD93D' },
    { icon: '🏆', label: 'Level', value: userState.level, color: '#6C63FF' },
    { icon: '📚', label: 'Chapters', value: chapters.length, color: '#4D96FF' },
    { icon: '✅', label: 'Completed', value: completedChapters, color: '#6BCB77' },
    { icon: '❓', label: 'Quizzes Taken', value: quizResults.length, color: '#FF6B6B' },
    { icon: '🎯', label: 'Accuracy', value: `${accuracy}%`, color: '#FF9F43' },
  ];

  return (
    <div className="progress-page">
      <div className="emoji-header">
        <div className="emoji-icon">📈</div>
        <div>
          <h1 className="section-title">My Progress</h1>
          <p className="section-subtitle">Track your learning journey! 🌟</p>
        </div>
      </div>

      {/* Level Card */}
      <div className="level-showcase card">
        <div className="level-left">
          <div className="level-badge-big">🏆</div>
          <div>
            <div className="level-label-text">Current Level</div>
            <div className="level-number">Level {userState.level}</div>
            <div className="level-name">{getLevelName(userState.level)}</div>
          </div>
        </div>
        <div className="level-right">
          <div className="level-xp-info">
            <span>{userState.xp} XP</span>
            <span className="level-xp-next">{nextLevel} XP to Level {userState.level + 1}</span>
          </div>
          <div className="progress-bar-container" style={{ height: '16px', borderRadius: '8px' }}>
            <div className="progress-bar-fill" style={{ width: `${levelProgress}%` }}></div>
          </div>
          <div className="level-pct">{levelProgress}% to next level</div>
        </div>
      </div>

      {/* Stats Grid */}
      <section>
        <h2 className="subsection-title">📊 Statistics</h2>
        <div className="stats-grid-6">
          {stats.map(s => (
            <div key={s.label} className="stat-box" style={{ '--stat-color': s.color }}>
              <div className="stat-box-icon">{s.icon}</div>
              <div className="stat-box-value">{s.value}</div>
              <div className="stat-box-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Weekly Activity */}
      <section>
        <h2 className="subsection-title">📅 This Week's Activity</h2>
        <div className="weekly-card card">
          <div className="weekly-bars">
            {weeklyActivity.map(d => (
              <div key={d.day} className="weekly-day">
                <div className="bar-wrapper">
                  <div className={`bar ${d.active ? 'bar-active' : 'bar-empty'}`}
                    style={{ height: `${d.active ? Math.max(d.xp / 120 * 100, 15) : 8}%` }}>
                  </div>
                </div>
                <div className="bar-label">{d.day}</div>
                {d.active && <div className="bar-xp">{d.xp}</div>}
              </div>
            ))}
          </div>
          <div className="weekly-legend">
            <span className="legend-active">■ Active Day</span>
            <span className="legend-empty">■ No Activity</span>
          </div>
        </div>
      </section>

      {/* Quiz History */}
      {results.length > 0 && (
        <section>
          <h2 className="subsection-title">🎯 Recent Quiz Results</h2>
          <div className="quiz-history card">
            <div className="history-list">
              {results.slice(-8).reverse().map((r, i) => {
                const ch = chs.find(c => c.id === r.chapter_id);
                const pct = r.total > 0 ? Math.round((r.score / r.total) * 100) : 0;
                const color = pct >= 80 ? '#6BCB77' : pct >= 60 ? '#FFD93D' : '#FF6B6B';
                return (
                  <div key={i} className="history-row">
                    <div className="history-info">
                      <div className="history-chapter">{ch?.title || 'Course Quiz'}</div>
                      <div className="history-meta">{r.score}/{r.total} correct</div>
                    </div>
                    <div className="history-score" style={{ color }}>
                      <div className="history-pct">{pct}%</div>
                      <div className="mini-bar-container">
                        <div className="mini-bar-fill" style={{ width: `${pct}%`, background: color }}></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Chapter Progress */}
      {chs.length > 0 && (
        <section>
          <h2 className="subsection-title">📚 Chapter Progress</h2>
          <div className="chapters-progress card">
            {chs.map(ch => (
              <div key={ch.id} className="ch-progress-row">
                <div className="ch-progress-title">{ch.title}</div>
                <div className="ch-progress-bar-wrapper">
                  <div className="progress-bar-container" style={{ flex: 1, height: '10px' }}>
                    <div className="progress-bar-fill" style={{ width: `${ch.progress || 0}%` }}></div>
                  </div>
                  <span className="ch-pct-label">{ch.progress || 0}%</span>
                  {ch.completed && <span className="ch-done">✅</span>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function getLevelName(level) {
  const names = ['', 'Curious Kid', 'Bookworm', 'Knowledge Seeker', 'Scholar', 'Genius', 'Master Mind', 'Super Brain', 'Legend'];
  return names[Math.min(level, names.length - 1)] || 'Grand Master';
}
