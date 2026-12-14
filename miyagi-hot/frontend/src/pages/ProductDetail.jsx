import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { money } from "../data.js";
import { useFetch } from "../api.js";
import { useCart } from "../context/CartContext.jsx";
import Status from "../components/Status.jsx";

const sizes = [["Normal", 0], ["Grande", 3]]; // el servidor recalcula el precio

export default function ProductDetail() {
  const { rid, pid } = useParams();
  const { data: r, loading, error } = useFetch(`/restaurants/${rid}`);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState(0);
  const { add } = useCart();
  const nav = useNavigate();
  if (!r) return <Status loading={loading} error={error} />;
  const p = r.menu.find((m) => String(m.id) === pid);
  if (!p) return <p>Producto no encontrado.</p>;
  const price = p.price + sizes[size][1];

  const addToCart = () => {
    const ok = add({ key: `${p.id}-${sizes[size][0]}`, productId: p.id, size: sizes[size][0], restaurantId: r.slug, name: `${p.name} (${sizes[size][0]})`, price, emoji: p.emoji, restaurant: r.name }, qty);
    if (ok) nav("/carrito");
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link to={`/establecimiento/${r.slug}`} className="text-sm text-brand-red underline">← Volver a {r.name}</Link>
      <div className="card mt-3 grid gap-6 md:grid-cols-2">
        <div className="flex h-48 items-center justify-center rounded-xl bg-gradient-to-br from-brand-gold to-brand-orange text-7xl">{p.emoji}</div>
        <div className="space-y-3">
          <h1 className="text-2xl font-bold">{p.name}</h1>
          <p className="text-gray-600">{p.desc}</p>
          <div className="flex gap-2">
            {sizes.map(([label], i) => (
              <button key={label} onClick={() => setSize(i)} className={"rounded-full border px-4 py-1 " + (size === i ? "bg-brand-red text-white" : "bg-white")}>{label}</button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button className="btn-gold" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span className="w-6 text-center font-bold">{qty}</span>
            <button className="btn-gold" onClick={() => setQty(qty + 1)}>+</button>
          </div>
          <p className="text-xl font-bold text-brand-red">{money(price * qty)}</p>
          <button className="btn w-full" onClick={addToCart}>Agregar al carrito</button>
        </div>
      </div>
    </div>
  );
}
