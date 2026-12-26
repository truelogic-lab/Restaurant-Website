import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet, apiPatch } from '../../lib/api';
import './AdminPages.css';

const statuses = [
  'received',
  'payment_pending',
  'payment_verified',
  'accepted',
  'preparing',
  'ready',
  'completed',
  'cancelled',
  'refunded'
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    apiGet('/api/admin/orders', { auth: true })
      .then((data) => setOrders(data.orders || []))
      .catch((err) => setError(err.message || 'Could not load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const updateStatus = async (id, status) => {
    setBusyId(id);
    try {
      await apiPatch(`/api/admin/orders?id=${id}`, { status }, { auth: true });
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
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
            <h1>Orders</h1>
          </div>
          <div className="admin-page-actions">
            <button type="button" className="admin-secondary" onClick={load}>
              Refresh
            </button>
          </div>
        </div>

                {error && <p className="admin-error" role="alert">{error}</p>}
        {loading && <p className="admin-muted">Loading orders…</p>}
        {!loading && orders.length === 0 && (
          <p className="admin-muted">No orders yet. Orders placed on the site will appear here.</p>
        )}

        <div className="admin-table-wrap">
          {orders.length > 0 && (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Fulfilment</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Placed</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.reference}</strong></td>
                    <td>
                      {order.guest_name}
                      <span className="admin-cell-sub">{order.guest_phone}</span>
                    </td>
                    <td>{order.fulfilment}</td>
                    <td>KES {Number(order.total).toLocaleString('en-KE')}</td>
                    <td>{order.payment_status}</td>
                    <td>
                      <select
                        value={order.status}
                        disabled={busyId === order.id}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        className="admin-status-select"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td>{new Date(order.created_at).toLocaleString('en-KE')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
