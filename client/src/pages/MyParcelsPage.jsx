import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import ParcelCard from '../components/ParcelCard';

const STATUSES = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await api('/parcels/my', { token });
        if (!ignore) setParcels(res.data);
      } catch (err) {
        if (err.status === 401) { logout(); navigate('/'); return; }
        if (!ignore) setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => { ignore = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleCancel(trackingId) {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;
    setActionError('');
    try {
      const res = await api(`/parcels/${parcel._id}/cancel`, { method: 'PATCH', token });
      setParcels((prev) => prev.map((p) => (p._id === res.data._id ? res.data : p))); // no re-fetch
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); return; }
      setActionError(err.message);
    }
  }

  // derived at render; the full list stays in state
  const visible = filter === 'all' ? parcels : parcels.filter((p) => p.status === filter);

  if (loading) return <p className="panel">Loading your parcels…</p>;
  if (error) return <p className="panel error">{error}</p>;

  return (
    <div className="panel">
      <div className="row">
        <h2>My parcels</h2>
        <label className="inline">Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s === 'all' ? 'All' : s}</option>)}
          </select>
        </label>
      </div>
      {actionError && <p className="error">{actionError}</p>}
      {visible.length === 0 && <p className="muted">{parcels.length === 0 ? 'You have no parcels yet.' : 'No parcels with this status.'}</p>}
      <div className="grid">
        {visible.map((p) => (
          <ParcelCard
            key={p._id}
            trackingId={p.trackingId}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
