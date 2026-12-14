import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

const home = { cliente: "/establecimientos", establecimiento: "/panel-establecimiento", admin: "/panel-admin" };

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login, register } = useCart();
  const nav = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const u = mode === "login" ? await login(form.email, form.password) : await register(form.name, form.email, form.password);
      nav(home[u.role] || "/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <form className="card space-y-3" onSubmit={submit}>
        <h1 className="text-2xl font-bold">{mode === "login" ? "Iniciar sesión" : "Crear cuenta de cliente"}</h1>
        {mode === "register" && <input className="input" placeholder="Nombre completo" value={form.name} onChange={set("name")} required />}
        <input className="input" type="email" placeholder="Correo electrónico" value={form.email} onChange={set("email")} required />
        <input className="input" type="password" placeholder="Contraseña (mínimo 8 caracteres)" minLength={mode === "register" ? 8 : undefined} value={form.password} onChange={set("password")} required />
        {error && <p className="rounded-lg bg-red-100 p-2 text-sm text-red-700">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Procesando…" : mode === "login" ? "Ingresar" : "Registrarme"}</button>
        <button type="button" className="w-full text-sm text-brand-red underline" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          {mode === "login" ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia sesión"}
        </button>
      </form>
    </div>
  );
}
