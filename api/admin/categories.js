import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import {
  badRequest,
  created,
  ok,
  readJsonBody,
  requireAuth,
  serverError,
  wrapHandler
} from '../_lib/security.js';

export default wrapHandler(
  async (req, res) => {
    const user = requireAuth(req, res, getAuthSecret(), ['admin', 'manager']);
    if (!user) return;

    if (!isDbConfigured()) {
      return badRequest(res, 'Database is not configured');
    }

    const sql = getSql();

    if (req.method === 'GET') {
      try {
        const categories = await sql`
          SELECT id, name, slug, sort_order
          FROM categories
          WHERE is_active = TRUE
          ORDER BY sort_order, name
        `;

        return ok(res, { categories });
      } catch (err) {
        console.error('admin categories list failed', err);
        return serverError(res, 'Could not load categories');
      }
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const name = typeof body.name === 'string' ? body.name.trim() : '';

      if (name.length < 2 || name.length > 80) {
        return badRequest(res, 'Category name must be between 2 and 80 characters');
      }

      const slug = name
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      if (!slug) {
        return badRequest(res, 'Invalid category name');
      }

      try {
        const inserted = await sql`
          INSERT INTO categories (name, slug)
          VALUES (${name}, ${slug})
          ON CONFLICT (name) DO NOTHING
          RETURNING id, name, slug
        `;

        const categories = inserted.length
          ? inserted
          : await sql`
              SELECT id, name, slug
              FROM categories
              WHERE name = ${name}
            `;

        return created(res, { category: categories[0] });
      } catch (err) {
        console.error('admin category create failed', err);
        return serverError(res, 'Could not create category');
      }
    }

    return badRequest(res, 'Unsupported method');
  },
  {
    methods: ['GET', 'POST', 'OPTIONS'],
    rateLimit: { max: 60, windowMs: 60000, keyPrefix: 'admin-categories' }
  }
);
