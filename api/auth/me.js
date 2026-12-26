import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import { badRequest, ok, requireAuth, serverError, wrapHandler } from '../_lib/security.js';

export default wrapHandler(
  async (req, res) => {
    const payload = requireAuth(req, res, getAuthSecret());
    if (!payload) return;
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const sql = getSql();
    try {
      const rows = await sql`
        SELECT id, full_name AS name, email, phone, role, created_at
        FROM users WHERE id = ${payload.id}
      `;
      if (rows.length === 0) return badRequest(res, 'User not found');
      return ok(res, { user: rows[0] });
    } catch (err) {
      console.error('me fetch failed', err);
      return serverError(res, 'Could not load user');
    }
  },
  { methods: ['GET', 'OPTIONS'], rateLimit: { max: 120, windowMs: 60000, keyPrefix: 'me' } }
);
