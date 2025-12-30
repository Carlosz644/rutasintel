//Frontend/src/components/RutaOptimizar.jsx

import { useEffect, useState } from "react";
import { getClientes } from "../api/clientes";
import { optimizarRuta } from "../api/rutas";
import { GoogleMap, Marker, Polyline, useJsApiLoader } from "@react-google-maps/api";
import MapaRutas from "../components/MapaRutas";



export default function RutaOptimizar() {
  const [clientes, setClientes] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);

  // Google Maps loader
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  useEffect(() => {
    getClientes().then(setClientes);
  }, []);

  const toggleCliente = (id) => {
    if (seleccionados.includes(id)) {
      setSeleccionados(seleccionados.filter((c) => c !== id));
    } else {
      setSeleccionados([...seleccionados, id]);
    }
  };

  const handleOptimizar = async () => {
    if (seleccionados.length === 0) {
      alert("Selecciona al menos un cliente.");
      return;
    }

    setLoading(true);

    try {
      const data = await optimizarRuta({
        cliente_ids: seleccionados,
      });

      // Guardamos la ruta optimizada (coordenadas)
      setResultado(data.ruta_logica);
    } catch (err) {
      console.error(err);
      alert("Error optimizando la ruta");
    } finally {
      setLoading(false);
    }
  };

  // Centro del mapa
  const center = resultado && resultado.length > 0
    ? { lat: resultado[0].lat, lng: resultado[0].lng }
    : { lat: 21.8853, lng: -102.2916 }; // Default Aguascalientes

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Optimizar Ruta</h2>

      {/* LISTA DE CLIENTES */}
      <div className="bg-white border-2 border-black p-4 shadow mb-6">
        <h3 className="text-lg font-semibold mb-3">Selecciona clientes</h3>

        <div className="space-y-2 max-h-64 overflow-auto">
          {clientes.map((c) => (
            <label
              key={c.id_cliente}
              className="flex items-center gap-3 border-b py-2"
            >
              <input
                type="checkbox"
                checked={seleccionados.includes(c.id_cliente)}
                onChange={() => toggleCliente(c.id_cliente)}
              />
              <span>{c.nombre}</span>
            </label>
          ))}
        </div>
      </div>

      {/* BOTÓN OPTIMIZAR */}
      <button
        onClick={handleOptimizar}
        className="bg-black text-white px-4 py-2 mb-6"
        disabled={loading}
      >
        {loading ? "Calculando..." : "Optimizar Ruta"}
      </button>

      {/* RESULTADOS */}
      {resultado && (
        <div className="bg-white border-2 border-black p-6 shadow">
          <h3 className="text-lg font-semibold mb-4">
            Ruta optimizada (mapa y orden sugerido)
          </h3>

          {/* MAPA */}
          {isLoaded && (
            <GoogleMap
              mapContainerStyle={{ width: "100%", height: "400px" }}
              center={center}
              zoom={13}
            >
              {resultado.map((p, index) => (
                <Marker key={index} position={{ lat: p.lat, lng: p.lng }} />
              ))}

              <Polyline
                path={resultado.map((p) => ({ lat: p.lat, lng: p.lng }))}
                options={{ strokeColor: "#000", strokeWeight: 3 }}
              />
            </GoogleMap>
          )}
        </div>
      )}
    </div>
  );
}