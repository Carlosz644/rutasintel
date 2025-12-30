import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

// AGREGA EL TOKEN AUTOMÁTICAMENTE
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

//conexion con IA
export async function optimizarRuta(payload) {
  const response = await axios.post(`${API_URL}/start`, payload);
  return response.data;
}