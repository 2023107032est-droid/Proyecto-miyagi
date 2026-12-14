import { createContext, useContext, useState } from "react";
import { api } from "../api.js";

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const savedUser = () => {
  try { return JSON.parse(localStorage.getItem("mh_user")); } catch { return null; }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [user, setUser] = useState(savedUser);

  const startSession = ({ token, user }) => {
    localStorage.setItem("mh_token", token);
    localStorage.setItem("mh_user", JSON.stringify(user));
    setUser(user);
    return user;
  };
  const login = async (email, password) => startSession(await api("/auth/login", { method: "POST", body: { email, password } }));
  const register = async (name, email, password) => startSession(await api("/auth/register", { method: "POST", body: { name, email, password } }));
  const logout = () => {
    localStorage.removeItem("mh_token");
    localStorage.removeItem("mh_user");
    setUser(null);
    setItems([]);
  };

  // item: { key, productId, size, restaurantId, name, price, emoji, restaurant }
  const add = (item, qty = 1) => {
    if (items.length && items[0].restaurantId !== item.restaurantId) {
      if (!window.confirm("Tu carrito tiene productos de otro establecimiento. ¿Vaciarlo para agregar este?")) return false;
      setItems([{ ...item, qty }]);
      return true;
    }
    setItems((prev) => {
      const found = prev.find((i) => i.key === item.key);
      if (found) return prev.map((i) => (i.key === item.key ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { ...item, qty }];
    });
    return true;
  };
  const setQty = (key, qty) => setItems((prev) => prev.map((i) => (i.key === key ? { ...i, qty: Math.max(1, qty || 1) } : i)));
  const remove = (key) => setItems((prev) => prev.filter((i) => i.key !== key));
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  const placeOrder = async (customer) => {
    const order = await api("/orders", {
      method: "POST",
      body: { customer, items: items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty })) },
    });
    setItems([]);
    return order;
  };

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, total, count, placeOrder, user, login, register, logout }}>
      {children}
    </CartContext.Provider>
  );
}
