import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setPending(true);
    try {
      if (mode === 'register') {
        await api('/auth/register', { method: 'POST', body: { name: form.name, email: form.email, password: form.password, phone: form.phone } });
      }
      const res = await api('/auth/login', { method: 'POST', body: { email: form.email, password: form.password } });
      login(res.customer, res.token);
      navigate(res.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="panel narrow">
      <h2>{mode === 'login' ? 'Login' : 'Create account'}</h2>
      <form onSubmit={submit}>
        {mode === 'register' && (
          <>
            <label>Name<input value={form.name} onChange={set('name')} required /></label>
            <label>Phone<input value={form.phone} onChange={set('phone')} /></label>
          </>
        )}
        <label>Email<input type="email" value={form.email} onChange={set('email')} required /></label>
        <label>Password<input type="password" value={form.password} onChange={set('password')} required minLength={6} /></label>
        {error && <p className="error">{error}</p>}
        <button disabled={pending}>{pending ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register & login'}</button>
      </form>
      <p className="muted">
        {mode === 'login' ? 'New customer? ' : 'Already registered? '}
        <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setMode(mode === 'login' ? 'register' : 'login'); }}>
          {mode === 'login' ? 'Create an account' : 'Login'}
        </a>
      </p>
    </div>
  );
}
