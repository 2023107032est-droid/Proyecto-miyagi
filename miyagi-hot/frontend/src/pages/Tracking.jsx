import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useFetch } from "../api.js";
import { money } from "../data.js";
import Status from "../components/Status.jsx";

const steps = [["recibido", "Pedido recibido"], ["preparando", "Preparando"], ["en_camino", "En camino"], ["entregado", "Entregado"]];

export default function Tracking() {
  const { code } = useParams();
  const { data: order, loading, error, reload } = useFetch(`/orders/${code}`);

  // Consulta el estado real del pedido cada 5 segundos
  useEffect(() => {
    const t = setInterval(reload, 5000);
    return () => clearInterval(t);
  }, [reload]);

  if (!order) return <Status loading={loading} error={error} />;
  const step = steps.findIndex(([s]) => s === order.status);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="card">
        <h1 className="text-2xl font-bold">Pedido {order.code}</h1>
        <p className="text-gray-600">{order.restaurant} · Total: {money(order.total)} · Entrega en: {order.address}</p>
      </div>
      <ol className="card space-y-4">
        {steps.map(([key, label], i) => (
          <li key={key} className="flex items-center gap-3">
            <span className={"flex h-8 w-8 items-center justify-center rounded-full font-bold " + (i <= step ? "bg-brand-red text-white" : "bg-gray-200")}>{i + 1}</span>
            <span className={i <= step ? "font-bold" : "text-gray-500"}>{label}</span>
          </li>
        ))}
      </ol>
      <Link to="/perfil" className="btn-gold">Ver mi historial</Link>
    </div>
  );
}
