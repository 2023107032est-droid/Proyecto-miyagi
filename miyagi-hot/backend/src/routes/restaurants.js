import { Router } from "express";
import { query } from "../db.js";
import { wrap } from "../lib/util.js";

const router = Router();

router.get("/", wrap(async (req, res) => {
  const { cat, q, minRating, maxTime } = req.query;
  const { rows } = await query(
    `SELECT id, slug, name, category, rating, delivery_time AS time, emoji
     FROM restaurants
     WHERE active
       AND ($1::text IS NULL OR category = $1)
       AND rating >= $2 AND delivery_time <= $3
       AND ($4::text IS NULL OR name ILIKE $4
            OR EXISTS (SELECT 1 FROM products p WHERE p.restaurant_id = restaurants.id AND p.available AND p.name ILIKE $4))
     ORDER BY rating DESC, name`,
    [cat || null, Number(minRating) || 0, Number(maxTime) || 999, q ? `%${q}%` : null]
  );
  res.json(rows);
}));

router.get("/:slug", wrap(async (req, res) => {
  const { rows } = await query(
    "SELECT id, slug, name, category, rating, delivery_time AS time, emoji FROM restaurants WHERE slug = $1 AND active",
    [req.params.slug]
  );
  if (!rows[0]) return res.status(404).json({ error: "Establecimiento no encontrado" });
  const menu = await query(
    'SELECT id, name, description AS "desc", price, emoji FROM products WHERE restaurant_id = $1 AND available ORDER BY id',
    [rows[0].id]
  );
  res.json({ ...rows[0], menu: menu.rows });
}));

export default router;
