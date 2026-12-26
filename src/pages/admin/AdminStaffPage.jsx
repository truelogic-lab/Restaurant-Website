import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../../lib/api';
import './AdminPages.css';

export default function AdminStaffPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiGet('/api/admin/staff', { auth: true })
      .then((data) => setStaff(data.staff || []))
      .catch((err) => setError(err.message || 'Could not load staff'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="admin-page">
      <div className="admin-page-inner">
        <div className="admin-page-head">
          <div>
            <p className="admin-eyebrow">People</p>
            <h1>Staff &amp; Admins</h1>
          </div>
          <Link to="/admin" className="admin-link">Dashboard</Link>
        </div>
        {error && <p className="admin-error">{error}</p>}
        {loading && <p className="admin-muted">Loading staff…</p>}
        {!loading && staff.length === 0 && (
          <div className="admin-empty">
            <p>
              Staff accounts are managed through the database. Endpoint
              <code>GET /api/admin/staff</code> and role management writes are
              ready for expansion once you add the remaining serverless routes.
            </p>
          </div>
        )}
        {!loading && staff.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Active</th>
                  <th>Last login</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((u) => (
                  <tr key={u.id}>
                    <td>{u.full_name || u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>{u.is_active ? 'Yes' : 'No'}</td>
                    <td>{u.last_login_at ? new Date(u.last_login_at).toLocaleString('en-KE') : '—'}</td>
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
