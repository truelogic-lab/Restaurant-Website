import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import { badRequest, ok, requireAuth, serverError, wrapHandler } from '../_lib/security.js';

export default wrapHandler(
  async (req, res) => {
    const user = requireAuth(req, res, getAuthSecret(), ['admin']);
    if (!user) return;
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    try {
      const sql = getSql();
      const staff = await sql`
        SELECT id, full_name, email, role, is_active, last_login_at, created_at
        FROM users
        WHERE role IN ('staff', 'manager', 'admin')
        ORDER BY role, created_at
      `;
      return ok(res, { staff });
    } catch (err) {
      console.error('staff list failed', err);
      return serverError(res, 'Could not load staff');
    }
  },
  { methods: ['GET', 'OPTIONS'], rateLimit: { max: 60, windowMs: 60000, keyPrefix: 'admin-staff' } }
);
