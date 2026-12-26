import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../../lib/api';
import './AdminPages.css';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiGet('/api/admin/customers', { auth: true })
      .then((data) => setCustomers(data.customers || []))
      .catch((err) => setError(err.message || 'Could not load customers'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="admin-page">
      <div className="admin-page-inner">
        <div className="admin-page-head">
          <div>
            <p className="admin-eyebrow">People</p>
            <h1>Customers</h1>
          </div>
          <Link to="/admin" className="admin-link">Dashboard</Link>
        </div>
        {error && <p className="admin-error">{error}</p>}
        {loading && <p className="admin-muted">Loading customers…</p>}
        {!loading && customers.length === 0 && (
          <p className="admin-muted">No customers have registered yet.</p>
        )}
        {!loading && customers.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>{c.full_name || c.name}</td>
                    <td>{c.email}</td>
                    <td>{c.phone || '—'}</td>
                    <td>{c.role}</td>
                    <td>{new Date(c.created_at).toLocaleDateString('en-KE')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
