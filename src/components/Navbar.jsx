import { useApp } from '../store/AppContext';
import { SUBJECTS } from '../utils/contentProcessor';
import './Navbar.css';

const NAV_ITEMS = [
  { id: 'home',     label: 'Home',      icon: '🏠' },
  { id: 'upload',   label: 'Upload',    icon: '📤' },
  { id: 'chapters', label: 'Chapters',  icon: '📚' },
  { id: 'progress', label: 'Progress',  icon: '📈' },
  { id: 'badges',   label: 'Badges',    icon: '🏅' },
];

export default function Navbar({ current, onNavigate }) {
  const { userState, logout } = useApp();
  const nextLevel = userState.level * 200;
  const levelPct = Math.round((userState.xp % nextLevel) / nextLevel * 100);
  
  const currentNavItems = userState.role === 'admin' 
    ? [...NAV_ITEMS, { id: 'admin', label: 'Admin', icon: '🛡️' }]
    : NAV_ITEMS;

  return (
    <>
      {/* Top Bar */}
      <header className="top-bar">
        <div className="top-brand" onClick={() => onNavigate('home')}>
          <span className="brand-logo">🎓</span>
          <span className="brand-name">EduLearn</span>
        </div>
        <div className="top-user">
          <div className="user-xp-bar" title={`${userState.xp} XP`}>
            <div className="user-xp-label">Lv.{userState.level}</div>
            <div className="xp-track">
              <div className="xp-fill" style={{ width: `${levelPct}%` }} />
            </div>
          </div>
          <div className="user-avatar">
            {userState.name?.[0]?.toUpperCase() || 'L'}
          </div>
        </div>
      </header>

      {/* Side Nav */}
      <nav className="side-nav">
        <div className="nav-logo-section">
          <div className="nav-emoji">🎓</div>
          <div className="nav-brand-text">EduLearn</div>
        </div>

        <div className="nav-xp-card">
          <div className="nav-xp-top">
            <span>⭐ {userState.xp.toLocaleString()} XP</span>
            <span className="nav-level">Lv.{userState.level}</span>
          </div>
          <div className="nav-xp-bar">
            <div className="nav-xp-fill" style={{ width: `${levelPct}%` }} />
          </div>
        </div>

        <ul className="nav-links">
          {currentNavItems.map(item => (
            <li key={item.id}>
              <button
                className={`nav-link ${current === item.id ? 'nav-link-active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                <span className="nav-link-icon">{item.icon}</span>
                <span className="nav-link-label">{item.label}</span>
                {item.id === 'badges' && (userState.badges?.length || 0) > 0 && (
                  <span className="nav-badge-count">{userState.badges.length}</span>
                )}
              </button>
            </li>
          ))}
        </ul>

        <div className="nav-footer">
          <button className="nav-link" onClick={logout} style={{color: 'var(--danger-color, #FF6B6B)', marginBottom: '1rem', width: '100%', border: 'none', background: 'none'}}>
            <span className="nav-link-icon">👋</span>
            <span className="nav-link-label">Logout</span>
          </button>
          <div className="nav-footer-text">Made with ❤️ for learners</div>
        </div>
      </nav>

      {/* Bottom Nav (mobile) */}
      <nav className="bottom-nav">
        {currentNavItems.map(item => (
          <button
            key={item.id}
            className={`bottom-nav-btn ${current === item.id ? 'bottom-nav-active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="bottom-nav-icon">{item.icon}</span>
            <span className="bottom-nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
