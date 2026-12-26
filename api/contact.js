import { getSql, isDbConfigured } from './_lib/db.js';
import {
  badRequest,
  created,
  readJsonBody,
  serverError,
  validateFields,
  wrapHandler
} from './_lib/security.js';
import { contactSpec } from './_lib/schemas.js';

export default wrapHandler(
  async (req, res) => {
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const body = await readJsonBody(req);
    const { cleaned, errors } = validateFields(body, contactSpec);
    if (errors.length) return badRequest(res, errors.join('; '));

    const sql = getSql();
    try {
      const rows = await sql`
        INSERT INTO contact_messages (name, email, subject, message)
        VALUES (${cleaned.name}, ${cleaned.email}, ${cleaned.subject}, ${cleaned.message})
        RETURNING id, created_at
      `;
      return created(res, { message: rows[0] });
    } catch (err) {
      console.error('contact insert failed', err);
      return serverError(res, 'Could not send message');
    }
  },
  { methods: ['POST', 'OPTIONS'], rateLimit: { max: 8, windowMs: 60000, keyPrefix: 'contact' } }
);
