export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const slugify = (s) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const STATUSES = ["recibido", "preparando", "en_camino", "entregado"];

// Consulta base de pedidos con sus ítems; `where` usa los alias o (orders) y r (restaurants).
export const selectOrders = (where) => `
  SELECT o.code, o.status, o.total, o.delivery_fee, o.created_at, o.customer_name, o.address, o.phone,
         o.payment_method, o.user_id, r.name AS restaurant, r.owner_id,
         COALESCE(json_agg(json_build_object('name', i.product_name, 'qty', i.qty, 'price', i.unit_price) ORDER BY i.id), '[]') AS items
  FROM orders o
  JOIN restaurants r ON r.id = o.restaurant_id
  JOIN order_items i ON i.order_id = o.id
  WHERE ${where}
  GROUP BY o.id, r.id
  ORDER BY o.created_at DESC`;
