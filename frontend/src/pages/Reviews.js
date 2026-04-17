import { useState, useEffect } from 'react';
import API from '../api';

const StarDisplay = ({ rating }) => (
  <span style={{ color: '#f5a623', letterSpacing: 2 }}>
    {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
  </span>
);

export default function Reviews() {
  const [data, setData] = useState({ reviews: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    API.get(`/reviews/my?page=${page}&limit=15`)
      .then(({ data }) => setData(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  const avgRating = data.reviews.length
    ? (data.reviews.reduce((s, r) => s + r.rating, 0) / data.reviews.length).toFixed(1)
    : 0;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Reviews</h1>
        <p className="page-subtitle">{data.total} reviews given</p>
      </div>

      {data.total > 0 && (
        <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-label">Total Reviews</div>
            <div className="stat-value text-accent">{data.total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg Rating Given</div>
            <div className="stat-value">⭐ {avgRating}</div>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>
      ) : data.reviews.length === 0 ? (
        <div className="empty-state card">
          <div className="icon">⭐</div>
          <h3>No reviews yet</h3>
          <p>Complete a ride and rate your driver</p>
        </div>
      ) : (
        <>
          {data.reviews.map(r => (
            <div key={r.review_id} className="card" style={{ marginBottom: 16 }}>
              <div className="flex-between mb-16">
                <div>
                  <div className="fw-600" style={{ marginBottom: 4 }}>🧑‍✈️ {r.driver_name}</div>
                  <StarDisplay rating={r.rating} />
                </div>
                <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--muted)' }}>
                  {new Date(r.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
              </div>

              {r.comment && (
                <div style={{ background: 'var(--bg3)', borderRadius: 10, padding: '10px 14px', marginBottom: 12, fontStyle: 'italic', fontSize: 14, color: 'var(--text)' }}>
                  "{r.comment}"
                </div>
              )}

              <div className="ride-meta">
                <span>🗺️ {r.from_city} → {r.to_city}</span>
                <span>📏 {parseFloat(r.distance || 0).toFixed(1)} km</span>
                <span>💰 ₹{parseFloat(r.fare || 0).toFixed(0)}</span>
                <span>🚗 {r.vehicle_type} · {r.vehicle_number}</span>
                <span>Driver avg: ⭐ {parseFloat(r.driver_avg_rating || 0).toFixed(2)}</span>
              </div>
            </div>
          ))}

          {data.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 24 }}>
              <button className="btn btn-outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span style={{ color: 'var(--muted)', fontSize: 14 }}>Page {page} of {data.pages}</span>
              <button className="btn btn-outline" disabled={page === data.pages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
