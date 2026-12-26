import { getSql, isDbConfigured } from './_lib/db.js';
import {
  badRequest,
  created,
  readJsonBody,
  serverError,
  validateFields,
  wrapHandler
} from './_lib/security.js';
import { newsletterSpec } from './_lib/schemas.js';

export default wrapHandler(
  async (req, res) => {
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const body = await readJsonBody(req);
    const { cleaned, errors } = validateFields(body, newsletterSpec);
    if (errors.length) return badRequest(res, errors.join('; '));

    const sql = getSql();
    try {
      await sql`
        INSERT INTO newsletter_subscribers (email)
        VALUES (${cleaned.email})
        ON CONFLICT (email) DO NOTHING
      `;
      return created(res, { subscribed: true });
    } catch (err) {
      console.error('newsletter insert failed', err);
      return serverError(res, 'Could not subscribe');
    }
  },
  { methods: ['POST', 'OPTIONS'], rateLimit: { max: 10, windowMs: 60000, keyPrefix: 'newsletter' } }
);
