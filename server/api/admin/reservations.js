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
    values: ['pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show']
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
          SELECT id, reference, guest_name, guest_phone, guest_email,
                 reservation_date, reservation_time, party_size, zone,
                 notes, status, created_at
          FROM reservations
          ORDER BY reservation_date DESC, reservation_time DESC
          LIMIT 200
        `;
        return ok(res, { reservations: rows });
      } catch (err) {
        console.error('admin reservations list failed', err);
        return serverError(res, 'Could not load reservations');
      }
    }

    if (req.method === 'PATCH') {
      const url = new URL(req.url, 'http://localhost');
      const id = url.searchParams.get('id');
      if (!id) return badRequest(res, 'Reservation id is required');
      const body = await readJsonBody(req);
      const { cleaned, errors } = validateFields(body, statusSpec);
      if (errors.length) return badRequest(res, errors.join('; '));
      try {
        const rows = await sql`
          UPDATE reservations SET status = ${cleaned.status}, updated_at = now()
          WHERE id = ${id}
          RETURNING id, reference, status
        `;
        if (rows.length === 0) return badRequest(res, 'Reservation not found');
        return ok(res, { reservation: rows[0] });
      } catch (err) {
        console.error('admin reservation update failed', err);
        return serverError(res, 'Could not update reservation');
      }
    }

    return badRequest(res, 'Unsupported method');
  },
  { methods: ['GET', 'PATCH', 'OPTIONS'], rateLimit: { max: 90, windowMs: 60000, keyPrefix: 'admin-reservations' } }
);
