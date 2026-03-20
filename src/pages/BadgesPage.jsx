import { useApp } from '../store/AppContext';
import { BADGES } from '../store/AppContext';
import './BadgesPage.css';

export default function BadgesPage() {
  const { userState } = useApp();
  const earnedIds = new Set(userState.badges || []);

  const earned = BADGES.filter(b => earnedIds.has(b.id));
  const locked = BADGES.filter(b => !earnedIds.has(b.id));

  return (
    <div className="badges-page">
      <div className="emoji-header">
        <div className="emoji-icon">🏅</div>
        <div>
          <h1 className="section-title">My Badges</h1>
          <p className="section-subtitle">
            {earned.length} of {BADGES.length} badges earned! Keep going! 💪
          </p>
        </div>
      </div>

      {/* Progress ring overview */}
      <div className="badges-overview card">
        <div className="badges-ring-wrapper">
          <svg className="badges-ring" viewBox="0 0 120 120" width="120" height="120">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#EEE" strokeWidth="10" />
            <circle
              cx="60" cy="60" r="52" fill="none"
              stroke="url(#badgeGrad)" strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(earned.length / BADGES.length) * 326.7} 326.7`}
              transform="rotate(-90 60 60)"
            />
            <defs>
              <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6C63FF" />
                <stop offset="100%" stopColor="#FFD93D" />
              </linearGradient>
            </defs>
            <text x="60" y="56" textAnchor="middle" fontSize="20" fontWeight="900" fill="#2D2D2D" fontFamily="Baloo 2,cursive">
              {Math.round((earned.length / BADGES.length) * 100)}%
            </text>
            <text x="60" y="72" textAnchor="middle" fontSize="9" fill="#888" fontFamily="Nunito,sans-serif">
              complete
            </text>
          </svg>
        </div>
        <div className="badges-overview-stats">
          <div className="overview-stat">
            <div className="overview-stat-num">{earned.length}</div>
            <div className="overview-stat-label">Earned</div>
          </div>
          <div className="overview-divider" />
          <div className="overview-stat">
            <div className="overview-stat-num">{locked.length}</div>
            <div className="overview-stat-label">To Unlock</div>
          </div>
          <div className="overview-divider" />
          <div className="overview-stat">
            <div className="overview-stat-num">{BADGES.length}</div>
            <div className="overview-stat-label">Total</div>
          </div>
        </div>
      </div>

      {/* Earned Badges */}
      {earned.length > 0 && (
        <section>
          <h2 className="subsection-title">🌟 Earned Badges</h2>
          <div className="badges-grid">
            {earned.map((badge, i) => (
              <div key={badge.id} className="badge-card badge-earned" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="badge-glow" style={{ '--badge-color': badge.color }} />
                <div className="badge-emoji badge-big">{badge.emoji}</div>
                <div className="badge-name">{badge.name}</div>
                <div className="badge-desc">{badge.description}</div>
                <div className="badge-unlocked-tag">✅ Unlocked!</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Locked Badges */}
      {locked.length > 0 && (
        <section>
          <h2 className="subsection-title">🔒 Badges to Unlock</h2>
          <div className="badges-grid">
            {locked.map((badge, i) => (
              <div key={badge.id} className="badge-card badge-locked" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="badge-emoji badge-greyed">?</div>
                <div className="badge-name badge-locked-name">{badge.name}</div>
                <div className="badge-desc badge-hint">{badge.description}</div>
                <div className="badge-locked-tag">🔒 Locked</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
