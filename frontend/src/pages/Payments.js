import { useState, useEffect } from 'react';
import API from '../api';

const methodIcon = m => ({ UPI: '📱', Card: '💳', Cash: '💵', Wallet: '👛' }[m] || '💳');

export default function Payments() {
  const [data, setData] = useState({ payments: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    API.get(`/payments/history?page=${page}&limit=15`)
      .then(({ data }) => setData(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  const totalSpent = data.payments
    .filter(p => p.payment_status === 'Success')
    .reduce((s, p) => s + parseFloat(p.amount || 0), 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Payments</h1>
        <p className="page-subtitle">{data.total} total transactions</p>
      </div>

      {data.total > 0 && (
        <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-label">Total Transactions</div>
            <div className="stat-value text-accent">{data.total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Showing Page</div>
            <div className="stat-value">{page}/{data.pages}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Page Total</div>
            <div className="stat-value text-success">₹{totalSpent.toFixed(0)}</div>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>
      ) : data.payments.length === 0 ? (
        <div className="empty-state card">
          <div className="icon">💳</div>
          <h3>No payments yet</h3>
          <p>Your payment history will appear here</p>
        </div>
      ) : (
        <>
          {data.payments.map(p => (
            <div key={p.payment_id} className="card" style={{ marginBottom: 16 }}>
              <div className="flex-between mb-16">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 28 }}>{methodIcon(p.payment_method)}</span>
                  <div>
                    <div className="fw-600">{p.payment_method}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {new Date(p.payment_date).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className={`fw-600 ${p.payment_status === 'Success' ? 'text-success' : 'text-accent'}`} style={{ fontSize: 20 }}>
                    ₹{parseFloat(p.amount).toFixed(0)}
                  </div>
                  <span className={`badge badge-${p.payment_status === 'Success' ? 'success' : 'warning'}`}>{p.payment_status}</span>
                </div>
              </div>
              <div style={{ background: 'var(--bg3)', borderRadius: 10, padding: '10px 14px' }}>
                <div className="ride-meta" style={{ gap: 10 }}>
                  <span>🗺️ {p.from_city} → {p.to_city}</span>
                  <span>📏 {parseFloat(p.distance || 0).toFixed(1)} km</span>
                  <span>🧑‍✈️ {p.driver_name}</span>
                  <span>🚗 {p.vehicle_type} · {p.vehicle_number}</span>
                </div>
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
