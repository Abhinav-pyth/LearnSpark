import { useApp } from '../store/AppContext';

export default function SchoolAdminDashboard() {
  const { userState, schoolUsers, approveUser, rejectUser } = useApp();

  if (userState?.role !== 'schooladmin') {
    return <div className="card" style={{margin: '2rem'}}>Access Denied. School Admin only.</div>;
  }

  const pendingUsers = schoolUsers.filter(u => u.status === 'pending');
  const activeUsers = schoolUsers.filter(u => u.status === 'approved' && u.id !== userState.id);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="emoji-header">
        <div className="emoji-icon">🛡️</div>
        <div>
          <h1 className="section-title">School Admin Dashboard</h1>
          <p className="section-subtitle">Manage `{userState.schoolId}` Registrations and Campus Staff.</p>
        </div>
      </div>

      {/* Pending Approvals */}
      <div className="card">
        <h2 className="card-title" style={{color: 'var(--gold)'}}>⚠️ Pending Approvals ({pendingUsers.length})</h2>
        <p className="section-subtitle" style={{marginBottom: '1.5rem'}}>Review requested registrations for your school.</p>
        
        {pendingUsers.length === 0 ? (
           <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--bg-hover)', borderRadius: '12px' }}>
             No pending actions!
           </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {pendingUsers.map(u => (
              <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid var(--border)', borderRadius: '12px', background: 'var(--bg-secondary)' }}>
                <div>
                  <h3 style={{fontSize: '1.1rem', marginBottom: '4px'}}>{u.name}</h3>
                  <div style={{fontSize: '0.9rem', color: 'var(--text-sub)'}}>Requested Role: <strong style={{textTransform:'uppercase'}}>{u.role}</strong></div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn btn-primary" style={{background: 'var(--green)'}} onClick={() => approveUser(u.id)}>Approve ✅</button>
                  <button className="btn btn-primary" style={{background: 'var(--red)'}} onClick={() => rejectUser(u.id)}>Reject ❌</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Roster (School Level) */}
      <div className="card">
        <h2 className="card-title">🏫 Active Campus Directory</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
           {activeUsers.length === 0 ? <p style={{color:'var(--text-sub)'}}>No approved users yet.</p> : activeUsers.map(u => (
              <div key={u.id} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--bg-hover)' }}>
                 <div style={{fontWeight: '800', fontSize:'1.1rem'}}>{u.name}</div>
                 <div style={{fontSize:'0.85rem', color:'var(--text-sub)', textTransform: 'uppercase', marginTop:'4px'}}>{u.role}</div>
              </div>
           ))}
        </div>
      </div>
    </div>
  );
}
