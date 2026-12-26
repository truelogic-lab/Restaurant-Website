import { getSql, isDbConfigured } from '../_lib/db.js';
import { ok, serverError, wrapHandler } from '../_lib/security.js';

export default wrapHandler(
  async (_req, res) => {
    if (!isDbConfigured()) {
      return ok(res, { items: [], categories: [], source: 'unconfigured' });
    }
    try {
      const sql = getSql();
      const items = await sql`
        SELECT m.id, m.name, m.description, m.price, m.image_url AS image,
               m.is_available AS available, m.is_featured AS featured,
               m.tags, c.name AS category
        FROM menu_items m
        JOIN categories c ON c.id = m.category_id
        WHERE m.is_available = TRUE
        ORDER BY m.sort_order, m.name
      `;
      const categories = await sql`
        SELECT id, name FROM categories ORDER BY sort_order, name
      `;
      return ok(res, { items, categories, source: 'db' });
    } catch (err) {
      console.error('menu fetch failed', err);
      return serverError(res, 'Could not load menu');
    }
  },
  { methods: ['GET', 'OPTIONS'], rateLimit: { max: 120, windowMs: 60000, keyPrefix: 'menu' } }
);
