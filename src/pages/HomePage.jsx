import { useApp, BADGES } from '../store/AppContext';
import { SUBJECTS } from '../utils/contentProcessor';
import './HomePage.css';

const MASCOTS = ['🦄', '🐉', '🤖', '🦁', '🐸'];

function StatCard({ emoji, value, label, color }) {
  return (
    <div className="stat-card" style={{ '--accent-color': color }}>
      <div className="stat-emoji">{emoji}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function ChapterCard({ chapter, onNavigate, onLearn }) {
  const subj = SUBJECTS[chapter.subject] || SUBJECTS.general;
  const prog = chapter.progress || 0;
  return (
    <div className="chapter-card" style={{ '--subject-color': subj.color }}>
      <div className="chapter-card-top">
        <div className="chapter-subject-badge">
          {subj.icon} {subj.label}
        </div>
        {chapter.completed && <span className="chapter-done-badge">✅ Done!</span>}
      </div>
      <div className="chapter-card-emoji">{subj.icon}</div>
      <h3 className="chapter-card-title">{chapter.title}</h3>
      <div className="chapter-card-progress">
        <div className="chapter-progress-label">
          <span>Progress</span>
          <span>{prog}%</span>
        </div>
        <div className="progress-bar-container">
          <div className="progress-bar-fill" style={{ width: `${prog}%` }}></div>
        </div>
      </div>
      <div className="chapter-card-actions">
        <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: '0.85rem' }}
          onClick={() => onLearn(chapter)}>
          {prog > 0 ? '▶ Continue' : '🚀 Start Learning'}
        </button>
        <button className="btn btn-ghost chapter-quiz-btn" onClick={() => onNavigate('quiz')}>❓</button>
      </div>
    </div>
  );
}

export default function HomePage({ onNavigate }) {
  const { userState: user, schoolChapters: chapters } = useApp();

  // Safety check for user
  if (!user) return null;

  const earnedBadges = BADGES.filter(b => user.badges?.includes(b.id));
  const nextLevelXP = user.level * 200;
  const levelProgress = Math.round(((user.xp || 0) % nextLevelXP) / nextLevelXP * 100);

  const recentChapters = chapters.slice(-3).reverse();
  const completedCount = chapters.filter(c => c.completed).length;
  const totalQuizzes = chapters.reduce((a, c) => a + (c.quiz?.length || 0), 0);

  const greetingTime = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="home-page">
      {/* Hero Banner */}
      <div className="hero-banner">
        <div className="hero-content">
          <div className="hero-greeting">
            <span className="greeting-wave">👋</span>
            {greetingTime()}, <strong>{user.name || user.username}!</strong>
          </div>
          <h1 className="hero-title">
            Ready to <span className="hero-highlight">Explore</span><br />
            & Learn Today? 🚀
          </h1>
          <p className="hero-subtitle">
            You're on Level {user.level} with {user.xp} XP!<br />
            Keep learning to level up! ⚡
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary hero-btn" onClick={() => onNavigate('upload')}>
              📤 Upload Chapter
            </button>
            {chapters.length > 0 && (
              <button className="btn btn-accent hero-btn" onClick={() => onNavigate('chapters')}>
                📚 My Chapters
              </button>
            )}
          </div>
        </div>
        <div className="hero-mascot">
          <div className="mascot-emoji float">{'🦄'}</div>
          <div className="mascot-stars">
            {[...Array(5)].map((_, i) => (
              <span key={i} className="mascot-star" style={{ animationDelay: `${i * 0.3}s` }}>⭐</span>
            ))}
          </div>
        </div>
      </div>

      {/* Level Progress */}
      <div className="level-progress-bar-section">
        <div className="level-text">
          <span>Level {user.level}</span>
          <span className="level-xp">{(user.xp || 0) % (user.level * 200)} / {user.level * 200} XP to Level {user.level + 1}</span>
        </div>
        <div className="progress-bar-container" style={{ height: '16px' }}>
          <div className="progress-bar-fill" style={{ width: `${levelProgress}%` }}></div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="stats-row">
        <StatCard emoji="📚" value={chapters.length} label="Chapters" color="#6C63FF" />
        <StatCard emoji="✅" value={completedCount} label="Completed" color="#6BCB77" />
        <StatCard emoji="🏆" value={earnedBadges.length} label="Badges" color="#FFD93D" />
        <StatCard emoji="❓" value={totalQuizzes} label="Quiz Questions" color="#FF6B6B" />
      </div>

      {/* Recent Chapters */}
      {recentChapters.length > 0 ? (
        <section className="home-section">
          <div className="section-header">
            <div>
              <h2 className="section-title">📖 Continue Learning</h2>
              <p className="section-subtitle">Pick up where you left off!</p>
            </div>
            {chapters.length > 3 && (
              <button className="btn btn-ghost" onClick={() => onNavigate('chapters')}>See All →</button>
            )}
          </div>
          <div className="chapters-grid">
            {recentChapters.map(ch => (
              <ChapterCard key={ch.id} chapter={ch}
                onNavigate={onNavigate}
                onLearn={() => onNavigate('learn', ch.id)} />
            ))}
          </div>
        </section>
      ) : (
        <section className="empty-state-section">
          <div className="empty-state">
            <div className="empty-emoji">📂</div>
            <h2>No Chapters Yet!</h2>
            <p>Upload your first chapter and start your learning adventure! 🚀</p>
            <button className="btn btn-primary" onClick={() => onNavigate('upload')}>
              📤 Upload a Chapter
            </button>
          </div>
        </section>
      )}

      {/* Badges Preview */}
      {earnedBadges.length > 0 && (
        <section className="home-section">
          <div className="section-header">
            <div>
              <h2 className="section-title">🏆 My Badges</h2>
              <p className="section-subtitle">You've earned these amazing badges!</p>
            </div>
            <button className="btn btn-ghost" onClick={() => onNavigate('badges')}>See All →</button>
          </div>
          <div className="badges-preview-row">
            {earnedBadges.map(badge => (
              <div key={badge.id} className="badge-preview-item" title={badge.description}>
                <div className="badge-preview-icon">{badge.emoji}</div>
                <div className="badge-preview-name">{badge.name}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Fun facts */}
      <section className="home-section tip-section">
        <div className="tip-card">
          <div className="tip-icon float">💡</div>
          <div className="tip-content">
            <div className="tip-label">Today's Learning Tip</div>
            <div className="tip-text">
              "Take short breaks every 25 minutes while studying. Your brain remembers more when it gets rest! 🧠✨"
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
