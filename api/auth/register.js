import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import {
  badRequest,
  created,
  readJsonBody,
  serverError,
  validateFields,
  wrapHandler,
  signToken,
  hashPassword
} from '../_lib/security.js';

const registerSpec = {
  fullName: { type: 'string', min: 2, max: 120, required: true },
  email: { type: 'email', max: 200, required: true },
  phone: { type: 'phone' },
  password: { type: 'string', min: 6, max: 120, required: true }
};

export default wrapHandler(
  async (req, res) => {
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const body = await readJsonBody(req);
    const { cleaned, errors } = validateFields(body, registerSpec);
    if (errors.length) return badRequest(res, errors.join('; '));

    const sql = getSql();
    try {
      const existing = await sql`SELECT id FROM users WHERE email = ${cleaned.email}`;
      if (existing.length > 0) {
        res.statusCode = 409;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ error: 'Email already registered' }));
      }
      const hash = hashPassword(cleaned.password);
      const rows = await sql`
        INSERT INTO users (full_name, email, phone, password_hash, role)
        VALUES (${cleaned.fullName}, ${cleaned.email}, ${cleaned.phone || null}, ${hash}, 'customer')
        RETURNING id, full_name AS name, email, phone, role
      `;
      const user = rows[0];
      const token = signToken({ id: user.id, email: user.email, role: user.role }, getAuthSecret());
      return created(res, { token, user });
    } catch (err) {
      console.error('register failed', err);
      return serverError(res, 'Could not register');
    }
  },
  { methods: ['POST', 'OPTIONS'], rateLimit: { max: 6, windowMs: 60000, keyPrefix: 'register' } }
);
