import { Router } from "express";
import { pool, query } from "../db.js";
import { auth, role } from "../middleware/auth.js";
import { wrap, selectOrders } from "../lib/util.js";

const router = Router();
const DELIVERY_FEE = 5;
const LARGE_EXTRA = 3;
const PAYMENTS = ["Efectivo", "Tarjeta", "Yape / Plin"];
const money = (n) => Math.round(n * 100) / 100;

router.post("/", auth, role("cliente"), wrap(async (req, res) => {
  const { items, customer } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: "El pedido no tiene productos" });
  if (!customer?.name?.trim() || !customer?.address?.trim() || !customer?.phone?.trim())
    return res.status(400).json({ error: "Nombre, dirección y teléfono son obligatorios" });
  const payment = PAYMENTS.includes(customer.pay) ? customer.pay : "Efectivo";

  const ids = items.map((i) => Number(i.productId));
  if (ids.some((n) => !Number.isInteger(n))) return res.status(400).json({ error: "Producto inválido" });
  const { rows: prods } = await query("SELECT * FROM products WHERE id = ANY($1::int[]) AND available", [ids]);
  const byId = new Map(prods.map((p) => [p.id, p]));

  let subtotal = 0;
  const lines = [];
  for (const it of items) {
    const p = byId.get(Number(it.productId));
    const qty = Number(it.qty);
    if (!p || !Number.isInteger(qty) || qty < 1 || qty > 50)
      return res.status(400).json({ error: "Producto inválido o no disponible" });
    const large = it.size === "Grande";
    const unit = money(p.price + (large ? LARGE_EXTRA : 0)); // el precio lo calcula el servidor
    subtotal += unit * qty;
    lines.push({ p, qty, unit, name: large ? `${p.name} (Grande)` : p.name });
  }
  if (new Set(lines.map((l) => l.p.restaurant_id)).size !== 1)
    return res.status(400).json({ error: "Un pedido solo puede incluir productos de un establecimiento" });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const o = await client.query(
      `INSERT INTO orders (user_id, restaurant_id, customer_name, address, phone, payment_method, delivery_fee, total)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, code, status, total`,
      [req.user.id, lines[0].p.restaurant_id, customer.name.trim(), customer.address.trim(), customer.phone.trim(), payment, DELIVERY_FEE, money(subtotal + DELIVERY_FEE)]
    );
    for (const l of lines) {
      await client.query(
        "INSERT INTO order_items (order_id, product_id, product_name, unit_price, qty) VALUES ($1,$2,$3,$4,$5)",
        [o.rows[0].id, l.p.id, l.name, l.unit, l.qty]
      );
    }
    await client.query("COMMIT");
    const { code, status, total } = o.rows[0];
    res.status(201).json({ code, status, total });
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}));

router.get("/mine", auth, wrap(async (req, res) => {
  const { rows } = await query(selectOrders("o.user_id = $1"), [req.user.id]);
  res.json(rows);
}));

router.get("/:code", auth, wrap(async (req, res) => {
  const { rows } = await query(selectOrders("o.code = $1"), [req.params.code]);
  const o = rows[0];
  if (!o) return res.status(404).json({ error: "Pedido no encontrado" });
  if (!(req.user.role === "admin" || o.user_id === req.user.id || o.owner_id === req.user.id))
    return res.status(403).json({ error: "Sin permiso" });
  res.json(o);
}));

export default router;
