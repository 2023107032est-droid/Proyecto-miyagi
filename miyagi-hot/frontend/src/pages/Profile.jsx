import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useFetch } from "../api.js";
import { money } from "../data.js";
import Status from "../components/Status.jsx";

const label = { recibido: "Recibido", preparando: "Preparando", en_camino: "En camino", entregado: "Entregado" };

export default function Profile() {
  const { user } = useCart();
  const { data: orders, loading, error } = useFetch("/orders/mine");
  return (
    <div className="grid gap-6 md:grid-cols-[280px_1fr]">
      <div className="card h-fit">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-gold text-4xl">👤</div>
        <h1 className="mt-3 text-xl font-bold">{user.name}</h1>
        <p className="text-sm text-gray-600">{user.email}</p>
      </div>
      <div>
        <h2 className="mb-3 text-xl font-bold">Historial de pedidos</h2>
        <Status loading={loading} error={error} />
        {orders && orders.length === 0 && <p>Todavía no has realizado pedidos.</p>}
        <div className="space-y-3">
          {orders?.map((o) => (
            <Link to={`/seguimiento/${o.code}`} key={o.code} className="card block hover:shadow-xl">
              <p className="font-bold">{o.code} · {o.restaurant} · {new Date(o.created_at).toLocaleDateString("es-PE")}</p>
              <p className="text-sm text-gray-600">{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</p>
              <p><span className="font-bold text-brand-red">{money(o.total)}</span> · {label[o.status]}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
