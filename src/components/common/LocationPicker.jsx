import React, { useState } from "react";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "300px",
  borderRadius: "10px",
  overflow: "hidden"
};

const LocationPicker = ({ onLocationSelect, defaultCenter }) => {
  const [marker, setMarker] = useState(defaultCenter);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_KEY,
    libraries: ["places"], // For search/autocomplete later
  });

  if (!isLoaded) return <p>Loading Map...</p>;

  const handleClick = (event) => {
    const lat = event.latLng.lat();
    const lng = event.latLng.lng();
    setMarker({ lat, lng });
    onLocationSelect({ lat, lng });
  };

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={marker}
      zoom={14}
      onClick={handleClick}
    >
      <Marker position={marker} />
    </GoogleMap>
  );
};

export default LocationPicker;
