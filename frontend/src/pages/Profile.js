import { useAuth } from '../context/AuthContext';

export default function Profile({ setPage }) {
  const { user, logout } = useAuth();

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Your account details</p>
      </div>

      <div className="card" style={{ maxWidth: 480 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'rgba(245,166,35,0.15)', border: '2px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Syne', fontSize: 24, fontWeight: 700, color: 'var(--accent)'
          }}>
            {initials}
          </div>
          <div>
            <h2 style={{ fontFamily: 'Syne', fontSize: 22 }}>{user?.name}</h2>
            <p className="text-muted">{user?.email}</p>
          </div>
        </div>

        <hr className="divider" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 20 }}>
          {[
            { label: 'Full Name', value: user?.name, icon: '👤' },
            { label: 'Email', value: user?.email, icon: '📧' },
            { label: 'Phone', value: user?.phone || 'Not provided', icon: '📱' },
            { label: 'User ID', value: `#${user?.user_id}`, icon: '🪪' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', gap: 14, alignItems: 'center', background: 'var(--bg3)', borderRadius: 10, padding: '12px 16px' }}>
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <div>
                <div className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 }}>{item.label}</div>
                <div style={{ fontWeight: 500 }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>

        <hr className="divider" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn btn-outline" style={{ justifyContent: 'center' }} onClick={() => setPage('rides')}>
            📋 View My Rides
          </button>
          <button className="btn btn-outline" style={{ justifyContent: 'center' }} onClick={() => setPage('payments')}>
            💳 Payment History
          </button>
          <button className="btn btn-danger" style={{ justifyContent: 'center', marginTop: 8 }} onClick={logout}>
            🚪 Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
