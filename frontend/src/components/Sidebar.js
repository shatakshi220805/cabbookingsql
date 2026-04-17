import { useAuth } from '../context/AuthContext';

const navItems = [
  { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
  { id: 'book', icon: '🚖', label: 'Book a Cab' },
  { id: 'rides', icon: '📋', label: 'My Rides' },
  { id: 'payments', icon: '💳', label: 'Payments' },
  { id: 'reviews', icon: '⭐', label: 'Reviews' },
];

export default function Sidebar({ page, setPage }) {
  const { user, logout } = useAuth();
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <span>🚖</span> RideX
      </div>

      <nav style={{ flex: 1 }}>
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => setPage(item.id)}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 8px', cursor: 'pointer', borderRadius: 10,
            transition: 'background 0.2s',
          }}
          onClick={() => setPage('profile')}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'rgba(245,166,35,0.2)', border: '1.5px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: 'var(--accent)', fontFamily: 'Syne',
            flexShrink: 0,
          }}>
            {initials}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>View profile</div>
          </div>
        </div>
        <button className="nav-item" style={{ color: 'var(--danger)', marginTop: 4 }} onClick={logout}>
          <span className="icon">🚪</span> Sign Out
        </button>
      </div>
    </div>
  );
}
