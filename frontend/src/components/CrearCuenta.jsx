import { useState } from "react";
import { crearUsuario } from "../api/users";

export default function CrearCuenta() {
  const [form, setForm] = useState({
    nombre: "",
    correo: "",      // ← CORREGIDO
    password: "",
    rol: "repartidor",
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setMensaje("");
    setError("");

    setLoading(true);
    try {
      const res = await crearUsuario(form);
      setMensaje("✅ Usuario creado correctamente");
      console.log(res.data);
    } catch (err) {
      console.error("ERROR CREANDO USUARIO:", err);
      // Manejar errores del backend
      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("❌ Error inesperado al crear usuario");
      }
    }
    setLoading(false);
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Crear Usuario</h1>

      {error && <p className="text-red-600">{String(error)}</p>}
      {mensaje && <p className="text-green-600">{mensaje}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label>Nombre</label>
          <input
            className="w-full border p-2 rounded"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Correo electrónico</label>
          <input
            type="email"
            className="w-full border p-2 rounded"
            name="correo"          // ← CORREGIDO
            value={form.correo}    // ← CORREGIDO
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Contraseña</label>
          <input
            type="password"
            className="w-full border p-2 rounded"
            name="password"
            value={form.password}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Rol</label>
          <select
            className="w-full border p-2 rounded"
            name="rol"
            value={form.rol}
            onChange={handleChange}
          >
            <option value="repartidor">Repartidor</option>
            <option value="admin">Administrador</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded text-white ${
            loading ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "Creando usuario..." : "Crear usuario"}
        </button>
      </form>
    </div>
  );
}
