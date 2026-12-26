import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import { badRequest, ok, requireAuth, serverError, wrapHandler } from '../_lib/security.js';

export default wrapHandler(
  async (req, res) => {
    const user = requireAuth(req, res, getAuthSecret(), ['admin', 'manager']);
    if (!user) return;
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    try {
      const sql = getSql();
      const payments = await sql`
        SELECT p.id, p.order_id, o.reference AS order_reference, p.phone, p.amount,
               p.status, p.mpesa_receipt, p.result_desc, p.created_at
        FROM payments p
        JOIN orders o ON o.id = p.order_id
        ORDER BY p.created_at DESC
        LIMIT 200
      `;
      return ok(res, { payments });
    } catch (err) {
      console.error('payments list failed', err);
      return serverError(res, 'Could not load payments');
    }
  },
  { methods: ['GET', 'OPTIONS'], rateLimit: { max: 60, windowMs: 60000, keyPrefix: 'admin-payments' } }
);
