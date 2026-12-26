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
import { plantProductSpec } from '../_lib/schemas.js';

export default wrapHandler(
  async (req, res) => {
    const user = requireAuth(req, res, getAuthSecret(), ['admin', 'manager']);
    if (!user) return;
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const sql = getSql();

    if (req.method === 'GET') {
      try {
        const products = await sql`
          SELECT id, category, name, description, price, size_label AS size,
                 care_note AS care, image_url AS image, stock_quantity AS stock,
                 is_available AS available
          FROM plant_products
          ORDER BY category, name
        `;
        return ok(res, { products });
      } catch (err) {
        console.error('admin plants list failed', err);
        return serverError(res, 'Could not load plants');
      }
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const { cleaned, errors } = validateFields(body, plantProductSpec);
      if (errors.length) return badRequest(res, errors.join('; '));
      try {
        const rows = await sql`
          INSERT INTO plant_products
            (category, slug, name, description, price, size_label, care_note,
             image_url, stock_quantity, is_available, created_by)
          VALUES
            (${cleaned.category},
             ${cleaned.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')},
             ${cleaned.name}, ${cleaned.description || ''}, ${cleaned.price},
             ${cleaned.size || null}, ${cleaned.care || null},
             ${cleaned.image || ''}, ${cleaned.stock ?? 0},
             ${cleaned.available !== false}, ${user.id})
          RETURNING id, name, price, stock_quantity
        `;
        return created(res, { product: rows[0] });
      } catch (err) {
        console.error('admin plants insert failed', err);
        return serverError(res, 'Could not create plant');
      }
    }

    if (req.method === 'PATCH') {
      const url = new URL(req.url, 'http://localhost');
      const id = url.searchParams.get('id');
      if (!id) return badRequest(res, 'Plant id is required');
      const body = await readJsonBody(req);
      const { cleaned, errors } = validateFields(body, plantProductSpec);
      if (errors.length) return badRequest(res, errors.join('; '));
      try {
        const rows = await sql`
          UPDATE plant_products
          SET category = ${cleaned.category}, name = ${cleaned.name},
              description = ${cleaned.description || ''}, price = ${cleaned.price},
              size_label = ${cleaned.size || null}, care_note = ${cleaned.care || null},
              image_url = ${cleaned.image || ''}, stock_quantity = ${cleaned.stock ?? 0},
              is_available = ${cleaned.available !== false}, updated_at = now()
          WHERE id = ${id}
          RETURNING id, name, price, stock_quantity
        `;
        if (rows.length === 0) return badRequest(res, 'Plant not found');
        return ok(res, { product: rows[0] });
      } catch (err) {
        console.error('admin plant update failed', err);
        return serverError(res, 'Could not update plant');
      }
    }

    if (req.method === 'DELETE') {
      const url = new URL(req.url, 'http://localhost');
      const id = url.searchParams.get('id');
      if (!id) return badRequest(res, 'Plant id is required');
      try {
        await sql`DELETE FROM plant_products WHERE id = ${id}`;
        return ok(res, { deleted: true });
      } catch (err) {
        console.error('admin plant delete failed', err);
        return serverError(res, 'Could not delete plant');
      }
    }

    return badRequest(res, 'Unsupported method');
  },
  { methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'], rateLimit: { max: 60, windowMs: 60000, keyPrefix: 'admin-plants' } }
);
