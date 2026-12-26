import { getSql, isDbConfigured } from '../_lib/db.js';
import { ok, serverError, wrapHandler } from '../_lib/security.js';

export default wrapHandler(
  async (_req, res) => {
    if (!isDbConfigured()) {
      return ok(res, { settings: {}, source: 'unconfigured' });
    }
    try {
      const sql = getSql();
      const rows = await sql`SELECT key, value FROM website_settings`;
      const settings = {};
      for (const row of rows) settings[row.key] = row.value;
      return ok(res, { settings, source: 'db' });
    } catch (err) {
      console.error('settings fetch failed', err);
      return serverError(res, 'Could not load settings');
    }
  },
  { methods: ['GET', 'OPTIONS'], rateLimit: { max: 120, windowMs: 60000, keyPrefix: 'settings' } }
);
