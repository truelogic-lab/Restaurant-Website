import crypto from 'node:crypto';
import { getSql, isDbConfigured } from './_lib/db.js';
import {
  badRequest,
  created,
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

export default wrapHandler(async (req, res) => {
  if (!isDbConfigured()) return badRequest(res, 'Database is not configured');

  const body = await readJsonBody(req);
  const { cleaned, errors } = validateFields(body, orderSpec);
  if (errors.length) return badRequest(res, errors.join('; '));

  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 40) {
    return badRequest(res, 'Order must contain between 1 and 40 items');
  }

  if (cleaned.fulfilment === 'delivery' &&
      (!cleaned.addressText || cleaned.addressText.length < 4)) {
    return badRequest(res, 'Delivery address is required');
  }

  const requested = [];
  for (const raw of body.items) {
    const menuItemId = typeof raw.menuItemId === 'string' ? raw.menuItemId : null;
    const plantProductId = typeof raw.plantProductId === 'string' ? raw.plantProductId : null;
    const quantity = Number(raw.quantity);

    if (Boolean(menuItemId) === Boolean(plantProductId)) {
      return badRequest(res, 'Each order line must identify one menu item or plant');
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      return badRequest(res, 'Invalid item quantity');
    }

    requested.push({
      menuItemId,
      plantProductId,
      quantity,
      instructions: typeof raw.instructions === 'string'
        ? raw.instructions.trim().slice(0, 300)
        : ''
    });
  }

  const sql = getSql();

  try {
    const menuIds = requested.filter(x => x.menuItemId).map(x => x.menuItemId);
    const plantIds = requested.filter(x => x.plantProductId).map(x => x.plantProductId);

    const menuRows = menuIds.length
      ? await sql`
          SELECT id, name, price, is_available
          FROM menu_items
          WHERE id = ANY(${menuIds}::uuid[])
        `
      : [];

    const plantRows = plantIds.length
      ? await sql`
          SELECT id, name, price, is_available, stock_quantity
          FROM plant_products
          WHERE id = ANY(${plantIds}::uuid[])
        `
      : [];

    const menuById = new Map(menuRows.map(x => [x.id, x]));
    const plantById = new Map(plantRows.map(x => [x.id, x]));
    const resolved = [];
    const plantQuantities = new Map();

    for (const line of requested) {
      const isPlant = Boolean(line.plantProductId);
      const item = isPlant
        ? plantById.get(line.plantProductId)
        : menuById.get(line.menuItemId);

      if (!item) return badRequest(res, 'An item in your cart no longer exists');
      if (!item.is_available) return badRequest(res, `${item.name} is unavailable`);

      if (isPlant) {
        const totalRequested = (plantQuantities.get(item.id) || 0) + line.quantity;
        plantQuantities.set(item.id, totalRequested);
        if (totalRequested > Number(item.stock_quantity)) {
          return badRequest(res, `Insufficient stock for ${item.name}`);
        }
      }

      resolved.push({
        menuItemId: isPlant ? null : item.id,
        plantProductId: isPlant ? item.id : null,
        name: item.name,
        unitPrice: Number(item.price),
        quantity: line.quantity,
        instructions: line.instructions
      });
    }

    const subtotal = resolved.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity, 0
    );

    const settings = await sql`
      SELECT key, value FROM website_settings
      WHERE key IN ('delivery_fee', 'delivery_enabled', 'collection_enabled')
    `;
    const config = Object.fromEntries(settings.map(x => [x.key, x.value]));

    if (cleaned.fulfilment === 'delivery' && config.delivery_enabled === 'false') {
      return badRequest(res, 'Delivery is currently unavailable');
    }
    if (cleaned.fulfilment === 'collection' && config.collection_enabled === 'false') {
      return badRequest(res, 'Collection is currently unavailable');
    }

    const deliveryFee = cleaned.fulfilment === 'delivery'
      ? Number(config.delivery_fee || 0)
      : 0;

    if (!Number.isSafeInteger(deliveryFee) || deliveryFee < 0) {
      return serverError(res, 'Invalid delivery fee configuration');
    }

    const total = subtotal + deliveryFee;
    const reference = `BK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const order = await sql.begin(async tx => {
      const [createdOrder] = await tx`
        INSERT INTO orders
          (reference, guest_name, guest_phone, guest_email, fulfilment,
           address_text, note, subtotal, delivery_fee, total, status, payment_status)
        VALUES
          (${reference}, ${cleaned.guestName}, ${cleaned.guestPhone},
           ${cleaned.guestEmail || null}, ${cleaned.fulfilment},
           ${cleaned.addressText || null}, ${cleaned.note || null},
           ${subtotal}, ${deliveryFee}, ${total}, 'received', 'unpaid')
        RETURNING id, reference, subtotal, delivery_fee, total, status, payment_status
      `;

      for (const line of resolved) {
        await tx`
          INSERT INTO order_items
            (order_id, menu_item_id, plant_product_id, name,
             unit_price, quantity, instructions)
          VALUES
            (${createdOrder.id}, ${line.menuItemId}, ${line.plantProductId},
             ${line.name}, ${line.unitPrice}, ${line.quantity},
             ${line.instructions || null})
        `;

        if (line.plantProductId) {
          const updated = await tx`
            UPDATE plant_products
            SET stock_quantity = stock_quantity - ${line.quantity}
            WHERE id = ${line.plantProductId}
              AND is_available = TRUE
              AND stock_quantity >= ${line.quantity}
            RETURNING id
          `;
          if (!updated.length) throw new Error(`Stock changed for ${line.name}`);
        }
      }

      return createdOrder;
    });

    return created(res, { order });
  } catch (err) {
    console.error('order create failed', err);
    if (String(err.message).includes('Stock changed')) {
      return badRequest(res, 'Plant stock changed. Refresh your cart and try again.');
    }
    return serverError(res, 'Could not place order');
  }
}, {
  methods: ['POST', 'OPTIONS'],
  rateLimit: { max: 10, windowMs: 60000, keyPrefix: 'order' }
});
