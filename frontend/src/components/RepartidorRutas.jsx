// RepartidoresRura.jsx

import { useEffect, useState } from "react";
import MapaRutas from "./MapaRutas";
import {
  obtenerRutaOptimizada,
  actualizarEstadoPunto,
} from "../api/rutas";

// 🎯 Estados visuales con colores
const ICONS = {
  pendiente: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
  en_camino: "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  entregado: "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
  fallido: "http://maps.google.com/mapfiles/ms/icons/purple-dot.png",
};

export default function RepartidorMapa({ idRuta }) {
  const [puntos, setPuntos] = useState([]);

  // ==============================
  // 🔵 Cargar ruta optimizada REAL
  // ==============================
  useEffect(() => {
    async function cargar() {
      const data = await obtenerRutaOptimizada(idRuta);
      setPuntos(data);
    }
    cargar();
  }, [idRuta]);

  // ==============================
  // 🟢 Marcar ENTREGADO y avanzar
  // ==============================
  async function avanzarAlSiguiente() {
    setPuntos(async (prev) => {
      const copy = [...prev];
      const idx = copy.findIndex((p) => p.estado === "en_camino");

      if (idx < 0) return prev;

      // marcar entregado en DB
      await actualizarEstadoPunto(copy[idx].id, "entregado");
      copy[idx].estado = "entregado";

      // siguiente en amarillo
      if (copy[idx + 1]) {
        await actualizarEstadoPunto(copy[idx + 1].id, "en_camino");
        copy[idx + 1].estado = "en_camino";
      }

      return [...copy];
    });
  }

  // ==============================
  // 🔴 Marcar FALLIDO y avanzar
  // ==============================
  async function marcarFallido() {
    setPuntos(async (prev) => {
      const copy = [...prev];
      const idx = copy.findIndex((p) => p.estado === "en_camino");

      if (idx < 0) return prev;

      await actualizarEstadoPunto(copy[idx].id, "fallido");
      copy[idx].estado = "fallido";

      if (copy[idx + 1]) {
        await actualizarEstadoPunto(copy[idx + 1].id, "en_camino");
        copy[idx + 1].estado = "en_camino";
      }

      return [...copy];
    });
  }

  // ==============================
  // ✔ Marcar estado manual
  // ==============================
  async function marcarEstado(nuevoEstado) {
    const idx = puntos.findIndex((p) => p.estado === "en_camino");
    if (idx < 0) return;

    await actualizarEstadoPunto(puntos[idx].id, nuevoEstado);

    const copy = [...puntos];
    copy[idx].estado = nuevoEstado;
    setPuntos(copy);
  }

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-bold">Ruta del Repartidor #{idRuta}</h2>

      {/* Botones de acción */}
      <div className="flex gap-4 flex-wrap">
        <button
          onClick={avanzarAlSiguiente}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          ✔ Entregado y avanzar
        </button>

        <button
          onClick={marcarFallido}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          ❌ Fallido y avanzar
        </button>

        <button
          onClick={() => marcarEstado("entregado")}
          className="bg-green-700 text-white px-4 py-2 rounded"
        >
          ✔️ Solo entregar
        </button>

        <button
          onClick={() => marcarEstado("fallido")}
          className="bg-red-700 text-white px-4 py-2 rounded"
        >
          ❌ Solo fallido
        </button>
      </div>

      {/* Mapa con puntos y ruta real */}
      <MapaRutas puntos={puntos} />
    </div>
  );
}
