import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import {
  badRequest,
  ok,
  readJsonBody,
  requireAuth,
  serverError,
  wrapHandler
} from '../_lib/security.js';

export default wrapHandler(
  async (req, res) => {
    const allowedRoles = req.method === 'GET'
      ? ['admin', 'manager']
      : ['admin'];

    const user = requireAuth(req, res, getAuthSecret(), allowedRoles);
    if (!user) return;

    if (!isDbConfigured()) {
      return badRequest(res, 'Database is not configured');
    }

    const sql = getSql();

    if (req.method === 'GET') {
      try {
        const rows = await sql`
          SELECT key, value
          FROM website_settings
          ORDER BY key
        `;

        const settings = {};
        for (const row of rows) {
          settings[row.key] = row.value;
        }

        return ok(res, { settings });
      } catch (err) {
        console.error('admin settings fetch failed', err);
        return serverError(res, 'Could not load settings');
      }
    }

    if (req.method === 'PUT') {
      const body = await readJsonBody(req);

      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return badRequest(res, 'Invalid settings payload');
      }

      try {
        for (const [key, value] of Object.entries(body)) {
          if (typeof key !== 'string' || key.length > 80) continue;

          const strValue = typeof value === 'object' && value !== null
            ? JSON.stringify(value)
            : String(value);

          await sql`
            INSERT INTO website_settings
              (key, value, updated_by, updated_at)
            VALUES
              (${key}, ${strValue}, ${user.id}, now())
            ON CONFLICT (key) DO UPDATE
              SET value = EXCLUDED.value,
                  updated_by = EXCLUDED.updated_by,
                  updated_at = now()
          `;
        }

        await sql`
          INSERT INTO admin_audit_log
            (actor_id, action, entity, metadata)
          VALUES
            (
              ${user.id},
              'settings.update',
              'website_settings',
              ${JSON.stringify(Object.keys(body))}
            )
        `;

        return ok(res, { updated: Object.keys(body).length });
      } catch (err) {
        console.error('admin settings update failed', err);
        return serverError(res, 'Could not save settings');
      }
    }

    return badRequest(res, 'Unsupported method');
  },
  {
    methods: ['GET', 'PUT', 'OPTIONS'],
    rateLimit: {
      max: 30,
      windowMs: 60000,
      keyPrefix: 'admin-settings'
    }
  }
);
