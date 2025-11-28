import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import api from "../api";
import { useParams } from "react-router-dom";

export default function LiveLocation() {
  const { id } = useParams();
  const [location, setLocation] = useState(null);
  const [member, setMember] = useState(null);

  useEffect(() => {
    (async () => {
      const res = await api.get(`/admin/live-location/${id}`);
      setLocation(res.data.lastLocation);
      setMember({ name: res.data.name, phone: res.data.phone });
    })();
    const iv = setInterval(async () => {
      const res = await api.get(`/admin/live-location/${id}`);
      setLocation(res.data.lastLocation);
    }, 8000); // poll every 8s
    return () => clearInterval(iv);
  }, [id]);

  if (!location) return <div>No location available</div>;

  const [lng, lat] = location.coordinates;

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Live Location - {member?.name}</h2>
      <div className="h-96">
        <MapContainer center={[lat, lng]} zoom={15} style={{ height: "100%", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={[lat, lng]}>
            <Popup>
              {member?.name} <br/> {member?.phone}
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );
}
