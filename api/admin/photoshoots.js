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
    values: ['requested', 'confirmed', 'completed', 'cancelled']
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
        const rows = await sql`
          SELECT id, reference, session_type, shoot_date, shoot_time, location,
                 headcount, lead_name, lead_phone, lead_email, rate, notes,
                 status, created_at
          FROM photoshoot_bookings
          ORDER BY shoot_date DESC, shoot_time DESC
          LIMIT 200
        `;
        return ok(res, { bookings: rows });
      } catch (err) {
        console.error('admin photoshoots list failed', err);
        return serverError(res, 'Could not load photoshoots');
      }
    }

    if (req.method === 'PATCH') {
      const url = new URL(req.url, 'http://localhost');
      const id = url.searchParams.get('id');
      if (!id) return badRequest(res, 'Booking id is required');
      const body = await readJsonBody(req);
      const { cleaned, errors } = validateFields(body, statusSpec);
      if (errors.length) return badRequest(res, errors.join('; '));
      try {
        const rows = await sql`
          UPDATE photoshoot_bookings SET status = ${cleaned.status}, updated_at = now()
          WHERE id = ${id}
          RETURNING id, reference, status
        `;
        if (rows.length === 0) return badRequest(res, 'Booking not found');
        return ok(res, { booking: rows[0] });
      } catch (err) {
        console.error('admin photoshoot update failed', err);
        return serverError(res, 'Could not update photoshoot');
      }
    }

    return badRequest(res, 'Unsupported method');
  },
  { methods: ['GET', 'PATCH', 'OPTIONS'], rateLimit: { max: 90, windowMs: 60000, keyPrefix: 'admin-photoshoots' } }
);
