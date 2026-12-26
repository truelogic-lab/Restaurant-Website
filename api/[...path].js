import adminCategories from '../server/api/admin/categories.js';
import adminCustomers from '../server/api/admin/customers.js';
import adminEvents from '../server/api/admin/events.js';
import adminMenu from '../server/api/admin/menu.js';
import adminOrders from '../server/api/admin/orders.js';
import adminOverview from '../server/api/admin/overview.js';
import adminPayments from '../server/api/admin/payments.js';
import adminPhotoshoots from '../server/api/admin/photoshoots.js';
import adminPlants from '../server/api/admin/plants.js';
import adminReservations from '../server/api/admin/reservations.js';
import adminSettings from '../server/api/admin/settings.js';
import adminStaff from '../server/api/admin/staff.js';

import login from '../server/api/auth/login.js';
import me from '../server/api/auth/me.js';
import register from '../server/api/auth/register.js';

import contact from '../server/api/contact.js';
import events from '../server/api/events.js';
import newsletter from '../server/api/newsletter.js';
import orders from '../server/api/orders.js';
import photoshoots from '../server/api/photoshoots.js';
import reservations from '../server/api/reservations.js';

import menuCategories from '../server/api/menu/categories.js';
import menuItem from '../server/api/menu/[id].js';

import publicMenu from '../server/api/public/menu.js';
import publicPlants from '../server/api/public/plants.js';
import publicSettings from '../server/api/public/settings.js';

const routes = {
  'admin/categories': adminCategories,
  'admin/customers': adminCustomers,
  'admin/events': adminEvents,
  'admin/menu': adminMenu,
  'admin/orders': adminOrders,
  'admin/overview': adminOverview,
  'admin/payments': adminPayments,
  'admin/photoshoots': adminPhotoshoots,
  'admin/plants': adminPlants,
  'admin/reservations': adminReservations,
  'admin/settings': adminSettings,
  'admin/staff': adminStaff,

  'auth/login': login,
  'auth/me': me,
  'auth/register': register,

  contact,
  events,
  newsletter,
  orders,
  photoshoots,
  reservations,

  'menu/categories': menuCategories,

  'public/menu': publicMenu,
  'public/plants': publicPlants,
  'public/settings': publicSettings
};

export default async function handler(req, res) {
  const pathname = new URL(req.url, 'https://api.local').pathname;
  const route = pathname
    .replace(/^\/api\/?/, '')
    .replace(/\/+$/, '');

  let selectedHandler = routes[route];

  // Preserve the existing /api/menu/:id endpoint.
  if (!selectedHandler && /^menu\/[^/]+$/.test(route)) {
    selectedHandler = menuItem;
  }

  if (!selectedHandler) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'API endpoint not found' }));
  }

  return selectedHandler(req, res);
}
