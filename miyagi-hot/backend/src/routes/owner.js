import { Router } from "express";
import { query } from "../db.js";
import { auth, role } from "../middleware/auth.js";
import { wrap, selectOrders } from "../lib/util.js";

const router = Router();
router.use(auth, role("establecimiento"));

// Carga el establecimiento del dueño autenticado
router.use(wrap(async (req, res, next) => {
  const { rows } = await query("SELECT id, slug, name, category, emoji FROM restaurants WHERE owner_id = $1", [req.user.id]);
  if (!rows[0]) return res.status(404).json({ error: "Tu usuario aún no tiene un establecimiento asignado. Pide al administrador que lo asigne." });
  req.restaurant = rows[0];
  next();
}));

router.get("/restaurant", wrap(async (req, res) => {
  const { rows } = await query(
    'SELECT id, name, description AS "desc", price, emoji, available FROM products WHERE restaurant_id = $1 ORDER BY id',
    [req.restaurant.id]
  );
  res.json({ ...req.restaurant, products: rows });
}));

router.get("/orders", wrap(async (req, res) => {
  const { rows } = await query(selectOrders("o.restaurant_id = $1") .replace("ORDER BY o.created_at DESC", "ORDER BY o.created_at DESC LIMIT 50"), [req.restaurant.id]);
  res.json(rows);
}));

// Avanza el pedido al siguiente estado: recibido → preparando → en_camino → entregado
router.patch("/orders/:code/status", wrap(async (req, res) => {
  const { rows } = await query(
    `UPDATE orders SET status = CASE status
       WHEN 'recibido' THEN 'preparando' WHEN 'preparando' THEN 'en_camino' WHEN 'en_camino' THEN 'entregado' ELSE status END
     WHERE code = $1 AND restaurant_id = $2 RETURNING code, status`,
    [req.params.code, req.restaurant.id]
  );
  if (!rows[0]) return res.status(404).json({ error: "Pedido no encontrado" });
  res.json(rows[0]);
}));

router.post("/products", wrap(async (req, res) => {
  const { name, desc, price, emoji } = req.body || {};
  if (!name?.trim() || !(Number(price) >= 0) || price === "" || price == null)
    return res.status(400).json({ error: "Nombre y precio válido son obligatorios" });
  const { rows } = await query(
    'INSERT INTO products (restaurant_id, name, description, price, emoji) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, description AS "desc", price, emoji, available',
    [req.restaurant.id, name.trim(), desc || "", Number(price), emoji || "🍽️"]
  );
  res.status(201).json(rows[0]);
}));

router.patch("/products/:id", wrap(async (req, res) => {
  const { name, desc, price, available } = req.body || {};
  const { rows } = await query(
    `UPDATE products SET name = COALESCE($3, name), description = COALESCE($4, description),
            price = COALESCE($5, price), available = COALESCE($6, available)
     WHERE id = $1 AND restaurant_id = $2
     RETURNING id, name, description AS "desc", price, emoji, available`,
    [Number(req.params.id), req.restaurant.id, name ?? null, desc ?? null, price == null ? null : Number(price), available ?? null]
  );
  if (!rows[0]) return res.status(404).json({ error: "Producto no encontrado" });
  res.json(rows[0]);
}));

export default router;
