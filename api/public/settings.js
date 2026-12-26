import { getSql, isDbConfigured } from '../_lib/db.js';
import { ok, serverError, wrapHandler } from '../_lib/security.js';

export default wrapHandler(async (_req, res) => {
  if (!isDbConfigured()) {
    return ok(res, { settings: {} });
  }

  try {
    const rows = await getSql()`
      SELECT key, value
      FROM website_settings
      WHERE key IN (
        'restaurant_name',
        'restaurant_phone',
        'restaurant_email',
        'restaurant_address',
        'opening_hours',
        'delivery_fee',
        'delivery_enabled',
        'collection_enabled',
        'newsletter_enabled'
      )
    `;

    return ok(res, {
      settings: Object.fromEntries(rows.map(row => [row.key, row.value]))
    });
  } catch (err) {
    console.error('public settings fetch failed', err);
    return serverError(res, 'Could not load website settings');
  }
}, {
  methods: ['GET', 'OPTIONS'],
  rateLimit: { max: 120, windowMs: 60000, keyPrefix: 'public-settings' }
});
