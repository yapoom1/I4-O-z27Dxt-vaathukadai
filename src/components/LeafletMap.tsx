"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, useMapEvents, useMap } from "react-leaflet";
import { Navigation } from "lucide-react";
import "leaflet/dist/leaflet.css";
import styles from "./MapLocationPicker.module.css";

interface LeafletMapProps {
  center: { lat: number; lng: number };
  onCenterChange: (center: { lat: number; lng: number }) => void;
  onIdle: (center: { lat: number; lng: number }) => void;
  isDragging: boolean;
  setIsDragging: (isDragging: boolean) => void;
  onLocateMe?: () => void;
}

// Custom hook to handle map events (pan, drag, zoom)
const MapEvents = ({ onCenterChange, onIdle, setIsDragging }: Omit<LeafletMapProps, "center" | "isDragging" | "onLocateMe">) => {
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
};

// Hook to smoothly update map center when center prop changes (e.g. search or geolocation)
const MapUpdater = ({ center }: { center: { lat: number; lng: number } }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center.lat && center.lng) {
      map.setView([center.lat, center.lng], map.getZoom() || 15, { animate: true });
    }
  }, [center, map]);
  return null;
};

// Custom on-map controls: Zoom (+ / -) and GPS locate button matching the screenshot
const MapControls = ({ onLocateMe }: { onLocateMe?: () => void }) => {
  const map = useMap();
  return (
    <div className={styles.mapControls}>
      {onLocateMe && (
        <button
          type="button"
          className={styles.gpsBtn}
          onClick={(e) => {
            e.stopPropagation();
            onLocateMe();
          }}
          title="Use current GPS location"
          aria-label="Locate me"
        >
          <Navigation size={17} />
        </button>
      )}
      <div className={styles.zoomGroup}>
        <button
          type="button"
          className={styles.zoomBtn}
          onClick={(e) => {
            e.stopPropagation();
            map.zoomIn();
          }}
          title="Zoom in"
          aria-label="Zoom in"
        >
          +
        </button>
        <div className={styles.zoomDivider} />
        <button
          type="button"
          className={styles.zoomBtn}
          onClick={(e) => {
            e.stopPropagation();
            map.zoomOut();
          }}
          title="Zoom out"
          aria-label="Zoom out"
        >
          −
        </button>
      </div>
    </div>
  );
};

const LeafletMap: React.FC<LeafletMapProps> = ({
  center,
  onCenterChange,
  onIdle,
  isDragging,
  setIsDragging,
  onLocateMe
}) => {
  return (
    <div className={styles.mapWrapper}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={15}
        scrollWheelZoom={true}
        style={{ width: "100%", height: "100%" }}
        zoomControl={false}
      >
        {/* Official OpenStreetMap Tiles: 100% Free, Open Source, No API Key, No Watermark */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          subdomains={["a", "b", "c"]}
          maxZoom={19}
        />
        <MapEvents onCenterChange={onCenterChange} onIdle={onIdle} setIsDragging={setIsDragging} />
        <MapUpdater center={center} />
        <MapControls onLocateMe={onLocateMe} />
      </MapContainer>

      {/* Center Marker with "Select this location" Tooltip & Red Pin */}
      <div className={`${styles.centerMarkerWrapper} ${isDragging ? styles.isDragging : ""}`}>
        <div className={styles.locationTooltip}>
          <span>Select this location</span>
          <div className={styles.tooltipArrow} />
        </div>
        <div className={styles.markerPin}>
          <svg
            className={styles.pinSvg}
            viewBox="0 0 36 50"
            width="34"
            height="46"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M18 0C8.05887 0 0 8.05887 0 18C0 31.5 18 50 18 50C18 50 36 31.5 36 18C36 8.05887 27.9411 0 18 0Z"
              fill="#EA4335"
            />
            <circle cx="18" cy="18" r="7" fill="#FFFFFF" />
          </svg>
          <div className={styles.pinShadow} />
        </div>
      </div>
    </div>
  );
};

export default LeafletMap;
