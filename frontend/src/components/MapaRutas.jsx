// frontend/src/components/MapaRutas.jsx
import { GoogleMap, Marker, Polyline, useJsApiLoader } from "@react-google-maps/api";
import { useState, useEffect } from "react";

const containerStyle = {
  width: "100%",
  height: "500px",
};

// ================================
// CEDIS desde el .env
// ================================
const CEDIS = {
  lat: Number(import.meta.env.VITE_CEDIS_LAT),
  lng: Number(import.meta.env.VITE_CEDIS_LNG),
};

// ================================
// 🎯 Iconos por estado
// ================================
const ICONS = {
  pendiente: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
  en_camino: "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  entregado: "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
  fallido: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",

};

export default function MapaRutas({ puntos = [] }) {
  const [map, setMap] = useState(null);
  const [rutaCalles, setRutaCalles] = useState([]);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: ["places"],
  });

  useEffect(() => {
    if (isLoaded && puntos.length > 0) {
      obtenerRutaCalles();
    }
  }, [isLoaded, puntos]);

  // ========================================
  // 🔵 Obtener ruta real por calles
  // ========================================
  const obtenerRutaCalles = async () => {
    if (!window.google || puntos.length === 0) return;

    const directionsService = new window.google.maps.DirectionsService();

    // CEDIS ➜ Punto1 ➜ ... ➜ PuntoN ➜ CEDIS
    const waypoints = puntos.map((p) => ({
      location: { lat: Number(p.latitud), lng: Number(p.longitud) },
      stopover: true,
    }));

    directionsService.route(
      {
        origin: CEDIS,
        destination: CEDIS,
        waypoints,
        travelMode: google.maps.TravelMode.DRIVING,
        optimizeWaypoints: false,
      },
      (result, status) => {
        if (status === "OK") {
          setRutaCalles(
            result.routes[0].overview_path.map((p) => ({
              lat: p.lat(),
              lng: p.lng(),
            }))
          );
        } else {
          console.error("Error Directions:", status);
        }
      }
    );
  };

  if (!isLoaded) return <p>Cargando mapa...</p>;

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={CEDIS}
      zoom={13}
      onLoad={(m) => setMap(m)}
    >
      {/* 🔵 CEDIS */}
      <Marker
        position={CEDIS}
        icon={{ url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png" }}
        label={{ text: "0" }}
      />

      {/* 🔴 Puntos con su estado */}
      {puntos.map((p, i) => (
        <Marker
          key={i}
          position={{ lat: Number(p.latitud), lng: Number(p.longitud) }}
          icon={{ url: ICONS[p.estado] || ICONS.pendiente }}
          label={{ text: (i + 1).toString() }}
        />
      ))}

      {/* 🟦 Ruta real por calles */}
      {rutaCalles.length > 0 && (
        <Polyline
          path={rutaCalles}
          options={{
            strokeColor: "#0000FF",
            strokeOpacity: 0.9,
            strokeWeight: 5,
          }}
        />
      )}
    </GoogleMap>
  );
}
