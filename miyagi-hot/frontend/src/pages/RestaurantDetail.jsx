import { Link, useParams } from "react-router-dom";
import { money } from "../data.js";
import { useFetch } from "../api.js";
import { useCart } from "../context/CartContext.jsx";
import Status from "../components/Status.jsx";

export default function RestaurantDetail() {
  const { rid } = useParams();
  const { data: r, loading, error } = useFetch(`/restaurants/${rid}`);
  const { add } = useCart();
  if (!r) return <Status loading={loading} error={error} />;
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-brand-dark p-6 text-white">
        <h1 className="text-3xl font-extrabold">{r.emoji} {r.name}</h1>
        <p className="text-gray-300">{r.category} · ⭐ {r.rating} · ⏱ {r.time} min</p>
      </div>
      <h2 className="text-xl font-bold">Menú</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {r.menu.map((p) => (
          <div key={p.id} className="card flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-brand-gold text-4xl">{p.emoji}</div>
            <div className="flex-1">
              <Link to={`/establecimiento/${r.slug}/producto/${p.id}`} className="font-bold hover:text-brand-red">{p.name}</Link>
              <p className="text-sm text-gray-600">{p.desc}</p>
              <p className="font-bold text-brand-red">{money(p.price)}</p>
            </div>
            <button className="btn" onClick={() => add({ key: `${p.id}-Normal`, productId: p.id, size: "Normal", restaurantId: r.slug, name: p.name, price: p.price, emoji: p.emoji, restaurant: r.name })}>+</button>
          </div>
        ))}
      </div>
    </div>
  );
}
