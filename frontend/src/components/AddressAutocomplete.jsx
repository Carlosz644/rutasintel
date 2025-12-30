// AddressAutocomplete.jsx (Este componente ya estaba bien para el flujo de datos)

import { Autocomplete } from "@react-google-maps/api";
import { useState } from "react";

export default function AddressAutocomplete({ onSelect }) {
  const [autocomplete, setAutocomplete] = useState(null);
  const [inputValue, setInputValue] = useState(""); // Necesario para el input controlado

  const onLoad = (ac) => {
    setAutocomplete(ac);
  };

  const onPlaceChanged = () => {
    if (!autocomplete) return;
    
    // ... (El resto de la lógica de placeChanged)

    const place = autocomplete.getPlace();

    if (!place.geometry) {
      alert("Selecciona una dirección válida de la lista");
      return;
    }

    const direccion = place.formatted_address;
    const lat = place.geometry.location.lat();
    const lng = place.geometry.location.lng();

    onSelect({ direccion, lat, lng });
    setInputValue(direccion); // Actualiza el input con la dirección seleccionada
  };

  return (
    <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
      <input
        type="text"
        placeholder="Escribe una dirección"
        className="w-full border p-2 mb-2"
        value={inputValue} // Input controlado
        onChange={(e) => setInputValue(e.target.value)} // Permite escribir
      />
    </Autocomplete>
  );
}