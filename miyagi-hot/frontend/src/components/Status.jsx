// Muestra carga / error de una petición a la API
export default function Status({ loading, error }) {
  if (loading) return <p className="text-gray-500">Cargando…</p>;
  if (error) return <p className="rounded-lg bg-red-100 p-3 text-red-700">{error}</p>;
  return null;
}
