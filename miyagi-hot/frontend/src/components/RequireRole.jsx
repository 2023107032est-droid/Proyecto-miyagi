import { Navigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export default function RequireRole({ roles, children }) {
  const { user } = useCart();
  if (!user) return <Navigate to="/acceso" replace />;
  if (!roles.includes(user.role)) return <p className="card">No tienes permiso para ver esta página.</p>;
  return children;
}
