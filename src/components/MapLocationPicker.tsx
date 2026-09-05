"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { Search, MapPin, Loader2, X, Navigation } from "lucide-react";
import styles from "./MapLocationPicker.module.css";

// Dynamically import the map component so Leaflet doesn't break SSR
const LeafletMap = dynamic(() => import("./LeafletMap"), { 
  ssr: false,
  loading: () => <div className={styles.mapWrapper} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}><Loader2 className="animate-spin text-gray-400" /></div>
});

interface MapLocationPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (data: {
    address: string;
    latitude: number;
    longitude: number;
    placeId: string;
  }) => void;
  initialPosition?: { lat: number; lng: number };
}

const MapLocationPicker: React.FC<MapLocationPickerProps> = ({ isOpen, onClose, onSelect, initialPosition }) => {
  const [center, setCenter] = useState<{ lat: number; lng: number }>(
    initialPosition || { lat: 13.0827, lng: 80.2707 } // default to Chennai
  );
  
  const [address, setAddress] = useState<string>("");
  const [placeId, setPlaceId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Get user location on mount if no initial position
  useEffect(() => {
    if (!initialPosition && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {}
      );
    }
  }, [initialPosition]);

  // Initial reverse geocode
  useEffect(() => {
    if (isOpen) {
      reverseGeocode(center.lat, center.lng);
    }
  }, [isOpen]); // Only run when opened

  // Nominatim Reverse Geocoding
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      setAddress("Fetching address...");
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      if (data && data.display_name) {
        setAddress(data.display_name);
        setPlaceId(data.place_id ? data.place_id.toString() : `${lat},${lng}`);
      } else {
        setAddress("Address not found");
      }
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      setAddress("Error fetching address");
    }
  };

  // Nominatim Forward Geocoding (Search)
  const handleSearch = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setIsSearching(true);
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(searchQuery)}&limit=1`);
        const data = await res.json();
        if (data && data.length > 0) {
          const newCenter = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
          setCenter(newCenter);
          setAddress(data[0].display_name);
          setPlaceId(data[0].place_id ? data[0].place_id.toString() : `${newCenter.lat},${newCenter.lng}`);
        } else {
          alert("Location not found. Try a different search term.");
        }
      } catch (error) {
        console.error("Search error:", error);
        alert("Error searching for location.");
      } finally {
        setIsSearching(false);
      }
    }
  };

  const handleIdle = useCallback((newCenter: { lat: number; lng: number }) => {
    reverseGeocode(newCenter.lat, newCenter.lng);
  }, []);

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        <div className={styles.searchContainer}>
          {isSearching ? <Loader2 size={18} className={`${styles.searchIcon} animate-spin`} /> : <Search size={18} className={styles.searchIcon} />}
          <input 
            className={styles.searchInput} 
            placeholder="Search for an area, street, or landmark..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>

        <LeafletMap 
          center={center} 
          onCenterChange={setCenter} 
          onIdle={handleIdle} 
          isDragging={isDragging}
          setIsDragging={setIsDragging}
        />

        <div className={styles.addressPreview}>
          <MapPin size={24} className={styles.mapPinIcon} />
          <span>{address || "Move the map to select a location"}</span>
        </div>

        <div className={styles.actions}>
          <button className={`${styles.btn} ${styles.useCurrentBtn}`} onClick={() => {
            if (navigator.geolocation) {
              setAddress("Locating...");
              navigator.geolocation.getCurrentPosition((pos) => {
                const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setCenter(newPos);
                reverseGeocode(newPos.lat, newPos.lng);
              }, () => {
                alert("Please allow location access in your browser.");
                setAddress(address);
              });
            }
          }}>
            <Navigation size={18} /> Current Location
          </button>
          
          <button 
            className={`${styles.btn} ${styles.confirmBtn}`}
            disabled={!address || address === "Fetching address..." || address === "Error fetching address"}
            onClick={() => {
              onSelect({
                address,
                latitude: center.lat,
                longitude: center.lng,
                placeId,
              });
              onClose();
            }}
          >
            Confirm Location
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapLocationPicker;
