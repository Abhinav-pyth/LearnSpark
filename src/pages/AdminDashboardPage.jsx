import { useApp } from '../store/AppContext';
import './AdminDashboardPage.css';

export default function AdminDashboardPage() {
  const { user, chapters, quizResults, logout } = useApp();
  
  if (user.role !== 'admin') {
    return <div style={{padding: '2rem'}}>Access Denied. You are not an admin.</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div className="admin-title">
          <span className="admin-emoji">🛡️</span>
          <h1>Admin Dashboard</h1>
        </div>
        <button className="btn btn-ghost logout-btn" onClick={logout}>Logout 👋</button>
      </div>

      <div className="admin-content">
        <div className="admin-card card">
          <h2>Platform Overview</h2>
          <div className="admin-stats">
            <div className="admin-stat-item">
              <div className="stat-number">{chapters.length}</div>
              <div className="stat-label">Total Chapters</div>
            </div>
            <div className="admin-stat-item">
              <div className="stat-number">{quizResults?.length || 0}</div>
              <div className="stat-label">Quizzes Taken</div>
            </div>
          </div>
        </div>

        <div className="admin-card card">
          <h2>Student Performance Reports</h2>
          <p className="admin-desc">Recent activity and scores across the platform.</p>
          {(!quizResults || quizResults.length === 0) ? (
            <div className="empty-admin">No quiz data available yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Chapter ID</th>
                  <th>Score</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {quizResults.map((r, i) => (
                  <tr key={i}>
                    <td>{user.name}</td>
                    <td>{r.chapterId}</td>
                    <td>{r.score}%</td>
                    <td>{new Date(r.timestamp || Date.now()).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
