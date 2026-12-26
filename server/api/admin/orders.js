import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import {
  badRequest,
  ok,
  readJsonBody,
  requireAuth,
  serverError,
  validateFields,
  wrapHandler
} from '../_lib/security.js';

const statusSpec = {
  status: {
    type: 'enum',
    required: true,
    values: ['received', 'payment_pending', 'payment_verified', 'accepted', 'preparing', 'ready', 'completed', 'cancelled', 'refunded']
  }
};

export default wrapHandler(
  async (req, res) => {
    const user = requireAuth(req, res, getAuthSecret(), ['admin', 'manager', 'staff']);
    if (!user) return;
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const sql = getSql();

    if (req.method === 'GET') {
      try {
        const orders = await sql`
          SELECT o.id, o.reference, o.guest_name, o.guest_phone, o.fulfilment,
                 o.total, o.status, o.payment_status, o.created_at,
                 COALESCE(json_agg(json_build_object(
                   'name', oi.name, 'quantity', oi.quantity,
                   'unit_price', oi.unit_price, 'instructions', oi.instructions
                 )) FILTER (WHERE oi.id IS NOT NULL), '[]'::json) AS items
          FROM orders o
          LEFT JOIN order_items oi ON oi.order_id = o.id
          GROUP BY o.id
          ORDER BY o.created_at DESC
          LIMIT 200
        `;
        return ok(res, { orders });
      } catch (err) {
        console.error('admin orders list failed', err);
        return serverError(res, 'Could not load orders');
      }
    }

    if (req.method === 'PATCH') {
      const url = new URL(req.url, 'http://localhost');
      const id = url.searchParams.get('id');
      if (!id) return badRequest(res, 'Order id is required');
      const body = await readJsonBody(req);
      const { cleaned, errors } = validateFields(body, statusSpec);
      if (errors.length) return badRequest(res, errors.join('; '));
      try {
        const rows = await sql`
          UPDATE orders SET status = ${cleaned.status}, updated_at = now()
          WHERE id = ${id}
          RETURNING id, reference, status
        `;
        if (rows.length === 0) return badRequest(res, 'Order not found');
        return ok(res, { order: rows[0] });
      } catch (err) {
        console.error('admin order update failed', err);
        return serverError(res, 'Could not update order');
      }
    }

    return badRequest(res, 'Unsupported method');
  },
  { methods: ['GET', 'PATCH', 'OPTIONS'], rateLimit: { max: 120, windowMs: 60000, keyPrefix: 'admin-orders' } }
);
