import { useState, useEffect, useCallback } from 'react';
import API from '../api';

const statusBadge = s => {
  if (!s) return null;
  const map = { Completed: 'success', Ongoing: 'warning', Pending: 'info', Confirmed: 'info', Cancelled: 'danger' };
  return <span className={`badge badge-${map[s] || 'info'}`}>{s}</span>;
};

function PaymentModal({ ride, onClose, onPaid }) {
  const [method, setMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const methods = [
    { id: 'UPI', icon: '📱', label: 'UPI' },
    { id: 'Card', icon: '💳', label: 'Card' },
    { id: 'Cash', icon: '💵', label: 'Cash' },
    { id: 'Wallet', icon: '👛', label: 'Wallet' },
  ];
  const pay = async () => {
    setLoading(true); setError('');
    try {
      await API.post('/payments', { ride_id: ride.ride_id, payment_method: method });
      onPaid();
    } catch (err) {
      setError(err.response?.data?.error || 'Payment failed');
    } finally { setLoading(false); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">💳 Pay for Ride</div>
        {error && <div className="alert alert-danger">{error}</div>}
        <div style={{ background: 'var(--bg3)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
          <div className="flex-between mb-16">
            <span className="text-muted">Distance</span>
            <span>{parseFloat(ride.distance || 0).toFixed(1)} km</span>
          </div>
          <div className="flex-between">
            <span className="text-muted">Amount Due</span>
            <span className="text-accent fw-600" style={{ fontSize: 22 }}>₹{parseFloat(ride.fare || 0).toFixed(0)}</span>
          </div>
        </div>
        <p className="form-label" style={{ marginBottom: 10 }}>Select Payment Method</p>
        <div className="payment-methods">
          {methods.map(m => (
            <div key={m.id} className={`payment-method ${method === m.id ? 'selected' : ''}`} onClick={() => setMethod(m.id)}>
              <div className="pm-icon">{m.icon}</div>
              {m.label}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
          <button className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={pay} disabled={loading}>
            {loading ? <span className="spinner" /> : `Pay ₹${parseFloat(ride.fare || 0).toFixed(0)}`}
          </button>
        </div>
      </div>
    </div>
  );
}

function ReviewModal({ ride, onClose, onReviewed }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setLoading(true); setError('');
    try {
      await API.post('/reviews', { ride_id: ride.ride_id, rating, comment });
      onReviewed();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review');
    } finally { setLoading(false); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">⭐ Rate Your Ride</div>
        {error && <div className="alert alert-danger">{error}</div>}
        <p className="text-muted mb-16">How was your experience with {ride.driver_name}?</p>
        <div className="stars" style={{ marginBottom: 20 }}>
          {[1, 2, 3, 4, 5].map(s => (
            <span key={s} className="star" onClick={() => setRating(s)}
              style={{ color: s <= rating ? '#f5a623' : '#333', cursor: 'pointer', fontSize: 28 }}>★</span>
          ))}
          <span style={{ marginLeft: 8, color: 'var(--muted)', fontSize: 14 }}>{rating}/5</span>
        </div>
        <div className="form-group">
          <label className="form-label">Comment (optional)</label>
          <textarea className="form-control" rows={3} placeholder="Great driver, smooth ride..."
            value={comment} onChange={e => setComment(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Skip</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={submit} disabled={loading}>
            {loading ? <span className="spinner" /> : 'Submit Review'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MyRides() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payRide, setPayRide] = useState(null);
  const [reviewRide, setReviewRide] = useState(null);
  const [msg, setMsg] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const load = useCallback((p = 1) => {
    setLoading(true);
    API.get(`/bookings/my?page=${p}&limit=15`)
      .then(({ data }) => {
        setRides(data.rides);
        setTotalPages(data.pages);
        setTotal(data.total);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(page); }, [load, page]);

  const completeRide = async (ride_id) => {
    await API.put(`/bookings/${ride_id}/complete`);
    setMsg('Ride completed!');
    load(page);
    setTimeout(() => setMsg(''), 2000);
  };

  return (
    <div>
      {payRide && <PaymentModal ride={payRide} onClose={() => setPayRide(null)}
        onPaid={() => { setPayRide(null); setMsg('Payment successful! 🎉'); load(page); setTimeout(() => setMsg(''), 2500); }} />}
      {reviewRide && <ReviewModal ride={reviewRide} onClose={() => setReviewRide(null)}
        onReviewed={() => { setReviewRide(null); setMsg('Review submitted! ⭐'); setTimeout(() => setMsg(''), 2000); }} />}

      <div className="page-header">
        <h1 className="page-title">My Rides</h1>
        <p className="page-subtitle">{total} total bookings</p>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>
      ) : rides.length === 0 ? (
        <div className="empty-state card">
          <div className="icon">🚖</div>
          <h3>No rides yet</h3>
          <p>Book your first cab to get started</p>
        </div>
      ) : (
        <>
          {rides.map(r => (
            <div key={r.booking_id} className="ride-card">
              <div className="flex-between mb-16">
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Booking #{r.booking_id} · {new Date(r.booking_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {statusBadge(r.booking_status)}
                  {r.ride_status && r.ride_status !== r.booking_status && statusBadge(r.ride_status)}
                </div>
              </div>

              <div className="ride-route">
                <span className="route-dot green" />
                <span style={{ fontSize: 14, flex: 1 }}>{r.pickup_address}, <strong>{r.pickup_city}</strong></span>
              </div>
              <div style={{ borderLeft: '2px dashed var(--border)', marginLeft: 4, paddingLeft: 18, height: 16, marginBottom: 4 }} />
              <div className="ride-route" style={{ marginBottom: 16 }}>
                <span className="route-dot red" />
                <span style={{ fontSize: 14, flex: 1 }}>{r.drop_address}, <strong>{r.drop_city}</strong></span>
              </div>

              <div className="ride-meta">
                {r.driver_name && <span>Driver: <strong>{r.driver_name}</strong> ({parseFloat(r.driver_rating || 0).toFixed(1)}⭐)</span>}
                {r.vehicle_model && <span>Vehicle: <strong>{r.vehicle_model}</strong> · {r.vehicle_color}</span>}
                {r.vehicle_number && <span>Plate: <strong>{r.vehicle_number}</strong></span>}
                {r.distance && <span>Distance: <strong>{parseFloat(r.distance).toFixed(1)} km</strong></span>}
                {r.fare && <span>Fare: <strong className="text-accent">₹{parseFloat(r.fare).toFixed(0)}</strong></span>}
                {r.payment_status && <span>Payment: <strong className={r.payment_status === 'Success' ? 'text-success' : ''}>{r.payment_status} {r.payment_method ? `· ${r.payment_method}` : ''}</strong></span>}
                {r.review_rating && <span>Your Rating: <strong>{'★'.repeat(r.review_rating)}</strong></span>}
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                {r.ride_status === 'Ongoing' && (
                  <button className="btn btn-success" onClick={() => completeRide(r.ride_id)}>✓ End Ride</button>
                )}
                {r.ride_status === 'Completed' && r.payment_status !== 'Success' && (
                  <button className="btn btn-primary" onClick={() => setPayRide(r)}>💳 Pay Now</button>
                )}
                {r.ride_status === 'Completed' && r.payment_status === 'Success' && !r.review_rating && (
                  <button className="btn btn-outline" onClick={() => setReviewRide(r)}>⭐ Leave Review</button>
                )}
              </div>
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 24, marginBottom: 8 }}>
              <button className="btn btn-outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span style={{ color: 'var(--muted)', fontSize: 14 }}>Page {page} of {totalPages}</span>
              <button className="btn btn-outline" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
