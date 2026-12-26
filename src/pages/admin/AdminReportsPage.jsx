import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../../lib/api';
import './AdminPages.css';

export default function AdminReportsPage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiGet('/api/admin/overview', { auth: true })
      .then((data) => setOverview(data.overview))
      .catch((err) => setError(err.message || 'Could not load overview'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="admin-page">
      <div className="admin-page-inner">
        <div className="admin-page-head">
          <div>
            <p className="admin-eyebrow">Business</p>
            <h1>Reports</h1>
          </div>
          <Link to="/admin" className="admin-link">Dashboard</Link>
        </div>

        {error && <p className="admin-error">{error}</p>}
        {loading && <p className="admin-muted">Loading overview…</p>}
        {overview && (
          <div className="admin-stats-grid">
            <div className="admin-stat">
              <p className="admin-stat-label">Total orders</p>
              <p className="admin-stat-value">{overview.total_orders}</p>
            </div>
            <div className="admin-stat">
              <p className="admin-stat-label">Paid orders</p>
              <p className="admin-stat-value">{overview.paid_orders}</p>
            </div>
            <div className="admin-stat">
              <p className="admin-stat-label">Revenue (KES)</p>
              <p className="admin-stat-value">{Number(overview.revenue || 0).toLocaleString('en-KE')}</p>
            </div>
            <div className="admin-stat">
              <p className="admin-stat-label">Active orders</p>
              <p className="admin-stat-value">{overview.active_orders}</p>
            </div>
            <div className="admin-stat">
              <p className="admin-stat-label">Active menu items</p>
              <p className="admin-stat-value">{overview.active_menu_items}</p>
            </div>
            <div className="admin-stat">
              <p className="admin-stat-label">Active plant products</p>
              <p className="admin-stat-value">{overview.active_plants}</p>
            </div>
            <div className="admin-stat">
              <p className="admin-stat-label">Pending reservations</p>
              <p className="admin-stat-value">{overview.pending_reservations}</p>
            </div>
            <div className="admin-stat">
              <p className="admin-stat-label">Pending event requests</p>
              <p className="admin-stat-value">{overview.pending_event_requests}</p>
            </div>
            <div className="admin-stat">
              <p className="admin-stat-label">Customers</p>
              <p className="admin-stat-value">{overview.total_customers}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
