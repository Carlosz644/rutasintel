// frontend/src/components/RepartidorMapa.jsx

// frontend/src/components/RepartidorMapa.jsx
import { useEffect, useState } from "react";
import MapaRutas from "./MapaRutas";
import {
  obtenerRutaOptimizada,
  actualizarEstadoPunto,
  getRutas,
} from "../api/rutas";

// 🎯 Iconos por estado (referencia)
const ICONS = {
  pendiente: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
  en_camino: "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  entregado: "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
  fallido: "http://maps.google.com/mapfiles/ms/icons/purple-dot.png",
};




export default function RepartidorMapa({ user }) {
  const [rutas, setRutas] = useState([]);
  const [rutaSeleccionada, setRutaSeleccionada] = useState(null);
  const [puntos, setPuntos] = useState([]);

  // ============================================================
  // 🔵 RECARGAR PUNTOS DESDE BACKEND (función correcta)
  // ============================================================
  async function recargarPuntos() {
    const data = await obtenerRutaOptimizada(rutaSeleccionada);

    const pts = data.map((p) => ({
      id: p.id,
      estado: p.estado,
      latitud: Number(p.latitud ?? p.lat),
      longitud: Number(p.longitud ?? p.lng),
    }));

    if (!pts.some((p) => p.estado === "en_camino") && pts.length > 0) {
      pts[0].estado = "en_camino";
    }

    setPuntos(pts);
  }

  // ============================================================
  // 🔵 1. Cargar TODAS las rutas disponibles
  // ============================================================
  useEffect(() => {
    getRutas().then((data) => setRutas(data || []));
  }, []);

  // ============================================================
  // 🔵 2. Cuando selecciona ruta → cargar puntos optimizados
  // ============================================================
  useEffect(() => {
    if (!rutaSeleccionada) return;
    recargarPuntos();
  }, [rutaSeleccionada]);

  // ============================================================
  // 🟡 3. Avanzar al siguiente punto
  // ============================================================
  async function avanzarAlSiguiente() {
    const currentIndex = puntos.findIndex((p) => p.estado === "en_camino");

    if (currentIndex === -1) {
      console.log("No hay punto en 'en_camino'. Ruta quizá terminada.");
      return;
    }

    const actual = puntos[currentIndex];
    const siguiente = puntos[currentIndex + 1];

    // Backend primero
    await actualizarEstadoPunto(actual.id, "entregado");

    if (siguiente) {
      await actualizarEstadoPunto(siguiente.id, "en_camino");
    }

    // Luego recargar desde backend
    await recargarPuntos();
  }

  // ============================================================
  // 🔴 4. Marcar FALLIDO y avanzar
  // ============================================================
  async function marcarFallido() {
    const currentIndex = puntos.findIndex((p) => p.estado === "en_camino");

    if (currentIndex === -1) {
      console.log("No hay punto en 'en_camino' para fallido.");
      return;
    }

    const actual = puntos[currentIndex];
    const siguiente = puntos[currentIndex + 1];

    await actualizarEstadoPunto(actual.id, "fallido");

    if (siguiente) {
      await actualizarEstadoPunto(siguiente.id, "en_camino");
    }

    await recargarPuntos();
  }

  // ============================================================
  // 🟢/🔴 5. Marcar estado manual (sin avanzar)
  // ============================================================
  async function marcarEstado(nuevoEstado) {
    const currentIndex = puntos.findIndex((p) => p.estado === "en_camino");

    if (currentIndex === -1) {
      console.log("No hay punto en 'en_camino' para marcar estado manual.");
      return;
    }

    await actualizarEstadoPunto(puntos[currentIndex].id, nuevoEstado);
    await recargarPuntos();
  }

  // ============================================================
  // 🟦 Vista 1: Selección de ruta
  // ============================================================
  if (!rutaSeleccionada) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">Selecciona una Ruta</h2>

        {rutas.length === 0 && <p>No hay rutas disponibles.</p>}

        <div className="space-y-3">
  {rutas.map((r) => (
    <button
      key={r.id_ruta}
      onClick={() => setRutaSeleccionada(r.id_ruta)}
      className="
        w-full flex justify-between items-center
        px-4 py-4
        bg-white 
        rounded-xl
        border border-gray-300
        shadow-sm
        hover:shadow-md
        hover:bg-gray-100
        transition-all
      "
    >
      <div className="text-left">
        <p className="text-lg font-semibold">{r.nombre_ruta}</p>
        <p className="text-sm text-gray-500">ID: {r.id_ruta}</p>
      </div>
      <span className="text-blue-600 font-semibold">Ver</span>
    </button>
  ))}
</div>

      </div>
    );
  }

  // ============================================================
  // 🟩 Vista 2: Mapa + botones de control
  // ============================================================
  return (
  <div className="p-6 space-y-4">

    <h2 className="text-2xl font-bold text-gray-900 mb-4">
      🛣️ Ruta Seleccionada — <span className="text-blue-600">ID {rutaSeleccionada}</span>
    </h2>

    {/* Botones */}
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-4">
      <div className="flex flex-wrap gap-3 justify-center">

        {/* ✔ Entregado y Avanzar */}
        <button
          onClick={avanzarAlSiguiente}
          className="
            bg-green-600 hover:bg-green-700 
            text-white font-semibold 
            px-6 py-2 
            rounded-lg shadow-sm 
            transition-all
          "
        >
          ✔ Entregado y Avanzar
        </button>

        <button
  onClick={marcarFallido}
  style={{
    backgroundColor: "#cc0000",   // 🔥 rojo intenso
    color: "white",
    padding: "0.5rem 1.5rem",
    borderRadius: "8px",
    fontWeight: "600",
    boxShadow: "0px 2px 4px rgba(0,0,0,0.2)",
    border: "1px solid #8b0000",
  }}
  className="transition-all hover:brightness-110 active:scale-95"
>
  ✖ Fallido y Avanzar
</button>


        {/* ✔ Solo Entregado */}
        <button
          onClick={() => marcarEstado('entregado')}
          className="
            bg-green-400 hover:bg-green-500
            text-black font-semibold
            px-6 py-2
            rounded-lg shadow-sm 
            transition-all
          "
        >
          ✔ Solo Entregado
        </button>

        {/* ✖ Solo Fallido (ROJO FUERTE) */}
        <button
          onClick={() => marcarEstado('fallido')}
          className="
            bg-red-500 hover:bg-red-600
            text-white font-semibold
            px-6 py-2
            rounded-lg shadow-sm 
            transition-all
          "
        >
          ✖ Solo Fallido
        </button>

      </div>
    </div>

    {/* Mapa */}
    <div className="bg-white rounded-xl border border-gray-300 shadow-md p-3">
      <MapaRutas puntos={puntos} />
    </div>

  </div>
);
}