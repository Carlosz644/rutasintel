import api from "./axios";

export async function getRutasPorRepartidor(id_repartidor) {
  return (await api.get(`/rutas-repartidor/${id_repartidor}`)).data;
}
