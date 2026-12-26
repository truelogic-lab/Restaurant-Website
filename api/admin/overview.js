import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import { badRequest, ok, requireAuth, serverError, wrapHandler } from '../_lib/security.js';

export default wrapHandler(
  async (req, res) => {
    const user = requireAuth(req, res, getAuthSecret(), ['admin', 'manager', 'staff']);
    if (!user) return;
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const sql = getSql();
    try {
      const [stats] = await sql`
        SELECT
          (SELECT COUNT(*) FROM orders) AS total_orders,
          (SELECT COUNT(*) FROM orders WHERE payment_status = 'paid') AS paid_orders,
          (SELECT COALESCE(SUM(total), 0) FROM orders WHERE payment_status = 'paid') AS revenue,
          (SELECT COUNT(*) FROM orders WHERE status IN ('received','payment_pending','payment_verified','accepted','preparing','ready')) AS active_orders,
          (SELECT COUNT(*) FROM menu_items WHERE is_available = TRUE) AS active_menu_items,
          (SELECT COUNT(*) FROM plant_products WHERE is_available = TRUE) AS active_plants,
          (SELECT COUNT(*) FROM reservations WHERE status = 'pending') AS pending_reservations,
          (SELECT COUNT(*) FROM event_requests WHERE status = 'requested') AS pending_event_requests,
          (SELECT COUNT(*) FROM users WHERE role = 'customer') AS total_customers
      `;
      return ok(res, { overview: stats });
    } catch (err) {
      console.error('overview fetch failed', err);
      return serverError(res, 'Could not load overview');
    }
  },
  { methods: ['GET', 'OPTIONS'], rateLimit: { max: 60, windowMs: 60000, keyPrefix: 'admin-overview' } }
);
