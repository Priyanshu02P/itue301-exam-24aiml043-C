import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="nav">
      <strong className="brand">📦 SwiftParcel</strong>
      <div className="links">
        {!token && <Link to="/">Login</Link>}
        {token && <Link to="/book">Book Parcel</Link>}
        {token && <Link to="/my-parcels">My Parcels</Link>}
        {role === 'agent' && <Link to="/agent">Agent Panel</Link>}
      </div>
      {token && (
        <div className="who">
          <span>{customer?.name}</span>
          <button onClick={() => { logout(); navigate('/'); }}>Logout</button>
        </div>
      )}
    </nav>
  );
}
