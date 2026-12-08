// Presentational only: receives data + onCancel, never calls the API.
const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#7c3aed',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <div className="card">
      <div className="card-head">
        <strong>{trackingId}</strong>
        <span className="pill" style={{ background: STATUS_COLORS[status] || '#6b7280' }}>{status}</span>
      </div>
      {serviceType === 'express' && <span className="tag">EXPRESS</span>}
      <p>To: <b>{destinationCity}</b></p>
      <p>Weight: {weightKg} kg · Service: {serviceType}</p>
      <p>Charge: <b>₹{charge}</b></p>
      {status === 'booked' && <button className="danger" onClick={() => onCancel(trackingId)}>Cancel</button>}
    </div>
  );
}
