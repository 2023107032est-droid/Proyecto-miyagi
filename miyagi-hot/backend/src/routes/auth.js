import { Router } from "express";
import bcrypt from "bcryptjs";
import { query } from "../db.js";
import { auth, sign } from "../middleware/auth.js";
import { wrap } from "../lib/util.js";

const router = Router();
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

// El registro público crea siempre cuentas de tipo "cliente".
router.post("/register", wrap(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.includes("@") || (password || "").length < 8)
    return res.status(400).json({ error: "Nombre, correo válido y contraseña de al menos 8 caracteres son obligatorios" });
  try {
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'cliente') RETURNING id, name, email, role",
      [name.trim(), email.trim().toLowerCase(), hash]
    );
    res.status(201).json({ token: sign(rows[0]), user: publicUser(rows[0]) });
  } catch (e) {
    if (e.code === "23505") return res.status(409).json({ error: "Ese correo ya está registrado" });
    throw e;
  }
}));

router.post("/login", wrap(async (req, res) => {
  const { email, password } = req.body || {};
  const { rows } = await query("SELECT * FROM users WHERE email = $1", [(email || "").trim().toLowerCase()]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password || "", u.password_hash)))
    return res.status(401).json({ error: "Correo o contraseña incorrectos" });
  res.json({ token: sign(u), user: publicUser(u) });
}));

router.get("/me", auth, wrap(async (req, res) => {
  const { rows } = await query("SELECT id, name, email, role FROM users WHERE id = $1", [req.user.id]);
  if (!rows[0]) return res.status(401).json({ error: "Usuario no encontrado" });
  res.json(rows[0]);
}));

export default router;
