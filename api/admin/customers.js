import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import { badRequest, ok, requireAuth, serverError, wrapHandler } from '../_lib/security.js';

export default wrapHandler(
  async (req, res) => {
    const user = requireAuth(req, res, getAuthSecret(), ['admin', 'manager', 'staff']);
    if (!user) return;
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    try {
      const sql = getSql();
      const customers = await sql`
        SELECT id, full_name, email, phone, role, is_active, last_login_at, created_at
        FROM users
        WHERE role = 'customer'
        ORDER BY created_at DESC
      `;
      return ok(res, { customers });
    } catch (err) {
      console.error('customers list failed', err);
      return serverError(res, 'Could not load customers');
    }
  },
  { methods: ['GET', 'OPTIONS'], rateLimit: { max: 60, windowMs: 60000, keyPrefix: 'admin-customers' } }
);
