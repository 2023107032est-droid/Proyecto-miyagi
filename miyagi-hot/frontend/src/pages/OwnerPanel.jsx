import { useEffect, useState } from "react";
import { api, useFetch } from "../api.js";
import { money } from "../data.js";
import Status from "../components/Status.jsx";

const action = { recibido: "Preparar ›", preparando: "Enviar ›", en_camino: "Entregado ›", entregado: "Entregado ✓" };

export default function OwnerPanel() {
  const rest = useFetch("/owner/restaurant");
  const ords = useFetch("/owner/orders");
  const [form, setForm] = useState({ name: "", desc: "", price: "", emoji: "🍽️" });
  const [msg, setMsg] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    const t = setInterval(ords.reload, 10000); // refresca pedidos entrantes
    return () => clearInterval(t);
  }, [ords.reload]);

  const run = async (fn) => {
    setMsg("");
    try { await fn(); } catch (e) { setMsg(e.message); }
  };
  const advance = (code) => run(async () => { await api(`/owner/orders/${code}/status`, { method: "PATCH" }); ords.reload(); });
  const toggle = (p) => run(async () => { await api(`/owner/products/${p.id}`, { method: "PATCH", body: { available: !p.available } }); rest.reload(); });
  const addProduct = (e) => {
    e.preventDefault();
    run(async () => {
      await api("/owner/products", { method: "POST", body: form });
      setForm({ name: "", desc: "", price: "", emoji: "🍽️" });
      rest.reload();
    });
  };

  if (!rest.data) return <Status loading={rest.loading} error={rest.error} />;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{rest.data.emoji} {rest.data.name}</h1>
      {msg && <p className="rounded-lg bg-red-100 p-2 text-sm text-red-700">{msg}</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 text-xl font-bold">Pedidos entrantes</h2>
          <Status loading={ords.loading && !ords.data} error={ords.error} />
          {ords.data?.length === 0 && <p className="text-gray-600">Aún no hay pedidos.</p>}
          <div className="space-y-3">
            {ords.data?.map((o) => (
              <div key={o.code} className="flex items-center justify-between gap-2 rounded-lg bg-orange-50 p-3">
                <div>
                  <p className="font-bold">{o.code} · {o.customer_name}</p>
                  <p className="text-sm text-gray-600">{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</p>
                  <p className="text-xs text-gray-500">{o.address} · {o.phone} · {money(o.total)}</p>
                </div>
                <button className="btn-gold" disabled={o.status === "entregado"} onClick={() => advance(o.code)}>{action[o.status]}</button>
              </div>
            ))}
          </div>
        </section>
        <section className="card overflow-x-auto">
          <h2 className="mb-3 text-xl font-bold">Gestión de productos</h2>
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b"><th className="py-2">Producto</th><th>Precio</th><th>Disponible</th></tr></thead>
            <tbody>
              {rest.data.products.map((p) => (
                <tr key={p.id} className="border-b">
                  <td className="py-2">{p.emoji} {p.name}</td><td>{money(p.price)}</td>
                  <td><button className="underline" onClick={() => toggle(p)}>{p.available ? "Sí (ocultar)" : "No (mostrar)"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <form className="mt-4 grid gap-2 sm:grid-cols-2" onSubmit={addProduct}>
            <input className="input" placeholder="Nombre" value={form.name} onChange={set("name")} required />
            <input className="input" type="number" step="0.01" min="0" placeholder="Precio" value={form.price} onChange={set("price")} required />
            <input className="input sm:col-span-2" placeholder="Descripción" value={form.desc} onChange={set("desc")} />
            <button className="btn sm:col-span-2">Agregar producto</button>
          </form>
        </section>
      </div>
    </div>
  );
}
