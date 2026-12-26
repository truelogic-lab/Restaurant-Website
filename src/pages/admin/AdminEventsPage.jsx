import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet, apiPatch } from '../../lib/api';
import './AdminPages.css';

const statuses = ['requested', 'reviewing', 'quoted', 'confirmed', 'completed', 'cancelled'];

export default function AdminEventsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    apiGet('/api/admin/events', { auth: true })
      .then((data) => setRows(data.requests || []))
      .catch((err) => setError(err.message || 'Could not load event requests'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const updateStatus = async (id, status) => {
    setBusyId(id);
    try {
      await apiPatch(`/api/admin/events?id=${id}`, { status }, { auth: true });
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch (err) {
      setError(err.message || 'Could not update status');
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="admin-page">
      <div className="admin-page-inner">
        <div className="admin-page-head">
          <div>
            <p className="admin-eyebrow">Operations</p>
            <h1>Event requests</h1>
          </div>
          <div className="admin-page-actions">
            <button type="button" className="admin-secondary" onClick={load}>Refresh</button>
            <Link to="/admin" className="admin-link">Dashboard</Link>
          </div>
        </div>

        <div className="admin-nav-row">
          <Link to="/admin" className="admin-nav-link">Dashboard</Link>
          <Link to="/admin/orders" className="admin-nav-link">Orders</Link>
          <Link to="/admin/reservations" className="admin-nav-link">Reservations</Link>
          <Link to="/admin/photoshoots" className="admin-nav-link">Photoshoots</Link>
          <Link to="/admin/events" className="admin-nav-link">Events</Link>
          <Link to="/admin/customers" className="admin-nav-link">Customers</Link>
          <Link to="/admin/payments" className="admin-nav-link">Payments</Link>
          <Link to="/admin/staff" className="admin-nav-link">Staff</Link>
          <Link to="/admin/reports" className="admin-nav-link">Reports</Link>
        </div>

        {error && <p className="admin-error" role="alert">{error}</p>}
        {loading && <p className="admin-muted">Loading…</p>}
        {!loading && rows.length === 0 && <p className="admin-muted">No event requests yet.</p>}

        {!loading && rows.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Event</th>
                  <th>Organizer</th>
                  <th>Date</th>
                  <th>Guests</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.reference}</strong></td>
                    <td>
                      {r.custom_title || r.event_type}
                      {r.is_custom && <span className="admin-cell-sub">Custom event</span>}
                    </td>
                    <td>
                      {r.organizer_name}
                      <span className="admin-cell-sub">{r.organizer_phone}</span>
                    </td>
                    <td>{r.event_date} · {r.session_slot}</td>
                    <td>{r.guest_count}</td>
                    <td>
                      <select
                        value={r.status}
                        disabled={busyId === r.id}
                        onChange={(e) => updateStatus(r.id, e.target.value)}
                        className="admin-status-select"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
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
