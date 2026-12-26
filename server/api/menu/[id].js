import { getSql, isDbConfigured } from '../_lib/db.js';
import { badRequest, ok, serverError, wrapHandler } from '../_lib/security.js';

export default wrapHandler(
  async (req, res) => {
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const url = new URL(req.url, 'http://localhost');
    const id = url.pathname.split('/').pop();
    const sql = getSql();
    try {
      const rows = await sql`
        SELECT m.id, m.name, m.description, m.price, m.image_url AS image,
               m.is_available AS available, m.is_featured AS featured,
               m.tags, m.category_id, c.name AS category
        FROM menu_items m
        JOIN categories c ON c.id = m.category_id
        WHERE m.id = ${id}
      `;
      if (rows.length === 0) return badRequest(res, 'Menu item not found');
      return ok(res, { item: rows[0] });
    } catch (err) {
      console.error('menu item fetch failed', err);
      return serverError(res, 'Could not load menu item');
    }
  },
  { methods: ['GET', 'OPTIONS'], rateLimit: { max: 120, windowMs: 60000, keyPrefix: 'menu-item' } }
);
