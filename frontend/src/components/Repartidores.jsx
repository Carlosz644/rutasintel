// frontend/src/components/Repartidores.jsx
import { useEffect, useState } from "react";
import { getRepartidores } from "../api/repartidores";
import { getRutas } from "../api/rutas";
import RepartidorMapa from "./RepartidorMapa";

export default function Repartidores() {
  const [repartidores, setRepartidores] = useState([]);
  const [rutas, setRutas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [repartidorSeleccionado, setRepartidorSeleccionado] = useState(null);

  // Cargar repartidores y rutas en paralelo
  const loadData = async () => {
    try {
      const rep = await getRepartidores();
      const rutasBD = await getRutas();

      setRepartidores(rep);
      setRutas(rutasBD);
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <p>Cargando...</p>;

  // Cuando se selecciona un repartidor, mostrar su mapa
  if (repartidorSeleccionado) {
    const ruta = rutas.find(r => r.id_repartidor === repartidorSeleccionado.id_usuario);

    return (
      <div>
        <button
          className="bg-gray-700 text-white px-4 py-2 rounded mb-4"
          onClick={() => setRepartidorSeleccionado(null)}
        >
          ← Volver a la lista
        </button>

        <h1 className="text-2xl font-bold mb-4">
          Ruta del repartidor: {repartidorSeleccionado.nombre}
        </h1>

        {ruta ? (
          <RepartidorMapa id_ruta={ruta.id_ruta} />
        ) : (
          <p className="text-red-600">Este repartidor no tiene ruta asignada</p>
        )}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Repartidores</h1>

      <table className="border w-full">
        <thead>
          <tr>
            <th className="border px-2">ID</th>
            <th className="border px-2">Nombre</th>
            <th className="border px-2">Correo</th>
            <th className="border px-2">Ruta Asignada</th>
            <th className="border px-2">Acciones</th>
          </tr>
        </thead>

        <tbody>
          {repartidores.map((r) => {
            const rutaAsignada = rutas.find(rt => rt.id_repartidor === r.id_usuario);

            return (
              <tr key={r.id_usuario}>
                <td className="border px-2">{r.id_usuario}</td>
                <td className="border px-2">{r.nombre}</td>
                <td className="border px-2">{r.correo}</td>

                <td className="border px-2">
                  {rutaAsignada ? rutaAsignada.nombre_ruta : "Sin ruta"}
                </td>

                <td className="border px-2">
                  {rutaAsignada ? (
                    <button
                      className="bg-blue-600 text-white px-3 py-2 rounded"
                      onClick={() => setRepartidorSeleccionado(r)}
                    >
                      📍 Ver ruta
                    </button>
                  ) : (
                    <span className="text-gray-400">No asignado</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
