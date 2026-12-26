import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './AdminLoginPage.css';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isAdmin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (isAuthenticated && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      const user = await login(email.trim(), password);
      if (user.role !== 'admin' && user.role !== 'manager') {
        setError('This account does not have admin access.');
        setBusy(false);
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not sign in');
      setBusy(false);
    }
  };

  return (
    <section className="admin-login">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <span className="admin-login-mark">B</span>
          <span>Botanico Kitchen</span>
        </div>

        <p className="admin-login-eyebrow">Staff &amp; Admin</p>
        <h1 className="admin-login-title">Sign in</h1>
        <p className="admin-login-lead">
          Use your Botanico staff account to manage menu items, plant shop
          inventory, orders and bookings.
        </p>

        <form onSubmit={submit} noValidate className="admin-login-form">
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError('');
              }}
              placeholder="admin@botanico.co.ke"
              autoComplete="email"
              autoFocus
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) setError('');
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </label>

          {error && (
            <p className="admin-login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="admin-login-submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Continue'}
          </button>
        </form>

        <div className="admin-login-footer">
          <Link to="/" className="admin-login-link">
            Return to site
          </Link>
          <Link to="/contact" className="admin-login-link">
            Need access?
          </Link>
        </div>
      </div>
    </section>
  );
}
