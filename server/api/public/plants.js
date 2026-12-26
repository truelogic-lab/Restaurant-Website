import { getSql, isDbConfigured } from '../_lib/db.js';
import { ok, serverError, wrapHandler } from '../_lib/security.js';

export default wrapHandler(
  async (_req, res) => {
    if (!isDbConfigured()) {
      return ok(res, { products: [], source: 'unconfigured' });
    }
    try {
      const sql = getSql();
      const products = await sql`
        SELECT id, category, name, description, price, size_label AS size,
               care_note AS care, image_url AS image,
               stock_quantity AS stock, is_available AS available
        FROM plant_products
        WHERE is_available = TRUE
        ORDER BY name
      `;
      return ok(res, { products, source: 'db' });
    } catch (err) {
      console.error('plants fetch failed', err);
      return serverError(res, 'Could not load plants');
    }
  },
  { methods: ['GET', 'OPTIONS'], rateLimit: { max: 120, windowMs: 60000, keyPrefix: 'plants' } }
);
