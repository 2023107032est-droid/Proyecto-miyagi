import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { money } from "../data.js";

const DELIVERY = 5;

export default function Checkout() {
  const { items, total, placeOrder, user } = useCart();
  const [form, setForm] = useState({ name: user?.name || "", address: "", phone: "", pay: "Efectivo" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  if (items.length === 0) return <Navigate to="/carrito" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const order = await placeOrder(form);
      nav(`/seguimiento/${order.code}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <form id="checkout" className="card space-y-3" onSubmit={submit}>
        <h1 className="text-2xl font-bold">Datos de entrega</h1>
        <input className="input" placeholder="Nombre" value={form.name} onChange={set("name")} required />
        <input className="input" placeholder="Dirección de entrega" value={form.address} onChange={set("address")} required />
        <input className="input" placeholder="Teléfono" value={form.phone} onChange={set("phone")} required />
        <select className="input" value={form.pay} onChange={set("pay")}>
          <option>Efectivo</option><option>Tarjeta</option><option>Yape / Plin</option>
        </select>
        {error && <p className="rounded-lg bg-red-100 p-2 text-sm text-red-700">{error}</p>}
      </form>
      <aside className="card h-fit space-y-2">
        <h2 className="font-bold">Resumen del pedido</h2>
        {items.map((i) => (
          <p key={i.key} className="flex justify-between text-sm"><span>{i.qty} × {i.name}</span><span>{money(i.price * i.qty)}</span></p>
        ))}
        <p className="flex justify-between text-sm"><span>Delivery</span><span>{money(DELIVERY)}</span></p>
        <p className="flex justify-between border-t pt-2 font-bold"><span>Total</span><span>{money(total + DELIVERY)}</span></p>
        <button form="checkout" className="btn w-full" disabled={busy}>{busy ? "Enviando…" : "Confirmar pedido"}</button>
      </aside>
    </div>
  );
}
