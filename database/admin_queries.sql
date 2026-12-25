-- Admin dashboard helper queries

-- 1. Dashboard overview
SELECT
  (SELECT COUNT(*) FROM orders) AS total_orders,
  (SELECT COUNT(*) FROM orders WHERE payment_status = 'paid') AS paid_orders,
  (SELECT COALESCE(SUM(total), 0) FROM orders WHERE payment_status = 'paid') AS total_revenue,
  (SELECT COUNT(*) FROM orders WHERE status IN ('received','payment_pending','payment_verified','accepted','preparing','ready')) AS active_orders,
  (SELECT COUNT(*) FROM menu_items WHERE is_available = TRUE) AS active_menu_items,
  (SELECT COUNT(*) FROM plant_products WHERE is_available = TRUE) AS active_plants,
  (SELECT COUNT(*) FROM reservations WHERE status = 'pending') AS pending_reservations,
  (SELECT COUNT(*) FROM event_requests WHERE status = 'requested') AS pending_event_requests,
  (SELECT COUNT(*) FROM users WHERE role = 'customer') AS total_customers;

-- 2. Recent orders with items
SELECT o.reference, o.guest_name, o.guest_phone, o.fulfilment, o.total,
       o.status, o.payment_status, o.created_at,
       COALESCE(json_agg(json_build_object(
         'name', oi.name, 'quantity', oi.quantity,
         'unit_price', oi.unit_price, 'instructions', oi.instructions
       )), '[]'::json) AS items
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id
ORDER BY o.created_at DESC
LIMIT 50;

-- 3. Reservations schedule for a day
SELECT r.reference, r.guest_name, r.guest_phone, r.party_size, r.zone,
       r.reservation_time, r.status, t.code AS table_code
FROM reservations r
LEFT JOIN restaurant_tables t ON t.id = r.table_id
WHERE r.reservation_date = CURRENT_DATE
ORDER BY r.reservation_time;

-- 4. Upcoming photoshoots
SELECT reference, session_type, shoot_date, shoot_time, location, lead_name, status
FROM photoshoot_bookings
WHERE shoot_date >= CURRENT_DATE
ORDER BY shoot_date, shoot_time;

-- 5. Event requests queue
SELECT reference, event_type, custom_title, event_date, guest_count,
       organizer_name, status, quoted_amount
FROM event_requests
ORDER BY created_at DESC;

-- 6. Payment transactions
SELECT p.created_at, o.reference AS order_reference, p.phone, p.amount,
       p.status, p.mpesa_receipt, p.result_desc
FROM payments p
JOIN orders o ON o.id = p.order_id
ORDER BY p.created_at DESC
LIMIT 100;

-- 7. Customer list with order counts
SELECT u.full_name, u.email, u.phone, u.created_at,
       COUNT(o.id) AS order_count,
       COALESCE(SUM(o.total) FILTER (WHERE o.payment_status = 'paid'), 0) AS lifetime_value
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.role = 'customer'
GROUP BY u.id
ORDER BY u.created_at DESC;

-- 8. Staff and admins
SELECT full_name, email, role, is_active, last_login_at
FROM users
WHERE role IN ('staff', 'manager', 'admin')
ORDER BY role, created_at;
