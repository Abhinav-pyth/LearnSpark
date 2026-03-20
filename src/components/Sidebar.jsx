import { useState } from 'react';
import { useApp } from '../store/AppContext';
import './Sidebar.css';

const NAV_ITEMS = [
  { id: 'home', emoji: '🏠', label: 'Home', icon: '🏠' },
  { id: 'upload', emoji: '📤', label: 'Upload', icon: '📤' },
  { id: 'chapters', emoji: '📚', label: 'My Chapters', icon: '📚' },
  { id: 'quiz', emoji: '❓', label: 'Quiz Time', icon: '❓' },
  { id: 'progress', emoji: '📊', label: 'My Progress', icon: '📊' },
  { id: 'badges', emoji: '🏆', label: 'My Badges', icon: '🏆' },
];

export default function Sidebar({ activePage, onNavigate }) {
  const { user, levelProgress, earnedBadges } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggle = () => setMobileOpen(p => !p);

  return (
    <>
      {/* Mobile hamburger */}
      <button className="mobile-menu-btn" onClick={toggle} aria-label="Open menu">
        {mobileOpen ? '✕' : '☰'}
      </button>

      {/* Overlay */}
      {mobileOpen && <div className="sidebar-overlay" onClick={toggle} />}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon float">🚀</div>
          <div>
            <div className="logo-title">LearnSpark</div>
            <div className="logo-sub">Learn. Play. Grow! ✨</div>
          </div>
        </div>

        {/* User card */}
        <div className="sidebar-user">
          <div className="user-avatar">{user.avatar}</div>
          <div className="user-info">
            <div className="user-name">{user.name}</div>
            <div className="user-level">Level {user.level} 🌟</div>
            <div className="user-xp-bar">
              <div className="xp-fill" style={{ width: `${levelProgress}%` }}></div>
            </div>
            <div className="user-xp-text">{user.totalXP} XP</div>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'nav-active' : ''}`}
              onClick={() => { onNavigate(item.id); setMobileOpen(false); }}
            >
              <span className="nav-emoji">{item.emoji}</span>
              <span className="nav-label">{item.label}</span>
              {item.id === 'badges' && earnedBadges.length > 0 && (
                <span className="nav-badge">{earnedBadges.length}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Footer quote */}
        <div className="sidebar-footer">
          <div className="daily-quote">
            <div className="quote-icon">💬</div>
            <div className="quote-text">"Every expert was once a beginner!"</div>
          </div>
        </div>
      </aside>

      {/* Mobile bottom bar */}
      <nav className="mobile-bottom-bar">
        {NAV_ITEMS.slice(0, 5).map(item => (
          <button
            key={item.id}
            className={`mobile-nav-btn ${activePage === item.id ? 'mobile-nav-active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span>{item.emoji}</span>
            <span className="mobile-nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
