import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { categories } from "../data.js";
import { useFetch } from "../api.js";
import RestaurantCard from "../components/RestaurantCard.jsx";
import Status from "../components/Status.jsx";

export default function Restaurants() {
  const [params] = useSearchParams();
  const [cat, setCat] = useState(params.get("cat") || "");
  const [minRating, setMinRating] = useState(0);
  const [maxTime, setMaxTime] = useState(60);
  const q = params.get("q") || "";

  const qs = new URLSearchParams({ minRating, maxTime });
  if (cat) qs.set("cat", cat);
  if (q) qs.set("q", q);
  const { data, loading, error } = useFetch(`/restaurants?${qs}`);

  return (
    <div className="grid gap-6 md:grid-cols-[240px_1fr]">
      <aside className="card h-fit space-y-4">
        <h2 className="font-bold">Filtros</h2>
        <label className="block text-sm">Categoría
          <select className="input mt-1" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Todas</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="block text-sm">Calificación mínima: {minRating}
          <input type="range" min="0" max="5" step="0.5" value={minRating} onChange={(e) => setMinRating(+e.target.value)} className="w-full" />
        </label>
        <label className="block text-sm">Entrega máx.: {maxTime} min
          <input type="range" min="15" max="60" step="5" value={maxTime} onChange={(e) => setMaxTime(+e.target.value)} className="w-full" />
        </label>
      </aside>
      <section>
        <h1 className="mb-3 text-2xl font-bold">Establecimientos{q && ` · "${q}"`}</h1>
        <Status loading={loading} error={error} />
        {data && data.length === 0 && <p>No hay resultados con esos filtros.</p>}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{data?.map((r) => <RestaurantCard key={r.id} r={r} />)}</div>
      </section>
    </div>
  );
}
