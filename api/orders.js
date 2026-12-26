import crypto from 'node:crypto';
import { getSql, isDbConfigured } from './_lib/db.js';
import {
  badRequest,
  created,
  ok,
  readJsonBody,
  serverError,
  validateFields,
  wrapHandler
} from './_lib/security.js';

const orderSpec = {
  guestName: { type: 'string', min: 2, max: 120, required: true },
  guestPhone: { type: 'phone', required: true },
  guestEmail: { type: 'email', max: 200 },
  fulfilment: { type: 'enum', values: ['collection', 'delivery'], required: true },
  addressText: { type: 'string', max: 400 },
  note: { type: 'string', max: 1000 }
};

export default wrapHandler(
  async (req, res) => {
    if (!isDbConfigured()) return badRequest(res, 'Database is not configured');
    const body = await readJsonBody(req);
    const { cleaned, errors } = validateFields(body, orderSpec);
    if (errors.length) return badRequest(res, errors.join('; '));

    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) return badRequest(res, 'Order must contain at least one item');
    if (items.length > 40) return badRequest(res, 'Too many order lines');

    if (cleaned.fulfilment === 'delivery' && (!cleaned.addressText || cleaned.addressText.length < 4)) {
      return badRequest(res, 'Delivery address is required');
    }

    const sql = getSql();
    try {
      const menuRows = await sql`
        SELECT id, name, price, is_available FROM menu_items WHERE id = ANY(${items.map((i) => i.menuItemId)})
      `;
      const menuById = new Map(menuRows.map((m) => [m.id, m]));

      const resolved = [];
      for (const raw of items) {
        const item = menuById.get(raw.menuItemId);
        if (!item) return badRequest(res, `Menu item not found`);
        if (!item.is_available) return badRequest(res, `${item.name} is not available`);
        const quantity = Number(raw.quantity);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
          return badRequest(res, 'Invalid quantity');
        }
        resolved.push({
          menuItemId: item.id,
          name: item.name,
          unitPrice: item.price,
          quantity,
          instructions: (raw.instructions || '').slice(0, 300)
        });
      }

      const subtotal = resolved.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      const settingRows = await sql`SELECT value FROM website_settings WHERE key = 'delivery_fee'`;
      const deliveryFee = cleaned.fulfilment === 'delivery'
        ? Number(settingRows[0]?.value || 0)
        : 0;
      const total = subtotal + deliveryFee;
      const reference = `BK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const order = await sql.begin(async (tx) => {
        const [createdOrder] = await tx`
          INSERT INTO orders
            (reference, guest_name, guest_phone, guest_email, fulfilment,
             address_text, note, subtotal, delivery_fee, total, status, payment_status)
          VALUES
            (${reference}, ${cleaned.guestName}, ${cleaned.guestPhone},
             ${cleaned.guestEmail || null}, ${cleaned.fulfilment},
             ${cleaned.addressText || null}, ${cleaned.note || null},
             ${subtotal}, ${deliveryFee}, ${total}, 'received', 'unpaid')
          RETURNING id, reference, total
        `;
        for (const line of resolved) {
          await tx`
            INSERT INTO order_items (order_id, menu_item_id, name, unit_price, quantity, instructions)
            VALUES (${createdOrder.id}, ${line.menuItemId}, ${line.name},
                    ${line.unitPrice}, ${line.quantity}, ${line.instructions || null})
          `;
        }
        return createdOrder;
      });

      return created(res, { order });
    } catch (err) {
      console.error('order create failed', err);
      return serverError(res, 'Could not place order');
    }
  },
  { methods: ['POST', 'OPTIONS'], rateLimit: { max: 10, windowMs: 60000, keyPrefix: 'order' } }
);
