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
import { photoshootSpec } from './_lib/schemas.js';

export default wrapHandler(
  async (req, res) => {
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const body = await readJsonBody(req);
    const { cleaned, errors } = validateFields(body, photoshootSpec);
    if (errors.length) return badRequest(res, errors.join('; '));

    const sql = getSql();
    const reference = `PS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    try {
      const rows = await sql`
        INSERT INTO photoshoot_bookings
          (reference, session_type, shoot_date, shoot_time, location, headcount,
           lead_name, lead_phone, lead_email, rate, notes, status)
        VALUES
          (${reference}, ${cleaned.sessionType}, ${cleaned.shootDate},
           ${cleaned.shootTime}, ${cleaned.location}, ${cleaned.headcount},
           ${cleaned.leadName}, ${cleaned.leadPhone}, ${cleaned.leadEmail || null},
           ${cleaned.rate}, ${cleaned.notes || null}, 'requested')
        RETURNING id, reference, shoot_date, shoot_time, status
      `;
      return created(res, { booking: rows[0] });
    } catch (err) {
      console.error('photoshoot insert failed', err);
      return serverError(res, 'Could not save photoshoot request');
    }
  },
  { methods: ['POST', 'OPTIONS'], rateLimit: { max: 10, windowMs: 60000, keyPrefix: 'photoshoot' } }
);
