import crypto from 'node:crypto';
import { getSql, isDbConfigured } from './_lib/db.js';
import {
  badRequest,
  created,
  readJsonBody,
  serverError,
  validateFields,
  wrapHandler
} from './_lib/security.js';
import { eventSpec } from './_lib/schemas.js';

export default wrapHandler(
  async (req, res) => {
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const body = await readJsonBody(req);
    const { cleaned, errors } = validateFields(body, eventSpec);
    if (errors.length) return badRequest(res, errors.join('; '));

    const sql = getSql();
    const reference = `EV-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    try {
      const rows = await sql`
        INSERT INTO event_requests
          (reference, event_type, is_custom, custom_title, custom_details,
           event_date, session_slot, guest_count, organizer_name, organizer_phone,
           organizer_email, notes, status)
        VALUES
          (${reference}, ${cleaned.eventType}, ${cleaned.isCustom ? true : false},
           ${cleaned.customTitle || null}, ${cleaned.customDetails || null},
           ${cleaned.eventDate}, ${cleaned.sessionSlot}, ${cleaned.guestCount},
           ${cleaned.organizerName}, ${cleaned.organizerPhone},
           ${cleaned.organizerEmail || null}, ${cleaned.notes || null}, 'requested')
        RETURNING id, reference, event_date, guest_count, status
      `;
      return created(res, { request: rows[0] });
    } catch (err) {
      console.error('event insert failed', err);
      return serverError(res, 'Could not save event request');
    }
  },
  { methods: ['POST', 'OPTIONS'], rateLimit: { max: 10, windowMs: 60000, keyPrefix: 'events' } }
);
