import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { count, user, logout } = useCart();
  const nav = useNavigate();
  const links = [["/", "Inicio"], ["/establecimientos", "Establecimientos"]];
  if (user?.role === "cliente") links.push(["/perfil", "Mis pedidos"]);
  if (user?.role === "establecimiento") links.push(["/panel-establecimiento", "Mi establecimiento"]);
  if (user?.role === "admin") links.push(["/panel-admin", "Administración"]);
  const exit = () => { logout(); setOpen(false); nav("/"); };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 bg-brand-dark text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-2xl font-extrabold text-brand-gold">🔥 Miyagi Hot</Link>
          <nav className="hidden items-center gap-6 md:flex">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "text-brand-gold" : "hover:text-brand-orange")}>{label}</NavLink>
            ))}
            {(!user || user.role === "cliente") && <Link to="/carrito" className="btn-gold">🛒 Carrito ({count})</Link>}
            {user ? <button className="btn" onClick={exit}>Salir ({user.name.split(" ")[0]})</button> : <Link to="/acceso" className="btn">Ingresar</Link>}
          </nav>
          <button className="text-2xl md:hidden" aria-label="Menú" onClick={() => setOpen(!open)}>☰</button>
        </div>
        {open && (
          <nav className="flex flex-col gap-3 border-t border-white/10 px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
            {links.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
            {(!user || user.role === "cliente") && <Link to="/carrito">🛒 Carrito ({count})</Link>}
            {user ? <button className="text-left" onClick={exit}>Salir ({user.name.split(" ")[0]})</button> : <Link to="/acceso">Ingresar</Link>}
          </nav>
        )}
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6"><Outlet /></main>
      <footer className="bg-brand-dark py-4 text-center text-sm text-gray-300">
        Miyagi Hot · Proyecto académico — Gestión de Tecnologías de Información · UNAJ
      </footer>
    </div>
  );
}
