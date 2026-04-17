import { useState, useEffect } from 'react';
import API from '../api';

export default function BookCab({ setPage }) {
  const [locations, setLocations] = useState([]);
  const [form, setForm] = useState({ pickup_location_id: '', drop_location_id: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/bookings/locations').then(({ data }) => setLocations(data));
  }, []);

  // Group locations by Delhi area
  const grouped = locations.reduce((acc, loc) => {
    const area = loc.city || 'Other';
    if (!acc[area]) acc[area] = [];
    acc[area].push(loc);
    return acc;
  }, {});

  const areaOrder = [
    'Central Delhi', 'New Delhi', 'South Delhi', 'South-West Delhi',
    'East Delhi', 'West Delhi', 'North Delhi', 'North-East Delhi'
  ];
  const sortedAreas = [...new Set([...areaOrder, ...Object.keys(grouped)])].filter(a => grouped[a]);

  const submit = async e => {
    e.preventDefault();
    if (form.pickup_location_id === form.drop_location_id) {
      setError('Pickup and drop locations must be different'); return;
    }
    setError(''); setLoading(true);
    try {
      const { data } = await API.post('/bookings', form);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (result) return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Ride Confirmed! 🎉</h1>
        <p className="page-subtitle">Your cab has been assigned in Delhi</p>
      </div>
      <div className="card" style={{ maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 56 }}>🚖</div>
          <h2 style={{ fontFamily: 'Syne', marginTop: 12 }}>Driver On The Way</h2>
        </div>
        <div style={{ background: 'var(--bg3)', borderRadius: 12, padding: 16, marginBottom: 16 }}>
          <div className="flex-between mb-16">
            <span className="text-muted">Booking ID</span>
            <span className="fw-600">#{result.booking_id}</span>
          </div>
          <div className="flex-between mb-16">
            <span className="text-muted">Ride ID</span>
            <span className="fw-600">#{result.ride_id}</span>
          </div>
          <div className="flex-between mb-16">
            <span className="text-muted">Driver</span>
            <span className="fw-600">{result.driver_name}</span>
          </div>
          <div className="flex-between mb-16">
            <span className="text-muted">Vehicle</span>
            <span className="fw-600">{result.vehicle_model} ({result.vehicle_number})</span>
          </div>
          <div className="flex-between mb-16">
            <span className="text-muted">Distance</span>
            <span className="fw-600">{parseFloat(result.distance).toFixed(1)} km</span>
          </div>
          <div className="flex-between">
            <span className="text-muted">Estimated Fare</span>
            <span className="fw-600 text-accent" style={{ fontSize: 20 }}>₹{parseFloat(result.fare).toFixed(0)}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => setPage('rides')}>
            View My Rides
          </button>
          <button className="btn btn-outline btn-lg" style={{ flex: 1 }} onClick={() => { setResult(null); setForm({ pickup_location_id: '', drop_location_id: '' }); }}>
            Book Another
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Book a Cab</h1>
        <p className="page-subtitle">Delhi cab service — 52 locations across all areas</p>
      </div>
      <div className="card" style={{ maxWidth: 500 }}>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">📍 Pickup Location</label>
            <select className="form-control" value={form.pickup_location_id}
              onChange={e => setForm(f => ({ ...f, pickup_location_id: e.target.value }))} required>
              <option value="">Choose pickup point in Delhi...</option>
              {sortedAreas.map(area => (
                <optgroup key={area} label={`— ${area} —`}>
                  {grouped[area].map(l => (
                    <option key={l.location_id} value={l.location_id}>
                      {l.address} ({l.pincode})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">🏁 Drop Location</label>
            <select className="form-control" value={form.drop_location_id}
              onChange={e => setForm(f => ({ ...f, drop_location_id: e.target.value }))} required>
              <option value="">Choose destination in Delhi...</option>
              {sortedAreas.map(area => (
                <optgroup key={area} label={`— ${area} —`}>
                  {grouped[area].map(l => (
                    <option key={l.location_id} value={l.location_id}>
                      {l.address} ({l.pincode})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div style={{ background: 'var(--bg3)', borderRadius: 12, padding: 14, marginBottom: 20, fontSize: 13, color: 'var(--muted)' }}>
            ℹ️ Fare: ₹12–18/km + ₹30–60 base charge. All locations within Delhi NCT. A driver will be auto-assigned.
          </div>
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            {loading ? <><span className="spinner" /> Finding Driver in Delhi...</> : '🚖 Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}
