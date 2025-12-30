//frontend/src/components/OptimizarRutaIA.jsx
import { useEffect, useState } from "react";
import { getClientes } from "../api/clientes";
import { optimizeRouteIA, guardarRutaOptimizada } from "../api/rutas";
import { GoogleMap, Marker, DirectionsRenderer } from "@react-google-maps/api";

// =======================
// ICONOS PERSONALIZADOS
// =======================
const ICON_CEDIS = {
  url:
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(`
      <svg width="40" height="55" viewBox="0 0 24 34" xmlns="http://www.w3.org/2000/svg">
        <path fill="#00A000" d="M12 0C5.4 0 0 5.4 0 12c0 9 12 22 12 22s12-13 12-22c0-6.6-5.4-12-12-12z"/>
        <text x="12" y="18" font-size="11" font-weight="bold" text-anchor="middle" fill="white">C</text>
      </svg>
    `),
  scaledSize: { width: 32, height: 48 },
};

const getClientIcon = (num) => ({
  url:
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(`
      <svg width="40" height="55" viewBox="0 0 24 34" xmlns="http://www.w3.org/2000/svg">
        <path fill="#FF0000" d="M12 0C5.4 0 0 5.4 0 12c0 9 12 22 12 22s12-13 12-22c0-6.6-5.4-12-12-12z"/>
        <text x="12" y="18" font-size="11" font-weight="bold" text-anchor="middle" fill="white">${num}</text>
      </svg>
    `),
  scaledSize: { width: 32, height: 48 },
});

// ===================================================
// COMPONENTE PRINCIPAL
// ===================================================
export default function OptimizarRutaIA() {
  const [clientes, setClientes] = useState([]);
  const [selectedClientes, setSelectedClientes] = useState([]);
  const [puntosMapa, setPuntosMapa] = useState([]);
  const [directions, setDirections] = useState(null);
  const [loading, setLoading] = useState(false);

  const [idRuta, setIdRuta] = useState("");

  useEffect(() => {
    getClientes().then(setClientes);
  }, []);

  // seleccionar cliente
  const toggleCliente = (id) => {
    setSelectedClientes((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  // ===========================================
  //  OPTIMIZAR RUTA IA
  // ===========================================
  const optimizar = async () => {
    if (!idRuta) {
      alert("Debes ingresar el ID de la ruta.");
      return;
    }

    if (selectedClientes.length < 2) {
      alert("Selecciona al menos 2 clientes.");
      return;
    }

    setLoading(true);

    // 1️⃣ Optimizar IA
    const data = await optimizeRouteIA({
      id_ruta: Number(idRuta),
      clientes: selectedClientes,
    });

    let ruta = data.ruta;

    // 🔥 Corrección: normalizamos los puntos
    const puntosLimpios = ruta.map((p) => ({
      lat: typeof p.lat === "function" ? p.lat() : p.lat,
      lng: typeof p.lng === "function" ? p.lng() : p.lng,
    }));

    // 2️⃣ Guardar en backend
    await guardarRutaOptimizada(Number(idRuta), puntosLimpios);

    // 3️⃣ Mostrar en mapa
    setPuntosMapa(puntosLimpios);

    // 4️⃣ Trazar ruta real por calles
    const directionsService = new google.maps.DirectionsService();

    directionsService.route(
      {
        origin: puntosLimpios[0],
        destination: puntosLimpios[puntosLimpios.length - 1],
        waypoints: puntosLimpios.slice(1, -1).map((p) => ({ location: p })),
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === "OK") {
          setDirections(result);
        }
      }
    );

    setLoading(false);
    alert("Ruta optimizada y guardada correctamente.");
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Optimizar Ruta con IA</h1>

      {/* ID de Ruta */}
      <div className="mb-4">
        <label className="font-semibold">ID de la Ruta:</label>
        <input
          type="number"
          className="border rounded p-2 ml-2"
          placeholder="Ejemplo: 3"
          value={idRuta}
          onChange={(e) => setIdRuta(e.target.value)}
        />
      </div>

      {/* Clientes */}
      <div className="mb-4 border p-3 rounded">
        <h2 className="text-lg font-semibold mb-2">Selecciona clientes</h2>

        {clientes.map((c) => (
          <label key={c.id_cliente} className="flex items-center gap-2 border-b py-2">
            <input
              type="checkbox"
              checked={selectedClientes.includes(c.id_cliente)}
              onChange={() => toggleCliente(c.id_cliente)}
            />
            {c.nombre} — {c.direccion}
          </label>
        ))}
      </div>

      <button
        onClick={optimizar}
        className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg"
      >
        {loading ? "Optimizando..." : "🚀 Optimizar Ruta con IA"}
      </button>

      {/* MAPA */}
      <div className="mt-6" style={{ height: "500px" }}>
        <GoogleMap
          mapContainerStyle={{ width: "100%", height: "100%" }}
          center={puntosMapa[0] || { lat: 21.8853, lng: -102.2916 }}
          zoom={13}
        >
          {/* Ruta por calles */}
          {directions && (
            <DirectionsRenderer
              directions={directions}
              options={{ suppressMarkers: true }}
            />
          )}

          {/* Marcador CEDIS */}
          {puntosMapa.length > 0 && (
            <Marker position={puntosMapa[0]} icon={ICON_CEDIS} />
          )}

          {/* Marcadores clientes */}
          {puntosMapa.slice(1).map((p, i) => (
            <Marker key={i} position={p} icon={getClientIcon(i + 1)} />
          ))}
        </GoogleMap>
      </div>
    </div>
  );
}
