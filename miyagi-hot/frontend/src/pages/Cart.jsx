import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { money } from "../data.js";

export default function Cart() {
  const { items, setQty, remove, total } = useCart();
  if (items.length === 0)
    return (
      <div className="card text-center">
        <p className="mb-3">Tu carrito está vacío.</p>
        <Link to="/establecimientos" className="btn">Explorar establecimientos</Link>
      </div>
    );
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">Carrito de compra</h1>
        {items.map((i) => (
          <div key={i.key} className="card flex flex-wrap items-center gap-3">
            <span className="text-3xl">{i.emoji}</span>
            <div className="flex-1">
              <p className="font-bold">{i.name}</p>
              <p className="text-sm text-gray-600">{i.restaurant} · {money(i.price)}</p>
            </div>
            <input type="number" min="1" className="input w-20" value={i.qty} onChange={(e) => setQty(i.key, +e.target.value)} />
            <p className="w-24 text-right font-bold">{money(i.price * i.qty)}</p>
            <button className="text-brand-red" onClick={() => remove(i.key)} aria-label="Quitar">✕</button>
          </div>
        ))}
      </div>
      <aside className="card h-fit space-y-3">
        <h2 className="font-bold">Resumen</h2>
        <p className="flex justify-between"><span>Subtotal</span><span>{money(total)}</span></p>
        <Link to="/checkout" className="btn block text-center">Ir al checkout</Link>
      </aside>
    </div>
  );
}
