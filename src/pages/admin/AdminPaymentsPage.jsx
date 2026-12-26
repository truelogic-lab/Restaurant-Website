import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../../lib/api';
import './AdminPages.css';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiGet('/api/admin/payments', { auth: true })
      .then((data) => setPayments(data.payments || []))
      .catch((err) => setError(err.message || 'Could not load payments'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="admin-page">
      <div className="admin-page-inner">
        <div className="admin-page-head">
          <div>
            <p className="admin-eyebrow">Finance</p>
            <h1>Payments</h1>
          </div>
          <Link to="/admin" className="admin-link">Dashboard</Link>
        </div>
        {error && <p className="admin-error">{error}</p>}
        {loading && <p className="admin-muted">Loading payments…</p>}
        {!loading && payments.length === 0 && (
          <div className="admin-empty">
            <p>
              Transactions recorded through <code>/api/orders/:id/pay</code> and the M-Pesa callback appear here.
              Add a list endpoint (<code>GET /api/admin/payments</code>) once M-Pesa is configured.
            </p>
          </div>
        )}
        {!loading && payments.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Order</th>
                  <th>Phone</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Receipt</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>{new Date(p.created_at).toLocaleString('en-KE')}</td>
                    <td>{p.order_reference}</td>
                    <td>{p.phone}</td>
                    <td>KES {Number(p.amount).toLocaleString('en-KE')}</td>
                    <td>{p.status}</td>
                    <td>{p.mpesa_receipt || '—'}</td>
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
