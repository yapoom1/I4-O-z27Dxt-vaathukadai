"use client";

import React, { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./MapLocationPicker.module.css";

interface LeafletMapProps {
  center: { lat: number; lng: number };
  onCenterChange: (center: { lat: number; lng: number }) => void;
  onIdle: (center: { lat: number; lng: number }) => void;
  isDragging: boolean;
  setIsDragging: (isDragging: boolean) => void;
}

// Custom hook/component to handle map events
const MapEvents = ({ onCenterChange, onIdle, setIsDragging }: Omit<LeafletMapProps, "center" | "isDragging">) => {
  const map = useMapEvents({
    dragstart: () => {
      setIsDragging(true);
    },
    dragend: () => {
      setIsDragging(false);
      const newCenter = map.getCenter();
      onCenterChange({ lat: newCenter.lat, lng: newCenter.lng });
      onIdle({ lat: newCenter.lat, lng: newCenter.lng });
    },
    zoomend: () => {
      const newCenter = map.getCenter();
      onCenterChange({ lat: newCenter.lat, lng: newCenter.lng });
      onIdle({ lat: newCenter.lat, lng: newCenter.lng });
    }
  });
  return null;
}

// Hook to update map center from props
const MapUpdater = ({ center }: { center: { lat: number; lng: number } }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
}

const LeafletMap: React.FC<LeafletMapProps> = ({ center, onCenterChange, onIdle, isDragging, setIsDragging }) => {
  return (
    <div className={styles.mapWrapper}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={15}
        scrollWheelZoom={true}
        style={{ width: "100%", height: "100%" }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapEvents onCenterChange={onCenterChange} onIdle={onIdle} setIsDragging={setIsDragging} />
        <MapUpdater center={center} />
      </MapContainer>
      <div className={`${styles.pin} ${isDragging ? styles.isDragging : ""}`}></div>
    </div>
  );
};

export default LeafletMap;
