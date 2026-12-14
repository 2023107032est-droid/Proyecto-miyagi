import { useState } from "react";
import { api, useFetch } from "../api.js";
import Status from "../components/Status.jsx";

export default function AdminPanel() {
  const users = useFetch("/admin/users");
  const rests = useFetch("/admin/restaurants");
  const [uf, setUf] = useState({ name: "", email: "", password: "", role: "cliente" });
  const [rf, setRf] = useState({ name: "", category: "", ownerId: "" });
  const [msg, setMsg] = useState("");

  const run = async (fn) => {
    setMsg("");
    try { await fn(); } catch (e) { setMsg(e.message); }
  };
  const addUser = (e) => { e.preventDefault(); run(async () => { await api("/admin/users", { method: "POST", body: uf }); setUf({ name: "", email: "", password: "", role: "cliente" }); users.reload(); }); };
  const delUser = (u) => window.confirm(`¿Eliminar a ${u.name}?`) && run(async () => { await api(`/admin/users/${u.id}`, { method: "DELETE" }); users.reload(); });
  const addRest = (e) => { e.preventDefault(); run(async () => { await api("/admin/restaurants", { method: "POST", body: rf }); setRf({ name: "", category: "", ownerId: "" }); rests.reload(); }); };
  const toggleRest = (r) => run(async () => { await api(`/admin/restaurants/${r.id}`, { method: "PATCH", body: { active: !r.active } }); rests.reload(); });
  const assign = (r, ownerId) => run(async () => { await api(`/admin/restaurants/${r.id}`, { method: "PATCH", body: { ownerId: ownerId || null } }); rests.reload(); });
  const owners = users.data?.filter((u) => u.role === "establecimiento") || [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Panel de administración</h1>
      {msg && <p className="rounded-lg bg-red-100 p-2 text-sm text-red-700">{msg}</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card overflow-x-auto">
          <h2 className="mb-3 text-xl font-bold">Usuarios</h2>
          <Status loading={users.loading && !users.data} error={users.error} />
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b"><th className="py-2">Nombre</th><th>Correo</th><th>Rol</th><th></th></tr></thead>
            <tbody>{users.data?.map((u) => (
              <tr key={u.id} className="border-b"><td className="py-2">{u.name}</td><td>{u.email}</td><td>{u.role}</td>
                <td><button className="text-brand-red" onClick={() => delUser(u)}>Eliminar</button></td></tr>
            ))}</tbody>
          </table>
          <form className="mt-4 grid gap-2 sm:grid-cols-2" onSubmit={addUser}>
            <input className="input" placeholder="Nombre" value={uf.name} onChange={(e) => setUf({ ...uf, name: e.target.value })} required />
            <input className="input" type="email" placeholder="Correo" value={uf.email} onChange={(e) => setUf({ ...uf, email: e.target.value })} required />
            <input className="input" type="password" minLength={8} placeholder="Contraseña (mín. 8)" value={uf.password} onChange={(e) => setUf({ ...uf, password: e.target.value })} required />
            <select className="input" value={uf.role} onChange={(e) => setUf({ ...uf, role: e.target.value })}>
              <option value="cliente">Cliente</option><option value="establecimiento">Establecimiento</option><option value="admin">Administrador</option>
            </select>
            <button className="btn sm:col-span-2">Crear usuario</button>
          </form>
        </section>
        <section className="card overflow-x-auto">
          <h2 className="mb-3 text-xl font-bold">Establecimientos afiliados</h2>
          <Status loading={rests.loading && !rests.data} error={rests.error} />
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b"><th className="py-2">Nombre</th><th>Dueño</th><th>Estado</th></tr></thead>
            <tbody>{rests.data?.map((r) => (
              <tr key={r.id} className="border-b"><td className="py-2">{r.emoji} {r.name}</td>
                <td><select className="input" value={r.owner_id || ""} onChange={(e) => assign(r, e.target.value)}>
                  <option value="">— sin asignar —</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select></td>
                <td><button className="underline" onClick={() => toggleRest(r)}>{r.active ? "Activo" : "Inactivo"}</button></td></tr>
            ))}</tbody>
          </table>
          <form className="mt-4 grid gap-2 sm:grid-cols-2" onSubmit={addRest}>
            <input className="input" placeholder="Nombre" value={rf.name} onChange={(e) => setRf({ ...rf, name: e.target.value })} required />
            <input className="input" placeholder="Categoría" value={rf.category} onChange={(e) => setRf({ ...rf, category: e.target.value })} required />
            <button className="btn sm:col-span-2">Registrar establecimiento</button>
          </form>
        </section>
      </div>
    </div>
  );
}
