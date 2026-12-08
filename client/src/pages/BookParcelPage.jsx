import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { calcCharge } from '../utils/charge';
import { CITIES } from '../utils/cities';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [hubsError, setHubsError] = useState('');
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(null);

  useEffect(() => {
    api('/hubs')
      .then((res) => setHubs(res.data.filter((h) => h.isOperational)))
      .catch(() => setHubsError('Unable to load hubs. Please try again.'));
  }, []);

  // derived during render — NOT stored in state
  const estimate = calcCharge(weightKg, serviceType);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBooked(null);
    setPending(true);
    try {
      const res = await api('/parcels', {
        method: 'POST',
        token,
        body: { originHubId, destinationCity, weightKg: Number(weightKg), serviceType },
      });
      setBooked(res.data);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); return; }
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="panel narrow">
      <h2>Book a parcel</h2>
      {hubsError && <p className="error">{hubsError}</p>}
      <form onSubmit={submit}>
        <label>Origin hub
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
            <option value="">Select a hub…</option>
            {hubs.map((h) => <option key={h._id} value={h._id}>{h.name} — {h.city}</option>)}
          </select>
        </label>
        <label>Destination city
          <select value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required>
            <option value="">Select a city…</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label>Weight (kg)
          <input type="number" step="0.1" min="0.1" max="30" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} required />
        </label>
        <label>Service type
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>
        <p className="estimate">Estimated charge: <b>₹{estimate ?? '___'}</b></p>
        {error && <p className="error">{error}</p>}
        <button disabled={pending || estimate === null}>{pending ? 'Booking…' : 'Book parcel'}</button>
      </form>
      {booked && (
        <p className="success">
          Parcel booked! Tracking ID: <b>{booked.trackingId}</b> (charge ₹{booked.charge})
        </p>
      )}
    </div>
  );
}
