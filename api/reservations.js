import crypto from 'node:crypto';
import { getSql, isDbConfigured } from './_lib/db.js';
import {
  badRequest,
  created,
  ok,
  readJsonBody,
  serverError,
  validateFields,
  wrapHandler
} from './_lib/security.js';
import { reservationSpec } from './_lib/schemas.js';

export default wrapHandler(
  async (req, res) => {
    if (!isDbConfigured()) {
      return badRequest(res, 'Database is not configured');
    }

    const body = await readJsonBody(req);
    const { cleaned, errors } = validateFields(body, reservationSpec);
    if (errors.length) return badRequest(res, errors.join('; '));

    const sql = getSql();
    const reference = `TB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    try {
      const rows = await sql`
        INSERT INTO reservations
          (reference, guest_name, guest_phone, guest_email, reservation_date,
           reservation_time, party_size, zone, notes, status)
        VALUES
          (${reference}, ${cleaned.guestName}, ${cleaned.guestPhone},
           ${cleaned.guestEmail || null}, ${cleaned.reservationDate},
           ${cleaned.reservationTime}, ${cleaned.partySize}, ${cleaned.zone},
           ${cleaned.notes || null}, 'pending')
        RETURNING id, reference, reservation_date, reservation_time, party_size, zone, status
      `;
      return created(res, { reservation: rows[0] });
    } catch (err) {
      console.error('reservation insert failed', err);
      return serverError(res, 'Could not create reservation');
    }
  },
  { methods: ['POST', 'OPTIONS'], rateLimit: { max: 10, windowMs: 60000, keyPrefix: 'reserve' } }
);
