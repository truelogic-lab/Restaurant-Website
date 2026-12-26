import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import {
  badRequest,
  ok,
  readJsonBody,
  serverError,
  validateFields,
  wrapHandler,
  signToken,
  verifyPassword,
  unauthorized
} from '../_lib/security.js';

const loginSpec = {
  email: { type: 'email', max: 200, required: true },
  password: { type: 'string', min: 1, max: 120, required: true }
};

export default wrapHandler(
  async (req, res) => {
    if (!isDbConfigured()) {
      return badRequest(res, 'Database is not configured');
    }

    const body = await readJsonBody(req);
    const { cleaned, errors } = validateFields(body, loginSpec);

    if (errors.length) {
      return badRequest(res, errors.join('; '));
    }

    try {
      const secret = getAuthSecret();
      const sql = getSql();

      const rows = await sql`
        SELECT id, full_name AS name, email, phone, role, password_hash, is_active
        FROM users
        WHERE lower(email) = ${cleaned.email}
        LIMIT 1
      `;

      if (!rows.length) {
        return unauthorized(res, 'Invalid email or password');
      }

      const user = rows[0];

      if (!user.is_active) {
        return unauthorized(res, 'Account disabled');
      }

      if (!verifyPassword(cleaned.password, user.password_hash)) {
        return unauthorized(res, 'Invalid email or password');
      }

      await sql`
        UPDATE users
        SET last_login_at = now()
        WHERE id = ${user.id}
      `;

      const token = signToken(
        { id: user.id, email: user.email, role: user.role },
        secret
      );

      return ok(res, {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role
        }
      });
    } catch (err) {
      console.error('login failed', err);
      return serverError(res, 'Login service is temporarily unavailable');
    }
  },
  {
    methods: ['POST', 'OPTIONS'],
    rateLimit: { max: 10, windowMs: 60000, keyPrefix: 'login' }
  }
);
