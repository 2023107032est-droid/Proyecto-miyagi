-- Esquema de base de datos de Miyagi Hot (PostgreSQL)
DROP TABLE IF EXISTS order_items, orders, products, restaurants, users CASCADE;
DROP SEQUENCE IF EXISTS order_code_seq;
CREATE SEQUENCE order_code_seq START 1001;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('cliente', 'establecimiento', 'admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE restaurants (
  id            SERIAL PRIMARY KEY,
  slug          TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  category      TEXT NOT NULL,
  rating        NUMERIC(2,1) NOT NULL DEFAULT 4.0,
  delivery_time INT NOT NULL DEFAULT 30,
  emoji         TEXT NOT NULL DEFAULT '🍔',
  owner_id      INT REFERENCES users(id) ON DELETE SET NULL,
  active        BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE products (
  id            SERIAL PRIMARY KEY,
  restaurant_id INT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  price         NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  emoji         TEXT NOT NULL DEFAULT '🍽️',
  available     BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE orders (
  id             SERIAL PRIMARY KEY,
  code           TEXT NOT NULL UNIQUE DEFAULT ('MH-' || nextval('order_code_seq')::text),
  user_id        INT NOT NULL REFERENCES users(id),
  restaurant_id  INT NOT NULL REFERENCES restaurants(id),
  customer_name  TEXT NOT NULL,
  address        TEXT NOT NULL,
  phone          TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  delivery_fee   NUMERIC(10,2) NOT NULL DEFAULT 5,
  total          NUMERIC(10,2) NOT NULL,
  status         TEXT NOT NULL DEFAULT 'recibido'
                 CHECK (status IN ('recibido', 'preparando', 'en_camino', 'entregado')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  id            SERIAL PRIMARY KEY,
  order_id      INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id    INT NOT NULL REFERENCES products(id),
  product_name  TEXT NOT NULL,
  unit_price    NUMERIC(10,2) NOT NULL,
  qty           INT NOT NULL CHECK (qty > 0)
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_restaurant ON orders(restaurant_id);
CREATE INDEX idx_products_restaurant ON products(restaurant_id);
