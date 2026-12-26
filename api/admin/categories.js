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
    const user = requireAuth(
      req,
      res,
      getAuthSecret(),
      ['admin', 'manager']
    );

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
      const name = typeof body?.name === 'string'
        ? body.name.trim()
        : '';

      if (name.length < 2 || name.length > 80) {
        return badRequest(
          res,
          'Category name must be between 2 and 80 characters'
        );
      }

      const slug = name
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

      if (!slug) {
        return badRequest(res, 'Invalid category name');
      }

      try {
        const inserted = await sql`
          INSERT INTO categories (name, slug)
          VALUES (${name}, ${slug})
          ON CONFLICT DO NOTHING
          RETURNING id, name, slug, sort_order
        `;

        if (inserted.length) {
          return created(res, { category: inserted[0] });
        }

        const matches = await sql`
          SELECT id, name, slug, sort_order
          FROM categories
          WHERE name = ${name} OR slug = ${slug}
        `;

        const sameName = matches.find(
          (category) => category.name === name
        );

        if (sameName) {
          return ok(res, { category: sameName });
        }

        const sameSlug = matches.find(
          (category) => category.slug === slug
        );

        if (sameSlug) {
          return badRequest(
            res,
            `This category name conflicts with the existing category "${sameSlug.name}". Choose a different name.`
          );
        }

        return serverError(res, 'Could not resolve category creation');
      } catch (err) {
        console.error('admin category create failed', err);
        return serverError(res, 'Could not create category');
      }
    }

    return badRequest(res, 'Unsupported method');
  },
  {
    methods: ['GET', 'POST', 'OPTIONS'],
    rateLimit: {
      max: 60,
      windowMs: 60000,
      keyPrefix: 'admin-categories'
    }
  }
);
