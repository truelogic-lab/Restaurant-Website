import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import {
  badRequest,
  created,
  ok,
  readJsonBody,
  requireAuth,
  serverError,
  validateFields,
  wrapHandler
} from '../_lib/security.js';
import { menuItemSpec } from '../_lib/schemas.js';

export default wrapHandler(
  async (req, res) => {
    const user = requireAuth(req, res, getAuthSecret(), ['admin', 'manager']);
    if (!user) return;
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const sql = getSql();

    if (req.method === 'GET') {
      try {
        const items = await sql`
          SELECT m.id, m.name, m.description, m.price, m.image_url AS image,
                 m.is_available AS available, m.is_featured AS featured,
                 m.tags, m.category_id, c.name AS category
          FROM menu_items m
          JOIN categories c ON c.id = m.category_id
          ORDER BY c.sort_order, m.sort_order, m.name
        `;
        return ok(res, { items });
      } catch (err) {
        console.error('admin menu list failed', err);
        return serverError(res, 'Could not load menu');
      }
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const { cleaned, errors } = validateFields(body, menuItemSpec);
      if (errors.length) return badRequest(res, errors.join('; '));
      try {
        const catRows = await sql`SELECT id FROM categories WHERE name = ${cleaned.category}`;
        if (catRows.length === 0) return badRequest(res, 'Unknown category');
        const rows = await sql`
          INSERT INTO menu_items
            (category_id, slug, name, description, price, image_url, is_available, created_by)
          VALUES
            (${catRows[0].id}, ${cleaned.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')},
             ${cleaned.name}, ${cleaned.description || ''}, ${cleaned.price},
             ${cleaned.image || ''}, ${cleaned.available !== false}, ${user.id})
          RETURNING id, name, price, is_available
        `;
        return created(res, { item: rows[0] });
      } catch (err) {
        console.error('admin menu insert failed', err);
        return serverError(res, 'Could not create menu item');
      }
    }

    if (req.method === 'PATCH') {
      const url = new URL(req.url, 'http://localhost');
      const id = url.searchParams.get('id');
      if (!id) return badRequest(res, 'Item id is required');
      const body = await readJsonBody(req);
      const { cleaned, errors } = validateFields(body, menuItemSpec);
      if (errors.length) return badRequest(res, errors.join('; '));
      try {
        const catRows = await sql`SELECT id FROM categories WHERE name = ${cleaned.category}`;
        if (catRows.length === 0) return badRequest(res, 'Unknown category');
        const rows = await sql`
          UPDATE menu_items
          SET category_id = ${catRows[0].id}, name = ${cleaned.name},
              description = ${cleaned.description || ''}, price = ${cleaned.price},
              image_url = ${cleaned.image || ''}, is_available = ${cleaned.available !== false},
              updated_at = now()
          WHERE id = ${id}
          RETURNING id, name, price, is_available
        `;
        if (rows.length === 0) return badRequest(res, 'Item not found');
        return ok(res, { item: rows[0] });
      } catch (err) {
        console.error('admin menu update failed', err);
        return serverError(res, 'Could not update menu item');
      }
    }

    if (req.method === 'DELETE') {
      const url = new URL(req.url, 'http://localhost');
      const id = url.searchParams.get('id');
      if (!id) return badRequest(res, 'Item id is required');
      try {
        await sql`DELETE FROM menu_items WHERE id = ${id}`;
        return ok(res, { deleted: true });
      } catch (err) {
        console.error('admin menu delete failed', err);
        return serverError(res, 'Could not delete menu item');
      }
    }

    return badRequest(res, 'Unsupported method');
  },
  { methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'], rateLimit: { max: 60, windowMs: 60000, keyPrefix: 'admin-menu' } }
);
