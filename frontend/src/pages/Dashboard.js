import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';

export default function Dashboard({ setPage }) {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/stats/me')
      .then(({ data }) => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const monthlyData = stats?.monthly || [];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="page-subtitle">Here's your ride activity overview</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Rides</div>
              <div className="stat-value text-accent">{stats?.total_bookings || 0}</div>
              <div className="stat-sub">All time bookings</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Completed</div>
              <div className="stat-value text-success">{stats?.completed || 0}</div>
              <div className="stat-sub">Successful rides</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Spent</div>
              <div className="stat-value">₹{parseFloat(stats?.total_spent || 0).toFixed(0)}</div>
              <div className="stat-sub">Avg ₹{parseFloat(stats?.avg_fare || 0).toFixed(0)}/ride</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Reviews Given</div>
              <div className="stat-value text-accent">{stats?.total_reviews || 0}</div>
              <div className="stat-sub">Avg rating: {parseFloat(stats?.avg_rating || 0).toFixed(1)} ⭐</div>
            </div>
          </div>

          {monthlyData.length > 0 && (
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontFamily: 'Syne', marginBottom: 16, fontSize: 16 }}>📈 Last 6 Months Activity</h3>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', height: 100 }}>
                {monthlyData.map(m => {
                  const maxRides = Math.max(...monthlyData.map(x => x.rides), 1);
                  const pct = (m.rides / maxRides) * 100;
                  return (
                    <div key={m.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 11, color: 'var(--muted)' }}>{m.rides}</span>
                      <div style={{
                        width: '100%', height: `${Math.max(pct, 8)}%`,
                        background: 'var(--accent)', borderRadius: 4, minHeight: 8
                      }} />
                      <span style={{ fontSize: 10, color: 'var(--muted)' }}>
                        {m.month.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => setPage('book')}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🚖</div>
          <h3 style={{ fontFamily: 'Syne', marginBottom: 6 }}>Book a Cab</h3>
          <p className="text-muted">Choose pickup & drop, get a ride instantly</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }}>Book Now →</button>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => setPage('rides')}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>📋</div>
          <h3 style={{ fontFamily: 'Syne', marginBottom: 6 }}>My Rides</h3>
          <p className="text-muted">View all your bookings and ride details</p>
          <button className="btn btn-outline" style={{ marginTop: 16 }}>View Rides →</button>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => setPage('payments')}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>💳</div>
          <h3 style={{ fontFamily: 'Syne', marginBottom: 6 }}>Payments</h3>
          <p className="text-muted">Manage payments and view transaction history</p>
          <button className="btn btn-outline" style={{ marginTop: 16 }}>View Payments →</button>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => setPage('reviews')}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>⭐</div>
          <h3 style={{ fontFamily: 'Syne', marginBottom: 6 }}>Reviews</h3>
          <p className="text-muted">Rate your drivers and see past reviews</p>
          <button className="btn btn-outline" style={{ marginTop: 16 }}>My Reviews →</button>
        </div>
      </div>
    </div>
  );
}
