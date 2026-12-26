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

const updateSpec = {
  status: {
    type: 'enum',
    required: true,
    values: ['requested', 'reviewing', 'quoted', 'confirmed', 'completed', 'cancelled']
  },
  quotedAmount: { type: 'int', min: 0, max: 5000000 }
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
          SELECT id, reference, event_type, is_custom, custom_title, custom_details,
                 event_date, session_slot, guest_count, organizer_name,
                 organizer_phone, organizer_email, notes, status, quoted_amount,
                 created_at
          FROM event_requests
          ORDER BY event_date DESC, created_at DESC
          LIMIT 200
        `;
        return ok(res, { requests: rows });
      } catch (err) {
        console.error('admin events list failed', err);
        return serverError(res, 'Could not load events');
      }
    }

    if (req.method === 'PATCH') {
      const url = new URL(req.url, 'http://localhost');
      const id = url.searchParams.get('id');
      if (!id) return badRequest(res, 'Event id is required');
      const body = await readJsonBody(req);
      const { cleaned, errors } = validateFields(body, updateSpec);
      if (errors.length) return badRequest(res, errors.join('; '));
      try {
        const rows = await sql`
          UPDATE event_requests
          SET status = ${cleaned.status},
              quoted_amount = COALESCE(${cleaned.quotedAmount ?? null}, quoted_amount),
              updated_at = now()
          WHERE id = ${id}
          RETURNING id, reference, status, quoted_amount
        `;
        if (rows.length === 0) return badRequest(res, 'Event not found');
        return ok(res, { request: rows[0] });
      } catch (err) {
        console.error('admin event update failed', err);
        return serverError(res, 'Could not update event');
      }
    }

    return badRequest(res, 'Unsupported method');
  },
  { methods: ['GET', 'PATCH', 'OPTIONS'], rateLimit: { max: 90, windowMs: 60000, keyPrefix: 'admin-events' } }
);
