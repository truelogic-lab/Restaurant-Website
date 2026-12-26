import { getSql, isDbConfigured, getAuthSecret } from '../_lib/db.js';
import { badRequest, created, ok, readJsonBody, requireAuth, serverError, validateFields, wrapHandler } from '../_lib/security.js';

const categorySpec = {
  name: { type: 'string', min: 2, max: 80, required: true },
  sort_order: { type: 'int', min: 0, max: 999 }
};

export default wrapHandler(
  async (req, res) => {
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const sql = getSql();

    if (req.method === 'GET') {
      const categories = await sql`SELECT id, name, sort_order FROM categories ORDER BY sort_order, name`;
      return ok(res, { categories });
    }

    if (req.method === 'POST') {
      const user = requireAuth(req, res, getAuthSecret(), ['admin', 'manager']);
      if (!user) return;
      const body = await readJsonBody(req);
      const { cleaned, errors } = validateFields(body, categorySpec);
      if (errors.length) return badRequest(res, errors.join('; '));
      try {
        const rows = await sql`
          INSERT INTO categories (name, slug, sort_order)
          VALUES (${cleaned.name}, ${cleaned.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}, ${cleaned.sort_order ?? 0})
          ON CONFLICT (name) DO NOTHING
          RETURNING id, name, sort_order
        `;
        if (rows.length === 0) {
          res.statusCode = 409;
          res.setHeader('Content-Type', 'application/json');
          return res.end(JSON.stringify({ error: 'Category already exists' }));
        }
        return created(res, { category: rows[0] });
      } catch (err) {
        console.error('category create failed', err);
        return serverError(res, 'Could not create category');
      }
    }
    return badRequest(res, 'Unsupported method');
  },
  { methods: ['GET', 'POST', 'OPTIONS'], rateLimit: { max: 60, windowMs: 60000, keyPrefix: 'menu-categories' } }
);
