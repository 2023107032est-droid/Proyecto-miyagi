// Crea las tablas y carga datos de demostración:  npm run db:setup
import fs from "node:fs";
import bcrypt from "bcryptjs";
import { pool } from "./db.js";

const schema = fs.readFileSync(new URL("../sql/schema.sql", import.meta.url), "utf8");

const demoUsers = [
  { name: "Administrador", email: "admin@miyagihot.pe", password: "Admin123!", role: "admin" },
  { name: "Dueño Burger Fuego", email: "duenio@miyagihot.pe", password: "Duenio123!", role: "establecimiento" },
  { name: "Cliente Demo", email: "cliente@miyagihot.pe", password: "Cliente123!", role: "cliente" },
];

const catalog = [
  { slug: "burger-fuego", name: "Burger Fuego", category: "Hamburguesas", rating: 4.7, time: 25, emoji: "🍔", owner: "duenio@miyagihot.pe",
    menu: [["Clásica Hot", "Carne, queso, lechuga y salsa picante", 14, "🍔"], ["Doble Miyagi", "Doble carne, tocino y cebolla caramelizada", 19, "🍔"], ["Papas Fuego", "Porción de papas fritas con sal especiada", 7, "🍟"]] },
  { slug: "pollo-dorado", name: "Pollo Dorado", category: "Pollo", rating: 4.5, time: 30, emoji: "🍗",
    menu: [["Pollo broaster 1/4", "Cuarto de pollo con papas y ensalada", 16, "🍗"], ["Alitas picantes", "8 alitas con salsa hot", 18, "🍗"], ["Gaseosa personal", "Bebida 500 ml", 4, "🥤"]] },
  { slug: "pizza-volcan", name: "Pizza Volcán", category: "Pizzas", rating: 4.6, time: 35, emoji: "🍕",
    menu: [["Pizza Pepperoni", "Queso mozzarella y pepperoni", 24, "🍕"], ["Pizza Americana", "Jamón, queso y salsa de tomate", 22, "🍕"]] },
  { slug: "hotdog-express", name: "Hot Dog Express", category: "Hot dogs", rating: 4.3, time: 20, emoji: "🌭",
    menu: [["Hot dog clásico", "Salchicha, papas al hilo y cremas", 8, "🌭"], ["Hot dog especial", "Con queso fundido y tocino", 12, "🌭"]] },
];

async function main() {
  await pool.query(schema);
  const ids = {};
  for (const u of demoUsers) {
    const hash = await bcrypt.hash(u.password, 10);
    const { rows } = await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id",
      [u.name, u.email, hash, u.role]
    );
    ids[u.email] = rows[0].id;
  }
  for (const r of catalog) {
    const { rows } = await pool.query(
      "INSERT INTO restaurants (slug, name, category, rating, delivery_time, emoji, owner_id) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id",
      [r.slug, r.name, r.category, r.rating, r.time, r.emoji, r.owner ? ids[r.owner] : null]
    );
    for (const [name, desc, price, emoji] of r.menu) {
      await pool.query(
        "INSERT INTO products (restaurant_id, name, description, price, emoji) VALUES ($1,$2,$3,$4,$5)",
        [rows[0].id, name, desc, price, emoji]
      );
    }
  }
  console.log("Base de datos lista. Usuarios de demostración:");
  demoUsers.forEach((u) => console.log(`  ${u.role.padEnd(16)} ${u.email}  /  ${u.password}`));
  await pool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
