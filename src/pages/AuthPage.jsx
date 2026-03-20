import { useState } from 'react';
import { useApp } from '../store/AppContext';
import './AuthPage.css';

export default function AuthPage() {
  const { login, signup } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLogin) {
      login(username, password);
    } else {
      signup(username, password);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card card">
        <div className="auth-emoji float">🎓</div>
        <h2 className="auth-title">Welcome to LearnSpark!</h2>
        <p className="auth-subtitle">{isLogin ? 'Log in to continue your learning journey 🚀' : 'Create an account to start your adventure ✨'}</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Username</label>
            <input 
              className="form-input" 
              placeholder="e.g. Learner123" 
              value={username}
              onChange={e => setUsername(e.target.value)}
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password"
              className="form-input" 
              placeholder="********" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg auth-submit-btn">
            {isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>
        
        <div className="auth-toggle">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button className="auth-toggle-link" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Sign up here' : 'Log in here'}
          </button>
        </div>
        
        {/* Admin hint */}
        <div className="admin-hint">
          Hint: Log in with username <strong>admin</strong> to access the admin dashboard.
        </div>
      </div>
    </div>
  );
}
