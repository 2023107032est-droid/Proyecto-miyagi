import { Link } from "react-router-dom";

export default function RestaurantCard({ r }) {
  return (
    <Link to={`/establecimiento/${r.slug}`} className="card block transition hover:-translate-y-1 hover:shadow-xl">
      <div className="flex h-28 items-center justify-center rounded-xl bg-gradient-to-br from-brand-orange to-brand-red text-5xl">{r.emoji}</div>
      <h3 className="mt-3 text-lg font-bold">{r.name}</h3>
      <p className="text-sm text-gray-600">{r.category} · ⭐ {r.rating} · ⏱ {r.time} min</p>
    </Link>
  );
}
