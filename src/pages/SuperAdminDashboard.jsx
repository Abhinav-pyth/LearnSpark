import { useState } from 'react';
import { useApp } from '../store/AppContext';

export default function SuperAdminDashboard() {
  const { userState, schools, schoolUsers: users, addSchool, approveUser, rejectUser } = useApp();
  const [newSchoolName, setNewSchoolName] = useState('');

  if (userState?.role !== 'superadmin') {
    return <div className="card" style={{margin: '2rem'}}>Access Denied. Super Admin only.</div>;
  }

  const handleCreateSchool = (e) => {
    e.preventDefault();
    if (!newSchoolName) return;
    
    addSchool({ name: newSchoolName });
    setNewSchoolName('');
  };

  const pendingAdmins = (users || []).filter(u => u.status === 'pending' && u.role === 'schooladmin');

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="emoji-header">
        <div className="emoji-icon">🌐</div>
        <div>
          <h1 className="section-title">Super Admin Portal</h1>
          <p className="section-subtitle">Manage the global multi-tenant infrastructure.</p>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">🏢 Register New School</h2>
        <form onSubmit={handleCreateSchool} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <div>
            <label className="form-label">School Name</label>
            <input 
              required 
              className="form-input" 
              placeholder="e.g. Springfield Elementary"
              value={newSchoolName}
              onChange={e => setNewSchoolName(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" type="submit">Create School</button>
        </form>
      </div>

      {pendingAdmins.length > 0 && (
        <div className="card" style={{ borderColor: 'var(--gold)' }}>
          <h2 className="card-title" style={{ color: 'var(--gold)' }}>⚠️ Pending School Administrators ({pendingAdmins.length})</h2>
          <p className="card-desc">These users have requested to be the founding head of their selected campus.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {pendingAdmins.map(u => {
               const targetSchool = schools.find(s => s.id === u.schoolId);
               return (
                  <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid var(--border)', borderRadius: '12px', background: 'var(--bg-secondary)' }}>
                    <div>
                      <h3 style={{fontSize: '1.1rem', marginBottom: '4px'}}>{u.name || u.username}</h3>
                      <div style={{fontSize: '0.9rem', color: 'var(--text-sub)'}}>Requested Campus: <strong>{targetSchool ? targetSchool.name : 'Unknown'}</strong></div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button className="btn btn-primary" style={{background: 'var(--green)'}} onClick={() => approveUser(u.id)}>Approve ✅</button>
                      <button className="btn btn-primary" style={{background: 'var(--red)'}} onClick={() => rejectUser(u.id)}>Reject ❌</button>
                    </div>
                  </div>
               )
            })}
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="card-title">📚 Active Schools Directory</h2>
        <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {schools.length === 0 && <div className="empty-state"><p>No schools registered yet.</p></div>}
          {schools.map(s => {
            const schoolAdmins = (users || []).filter(u => u.schoolId === s.id && u.role === 'schooladmin' && u.status === 'approved');
            const totalUsers = (users || []).filter(u => u.schoolId === s.id).length;
            return (
              <div key={s.id} style={{ padding: '1.5rem', border: '1px solid var(--border)', borderRadius: '12px', background: 'var(--bg-hover)' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>{s.name}</h3>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-sub)' }}>
                  <strong>Admins:</strong> {schoolAdmins.length > 0 ? schoolAdmins.map(a => a.name || a.username).join(', ') : 'None assigned'}
                  <span style={{ margin: '0 10px' }}>|</span>
                  <strong>Registered Users:</strong> {totalUsers}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
