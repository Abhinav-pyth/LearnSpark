import { useState } from 'react';
import { useApp } from '../store/AppContext';
import './AuthPage.css';

export default function AuthPage() {
  const { login, signup, schools, seedDiagnosticData } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [schoolId, setSchoolId] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLogin) {
      login(username, password);
    } else {
      if (!schoolId && username.toLowerCase() !== 'superadmin') {
        alert("Please select a school to register for.");
        return;
      }
      signup({ username, password, role, schoolId });
      // Reset form on signup so they can login after approval
      setIsLogin(true);
      setUsername('');
      setPassword('');
    }
  };

  return (
    <div className="auth-container" style={{ background: 'var(--bg-main)' }}>
      <div className="auth-card card" style={{ borderColor: 'var(--blue)' }}>
        <div className="auth-emoji float">🏢</div>
        <h2 className="auth-title">EduVibe Enterprise</h2>
        <p className="auth-subtitle">
          {isLogin ? 'Secure access to your campus portal.' : 'Register for your school network.'}
        </p>
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Username</label>
            <input 
              className="form-input" 
              placeholder="e.g. jsmith22" 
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
              placeholder="••••••••" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required 
            />
          </div>

          {!isLogin && username.toLowerCase() !== 'superadmin' && (
            <>
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label className="form-label">Select Your School</label>
                <select 
                  className="form-input" 
                  value={schoolId} 
                  onChange={e => setSchoolId(e.target.value)} 
                  required
                >
                  <option value="" disabled>-- Choose a School --</option>
                  {schools.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label className="form-label">Select Your Role</label>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="role" 
                      value="student" 
                      checked={role === 'student'} 
                      onChange={e => setRole(e.target.value)} 
                    /> Student
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="role" 
                      value="teacher" 
                      checked={role === 'teacher'} 
                      onChange={e => setRole(e.target.value)} 
                    /> Teacher
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="role" 
                      value="schooladmin" 
                      checked={role === 'schooladmin'} 
                      onChange={e => setRole(e.target.value)} 
                    /> School Admin
                  </label>
                </div>
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary btn-lg auth-submit-btn" style={{ background: 'var(--blue)' }}>
            {isLogin ? 'Secure Log In' : 'Submit Registration'}
          </button>
        </form>
        
        <div className="auth-toggle">
          {isLogin ? "Need campus access? " : "Already approved? "}
          <button className="auth-toggle-link" style={{ color: 'var(--blue)' }} onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Register here' : 'Log in here'}
          </button>
        </div>
        
        <div className="admin-hint" style={{ marginTop: '1rem', background: 'var(--bg-hover)', padding: '12px', borderRadius: '8px', fontSize: '0.85rem' }}>
          <strong>Demo Logins:</strong><br/>
          Super Admin: <code>superadmin</code> / <code>123</code><br/>
          School Admin: <code>admin</code> / <code>123</code>
        </div>

        {username.toLowerCase() === 'debug' && (
          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <button 
              className="btn btn-ghost" 
              style={{ border: '2px dashed var(--red)', color: 'var(--red)' }}
              onClick={seedDiagnosticData}
            >
              ⚠️ FORCE SEED DIAGNOSTIC DATA
            </button>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-sub)', marginTop: '4px' }}>
              Creates a default school and sample science chapter.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
