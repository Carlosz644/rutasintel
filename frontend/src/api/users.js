import api from "./api.js";

export const crearUsuario = async (data) => {
  const token = localStorage.getItem("token");

  return api.post("/usuarios/crear", data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
