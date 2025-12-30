// frontend/src/api/rutas.js
import api from "./axios";

// =============================================
// CRUD Rutas
// =============================================

// Obtener todas las rutas
export async function getRutas() {
  return (await api.get("/rutas/")).data;
}

// Crear ruta
export async function createRuta(data) {
  return (await api.post("/rutas/", data)).data;
}

// Actualizar ruta
export async function updateRuta(id_ruta, data) {
  return (await api.put(`/rutas/${id_ruta}`, data)).data;
}

// Eliminar ruta
export async function deleteRuta(id_ruta) {
  return (await api.delete(`/rutas/${id_ruta}`)).data;
}

// Optimización simple
export async function optimizarRuta(data) {
  return (await api.post("/rutas/optimizar", data)).data;
}

// =============================================
// 🔵 OPTIMIZACIÓN IA Y RUTA OPTIMIZADA
// =============================================

// 1️⃣ Optimizar ruta con IA
export async function optimizeRouteIA(payload) {
  const { data } = await api.post("/rutas/optimizar-ia", payload);
  return data;
}

// 2️⃣ Guardar ruta optimizada en backend
export async function guardarRutaOptimizada(id_ruta, puntos) {
  const { data } = await api.post(
    `/rutas-optimizada/guardar/${id_ruta}`,
    puntos,
    {
      headers: { "Content-Type": "application/json" }
    }
  );
  return data;
}

// 3️⃣ Obtener ruta optimizada
export async function obtenerRutaOptimizada(id_ruta) {
  const { data } = await api.get(`/rutas-optimizada/obtener/${id_ruta}`);
  return data;
}

// 4️⃣ Actualizar estado de un punto
export async function actualizarEstadoPunto(id_punto, estado) {
  const { data } = await api.post(
    `/rutas-optimizada/estado/${id_punto}?estado=${estado}`
  );
  return data;
}
