import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import RequireRole from "./components/RequireRole.jsx";
import Home from "./pages/Home.jsx";
import Auth from "./pages/Auth.jsx";
import Restaurants from "./pages/Restaurants.jsx";
import RestaurantDetail from "./pages/RestaurantDetail.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Tracking from "./pages/Tracking.jsx";
import Profile from "./pages/Profile.jsx";
import OwnerPanel from "./pages/OwnerPanel.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/acceso" element={<Auth />} />
        <Route path="/establecimientos" element={<Restaurants />} />
        <Route path="/establecimiento/:rid" element={<RestaurantDetail />} />
        <Route path="/establecimiento/:rid/producto/:pid" element={<ProductDetail />} />
        <Route path="/carrito" element={<Cart />} />
        <Route path="/checkout" element={<RequireRole roles={["cliente"]}><Checkout /></RequireRole>} />
        <Route path="/seguimiento/:code" element={<RequireRole roles={["cliente", "admin"]}><Tracking /></RequireRole>} />
        <Route path="/perfil" element={<RequireRole roles={["cliente"]}><Profile /></RequireRole>} />
        <Route path="/panel-establecimiento" element={<RequireRole roles={["establecimiento"]}><OwnerPanel /></RequireRole>} />
        <Route path="/panel-admin" element={<RequireRole roles={["admin"]}><AdminPanel /></RequireRole>} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}
