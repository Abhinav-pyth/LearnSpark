import { useApp } from '../store/AppContext';
import { SUBJECTS } from '../utils/contentProcessor';
import './Navbar.css';

export default function Navbar({ current, onNavigate, theme, toggleTheme }) {
  const { userState, schools, logout } = useApp();
  
  // Safe UI vars
  const xp = userState?.xp || 0;
  const level = userState?.level || 1;
  const nextLevel = level * 200;
  const levelPct = Math.round((xp % nextLevel) / nextLevel * 100);
  const role = userState?.role || 'student';
  const mySchool = schools?.find(s => s.id === userState?.schoolId);

  // Strict Menu construction
  let navItems = [];
  
  if (role === 'superadmin') {
    navItems = [
      { id: 'super_admin', label: 'Global Schools', icon: '🌐' }
    ];
  } else if (role === 'schooladmin') {
    navItems = [
      { id: 'home',         label: 'Campus Home',   icon: '🏠' },
      { id: 'school_admin', label: 'Manage Campus', icon: '🛡️' },
      { id: 'upload',       label: 'Upload Lesson', icon: '📤' },
      { id: 'chapters',     label: 'Course Library',icon: '📚' }
    ];
  } else if (role === 'teacher') {
    navItems = [
      { id: 'home',     label: 'Home',           icon: '🏠' },
      { id: 'upload',   label: 'Upload Lesson',  icon: '📤' },
      { id: 'chapters', label: 'Course Library', icon: '📚' },
      { id: 'exam',     label: 'Exams',          icon: '📝' },
      { id: 'daily',    label: 'Daily Review',   icon: '🧠' },
      { id: 'teacher',  label: 'Teacher Planner',icon: '👨‍🏫' },
    ];
  } else {
    // Student
    navItems = [
      { id: 'home',     label: 'Home',         icon: '🏠' },
      { id: 'mastery',  label: 'Mastery Path', icon: '🗺️' },
      { id: 'chapters', label: 'Course Library', icon: '📚' },
      { id: 'exam',     label: 'Exams',        icon: '📝' },
      { id: 'daily',    label: 'Daily Review', icon: '🧠' },
      { id: 'progress', label: 'My Progress',  icon: '📈' },
      { id: 'badges',   label: 'Badges',       icon: '🏅' },
    ];
  }

  return (
    <>
      {/* Top Bar */}
      <header className="top-bar">
        <div className="top-brand" onClick={() => onNavigate('home')}>
          <span className="brand-logo">🏫</span>
          <span className="brand-name">EduVibe {mySchool ? `| ${mySchool.name}` : 'Enterprise'}</span>
        </div>
        <div className="top-user">
          {toggleTheme && (
            <button onClick={toggleTheme} title="Toggle Matrix Theme" style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', fontSize: '1.2rem', transition: 'all 0.2s', marginRight: '8px' }} onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 8px var(--purple-lt)'} onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          )}
          {role === 'student' && (
            <div className="streak-container" title={`${userState?.streak || 1} Day Streak!`}>
              <span className="streak-icon">🔥</span>
              <span>{userState?.streak || 1}</span>
            </div>
          )}
          {(role === 'student' || role === 'teacher') && (
            <div className="user-xp-bar" title={`${xp} XP`}>
              <div className="user-xp-label">Lv.{level}</div>
              <div className="xp-track">
                <div className="xp-fill" style={{ width: `${levelPct}%`, background: 'var(--blue)' }} />
              </div>
            </div>
          )}
          <div className="user-avatar" style={{ background: role === 'superadmin' ? 'red' : 'var(--blue)', color: 'white' }}>
            {userState?.name?.[0]?.toUpperCase() || 'U'}
          </div>
        </div>
      </header>

      {/* Side Nav */}
      <nav className="side-nav">
        <div className="nav-logo-section">
          <div className="nav-emoji">🏫</div>
          <div className="nav-brand-text">EduVibe</div>
        </div>

        {(role === 'student' || role === 'teacher') && (
          <div className="nav-xp-card">
            <div className="nav-xp-top">
              <span>⭐ {xp.toLocaleString()} XP</span>
              <span className="nav-level">Lv.{level}</span>
            </div>
            <div className="nav-xp-bar">
              <div className="nav-xp-fill" style={{ width: `${levelPct}%`, background: 'var(--blue)' }} />
            </div>
          </div>
        )}

        <ul className="nav-links">
          {navItems.map(item => (
            <li key={item.id}>
              <button
                className={`nav-link ${current === item.id ? 'nav-link-active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                <span className="nav-link-icon">{item.icon}</span>
                <span className="nav-link-label">{item.label}</span>
                {item.id === 'badges' && (userState?.badges?.length || 0) > 0 && (
                  <span className="nav-badge-count" style={{ background: 'var(--blue)' }}>{userState.badges.length}</span>
                )}
              </button>
            </li>
          ))}
        </ul>

        <div className="nav-footer">
          <button className="nav-link" onClick={logout} style={{color: 'var(--red)', marginBottom: '1rem', width: '100%', border: 'none', background: 'none'}}>
            <span className="nav-link-icon">👋</span>
            <span className="nav-link-label">Secure Logout</span>
          </button>
          <div className="nav-footer-text">EduVibe Enterprise platform</div>
        </div>
      </nav>

      {/* Bottom Nav (mobile) */}
      <nav className="bottom-nav">
        {navItems.map(item => (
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
