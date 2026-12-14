import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { categories } from "../data.js";
import { useFetch } from "../api.js";
import RestaurantCard from "../components/RestaurantCard.jsx";
import Status from "../components/Status.jsx";

export default function Home() {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const { data, loading, error } = useFetch("/restaurants");
  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-gradient-to-r from-brand-red to-brand-orange p-8 text-white md:p-14">
        <h1 className="text-3xl font-extrabold md:text-5xl">Tu comida rápida favorita, a un clic</h1>
        <p className="mt-2 max-w-xl">Encuentra establecimientos afiliados, arma tu pedido y sigue su estado en tiempo real.</p>
        <form className="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); nav(`/establecimientos?q=${encodeURIComponent(q)}`); }}>
          <input className="input text-brand-dark" placeholder="Busca un establecimiento o plato…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn-gold">Buscar</button>
        </form>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-bold">Categorías</h2>
        <div className="flex flex-wrap gap-3">
          {categories.map((c) => (
            <Link key={c} to={`/establecimientos?cat=${encodeURIComponent(c)}`} className="rounded-full bg-white px-4 py-2 font-semibold shadow hover:bg-brand-gold">{c}</Link>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-bold">Establecimientos recomendados</h2>
        <Status loading={loading} error={error} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data?.map((r) => <RestaurantCard key={r.id} r={r} />)}
        </div>
      </section>
    </div>
  );
}
