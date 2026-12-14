import { Router } from "express";
import bcrypt from "bcryptjs";
import { query } from "../db.js";
import { auth, role } from "../middleware/auth.js";
import { wrap, slugify } from "../lib/util.js";

const router = Router();
router.use(auth, role("admin"));
const ROLES = ["cliente", "establecimiento", "admin"];

router.get("/users", wrap(async (_req, res) => {
  const { rows } = await query("SELECT id, name, email, role, created_at FROM users ORDER BY id");
  res.json(rows);
}));

router.post("/users", wrap(async (req, res) => {
  const { name, email, password, role: r } = req.body || {};
  if (!name?.trim() || !email?.includes("@") || (password || "").length < 8 || !ROLES.includes(r))
    return res.status(400).json({ error: "Datos inválidos (contraseña de al menos 8 caracteres)" });
  try {
    const { rows } = await query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id, name, email, role",
      [name.trim(), email.trim().toLowerCase(), await bcrypt.hash(password, 10), r]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === "23505") return res.status(409).json({ error: "Ese correo ya está registrado" });
    throw e;
  }
}));

router.delete("/users/:id", wrap(async (req, res) => {
  if (Number(req.params.id) === req.user.id) return res.status(400).json({ error: "No puedes eliminar tu propia cuenta" });
  try {
    await query("DELETE FROM users WHERE id = $1", [Number(req.params.id)]);
    res.status(204).end();
  } catch (e) {
    if (e.code === "23503") return res.status(409).json({ error: "El usuario tiene pedidos asociados y no se puede eliminar" });
    throw e;
  }
}));

router.get("/restaurants", wrap(async (_req, res) => {
  const { rows } = await query(
    `SELECT r.id, r.slug, r.name, r.category, r.emoji, r.active, r.owner_id, u.name AS owner_name
     FROM restaurants r LEFT JOIN users u ON u.id = r.owner_id ORDER BY r.id`
  );
  res.json(rows);
}));

router.post("/restaurants", wrap(async (req, res) => {
  const { name, category, emoji, deliveryTime, ownerId } = req.body || {};
  if (!name?.trim() || !category?.trim()) return res.status(400).json({ error: "Nombre y categoría son obligatorios" });
  try {
    const { rows } = await query(
      `INSERT INTO restaurants (slug, name, category, emoji, delivery_time, owner_id)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, slug, name, category, emoji, active, owner_id`,
      [slugify(name), name.trim(), category.trim(), emoji || "🍔", Number(deliveryTime) || 30, ownerId ? Number(ownerId) : null]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === "23505") return res.status(409).json({ error: "Ya existe un establecimiento con ese nombre" });
    if (e.code === "23503") return res.status(400).json({ error: "El usuario dueño no existe" });
    throw e;
  }
}));

router.patch("/restaurants/:id", wrap(async (req, res) => {
  const { active, ownerId } = req.body || {};
  const { rows } = await query(
    `UPDATE restaurants SET active = COALESCE($2, active),
            owner_id = CASE WHEN $3::boolean THEN $4::int ELSE owner_id END
     WHERE id = $1 RETURNING id, slug, name, active, owner_id`,
    [Number(req.params.id), active ?? null, ownerId !== undefined, ownerId ? Number(ownerId) : null]
  );
  if (!rows[0]) return res.status(404).json({ error: "Establecimiento no encontrado" });
  res.json(rows[0]);
}));

export default router;
