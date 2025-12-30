//AdminVerRuta.jsx

import { useState } from "react";
import { obtenerRutaOptimizada } from "../api/rutas";
import { GoogleMap, Marker, Polyline, useJsApiLoader } from "@react-google-maps/api";

const ICONS = {
  pendiente: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
  en_camino: "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  entregado: "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
  fallido: "http://maps.google.com/mapfiles/ms/icons/purple-dot.png",
};

const CEDIS = {
  lat: Number(import.meta.env.VITE_CEDIS_LAT),
  lng: Number(import.meta.env.VITE_CEDIS_LNG),
};

export default function AdminVerRuta() {
  const [idRuta, setIdRuta] = useState("");
  const [puntos, setPuntos] = useState([]);
  const [camino, setCamino] = useState([]);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: ["places"],
  });

  const cargarRuta = async () => {
    if (!idRuta) {
      alert("Debes ingresar un ID de ruta");
      return;
    }

    const data = await obtenerRutaOptimizada(Number(idRuta));

    if (!data.length) {
      alert("Esta ruta no tiene puntos optimizados guardados");
      return;
    }

    setPuntos(
      data.map((p) => ({
        id: p.id,
        estado: p.estado,
        lat: Number(p.latitud),
        lng: Number(p.longitud),
      }))
    );

    trazarRutaCalles(data);
  };

  const trazarRutaCalles = (puntosData) => {
    if (!window.google) return;

    const directionsService = new window.google.maps.DirectionsService();

    const waypoints = puntosData.map((p) => ({
      location: { lat: Number(p.latitud), lng: Number(p.longitud) },
      stopover: true,
    }));

    directionsService.route(
      {
        origin: CEDIS,
        destination: CEDIS,
        waypoints,
        optimizeWaypoints: false,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === "OK") {
          setCamino(
            result.routes[0].overview_path.map((p) => ({
              lat: p.lat(),
              lng: p.lng(),
            }))
          );
        }
      }
    );
  };

  if (!isLoaded) return <p>Cargando mapa...</p>;

  // Validar si no hay puntos cargados
if (puntos.length === 0) {
  return (
    <div className="p-4 text-center text-red-500 font-semibold">
      ⚠ Esta ruta no tiene puntos optimizados guardados.
    </div>
  );
}


  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Ver Ruta Optimizada (Admin)</h1>

      {/* Input de ID */}
      <div className="mb-4">
        <label className="font-semibold">ID Ruta:</label>
        <input
          type="number"
          className="border p-2 ml-2 rounded"
          value={idRuta}
          onChange={(e) => setIdRuta(e.target.value)}
          placeholder="Ejemplo: 1"
        />
        <button
          onClick={cargarRuta}
          className="ml-3 bg-blue-600 text-white px-4 py-2 rounded"
        >
          Cargar Ruta
        </button>
      </div>

      {/* MAPA */}
      <div style={{ height: "500px", width: "100%" }}>
        <GoogleMap
          mapContainerStyle={{ width: "100%", height: "100%" }}
          center={CEDIS}
          zoom={12}
        >
          {/* Marcador del CEDIS */}
          <Marker
            position={CEDIS}
            icon={{ url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png" }}
            label={{ text: "C" }}
          />

          {/* Clientes */}
          {puntos.map((p, i) => (
            <Marker
              key={p.id}
              position={{ lat: p.lat, lng: p.lng }}
              icon={{ url: ICONS[p.estado] }}
              label={{ text: (i + 1).toString() }}
            />
          ))}

          {/* Ruta trazada */}
          {camino.length > 0 && (
            <Polyline
              path={camino}
              options={{
                strokeColor: "#FF0000",
                strokeOpacity: 0.9,
                strokeWeight: 5,
              }}
            />
          )}
        </GoogleMap>
      </div>
    </div>
  );
}
