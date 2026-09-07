"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { Search, Loader2, X, MapPin, Navigation, Compass } from "lucide-react";
import styles from "./MapLocationPicker.module.css";

// Dynamically import LeafletMap with SSR disabled to prevent window is undefined errors
const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => (
    <div
      className={styles.mapWrapper}
      style={{ display: "flex", justifyContent: "center", alignItems: "center", background: "#f8fafc" }}
    >
      <Loader2 className="animate-spin" size={28} color="#f95721" />
    </div>
  ),
});

export interface SelectedLocationData {
  address: string;
  latitude: number;
  longitude: number;
  placeId: string;
  pincode?: string;
  city?: string;
  district?: string;
  state?: string;
  street?: string;
}

interface MapLocationPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (data: SelectedLocationData) => void;
  initialPosition?: { lat: number; lng: number };
  title?: string;
  buttonText?: string;
}

// Namakkal coordinates as restaurant's primary service center
const NAMAKKAL_DEFAULT = { lat: 11.2189, lng: 78.1674 };
const SHARED_LOCATION_KEY = "sds_shared_location";

const getSavedLocation = (): { lat: number; lng: number; address?: string } | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SHARED_LOCATION_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return null;
};

const saveSharedLocation = (loc: { lat: number; lng: number; address?: string }) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SHARED_LOCATION_KEY, JSON.stringify(loc));
  } catch (e) {}
};

const MapLocationPicker: React.FC<MapLocationPickerProps> = ({
  isOpen,
  onClose,
  onSelect,
  initialPosition,
  title = "Add Delivery Address",
  buttonText = "Use This Address",
}) => {
  const [center, setCenter] = useState<{ lat: number; lng: number }>(() => {
    if (initialPosition && initialPosition.lat && initialPosition.lng) {
      return initialPosition;
    }
    const saved = getSavedLocation();
    if (saved && saved.lat && saved.lng) {
      return { lat: saved.lat, lng: saved.lng };
    }
    return NAMAKKAL_DEFAULT;
  });

  const [address, setAddress] = useState<string>("");
  const [structuredData, setStructuredData] = useState<Partial<SelectedLocationData>>({});
  const [placeId, setPlaceId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const searchDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Set initial position if provided or load shared user location across all 3 pages
  useEffect(() => {
    if (!isOpen) return;

    if (initialPosition && initialPosition.lat && initialPosition.lng) {
      setCenter(initialPosition);
      reverseGeocode(initialPosition.lat, initialPosition.lng);
    } else {
      const saved = getSavedLocation();
      if (saved && saved.lat && saved.lng) {
        setCenter({ lat: saved.lat, lng: saved.lng });
        if (saved.address) {
          setAddress(saved.address);
        }
        reverseGeocode(saved.lat, saved.lng);
      } else {
        setCenter(NAMAKKAL_DEFAULT);
        reverseGeocode(NAMAKKAL_DEFAULT.lat, NAMAKKAL_DEFAULT.lng);
      }
    }
  }, [initialPosition, isOpen]);

  // Reverse Geocoding with OpenStreetMap Nominatim
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      setIsGeocoding(true);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`
      );
      const data = await res.json();
      if (data && data.display_name) {
        const addrDetails = data.address || {};
        const pin = addrDetails.postcode || (data.display_name.match(/\b\d{6}\b/) ? data.display_name.match(/\b\d{6}\b/)[0] : "");
        const city = addrDetails.city || addrDetails.town || addrDetails.county || addrDetails.state_district || "Namakkal";
        const state = addrDetails.state || "Tamil Nadu";
        const road = addrDetails.road || addrDetails.suburb || addrDetails.neighbourhood || "";

        // Create clean formatted display string: e.g. "61st Street, Chennai, Tamil Nadu 600078, India"
        const parts = [
          road,
          city,
          state + (pin ? ` ${pin}` : ""),
          "India"
        ].filter(Boolean);
        const cleanDisplay = parts.join(", ") || data.display_name;

        setAddress(cleanDisplay);
        saveSharedLocation({ lat, lng, address: cleanDisplay });
        setPlaceId(data.place_id ? String(data.place_id) : `${lat.toFixed(5)},${lng.toFixed(5)}`);
        setStructuredData({
          pincode: pin,
          city: city,
          district: city,
          state: state,
          street: road || data.display_name.split(",")[0] || "",
        });
      } else {
        setAddress(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        setPlaceId(`${lat.toFixed(5)},${lng.toFixed(5)}`);
      }
    } catch (error) {
      console.warn("Reverse geocoding note:", error);
      setAddress(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      setPlaceId(`${lat.toFixed(5)},${lng.toFixed(5)}`);
    } finally {
      setIsGeocoding(false);
    }
  };

  // Search places using Nominatim with debouncing & suggestions
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    if (!val.trim() || val.trim().length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    searchDebounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
            val
          )}&limit=5&countrycodes=in&addressdetails=1`
        );
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setSuggestions(data);
          setShowSuggestions(true);
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } catch (err) {
        console.warn("Search suggestion error:", err);
      } finally {
        setIsSearching(false);
      }
    }, 400);
  };

  // User selects an address suggestion
  const handleSelectSuggestion = (item: any) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    const newPos = { lat, lng };
    setCenter(newPos);
    setSearchQuery("");
    setShowSuggestions(false);
    setSuggestions([]);
    reverseGeocode(lat, lng);
  };

  // User presses Enter in search box
  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      e.preventDefault();
      setIsSearching(true);
      setShowSuggestions(false);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
            searchQuery
          )}&limit=1&countrycodes=in&addressdetails=1`
        );
        const data = await res.json();
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          setCenter({ lat, lng });
          setSearchQuery("");
          reverseGeocode(lat, lng);
        } else {
          alert("Location not found. Please try a more specific area or landmark in Namakkal.");
        }
      } catch (error) {
        console.warn("Search error:", error);
      } finally {
        setIsSearching(false);
      }
    }
  };

  // Map finishes dragging / panning
  const handleIdle = useCallback((newCenter: { lat: number; lng: number }) => {
    reverseGeocode(newCenter.lat, newCenter.lng);
  }, []);

  // GPS Locate me with fallback and shared synchronization across all pages
  const handleLocateMe = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);

    const onSuccess = (pos: GeolocationPosition) => {
      // Normalize to 5 decimal places (~1.1 meter accuracy) to prevent float drift between calls
      const lat = Math.round(pos.coords.latitude * 100000) / 100000;
      const lng = Math.round(pos.coords.longitude * 100000) / 100000;
      const newPos = { lat, lng };

      setCenter(newPos);
      saveSharedLocation(newPos);
      reverseGeocode(newPos.lat, newPos.lng);
      setIsLocating(false);
    };

    const onError = (err: GeolocationPositionError) => {
      // Retry with low accuracy (standard WiFi/IP location) if high accuracy timed out
      navigator.geolocation.getCurrentPosition(
        onSuccess,
        (secondErr) => {
          setIsLocating(false);
          if (secondErr.code === secondErr.PERMISSION_DENIED) {
            alert(
              "Location permission is blocked. Please allow location access in your browser (click the lock or settings icon next to the URL in your browser bar) so we can detect your current location."
            );
          } else {
            alert("Unable to detect your current location automatically. Please use the search bar or move the map pin.");
          }
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    };

    navigator.geolocation.getCurrentPosition(onSuccess, onError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000, // 5-minute cache so all 3 places return identical coordinates
    });
  };

  // User confirms address selection
  const handleConfirm = () => {
    if (!address || address === "Fetching address...") return;
    saveSharedLocation({ lat: center.lat, lng: center.lng, address });
    onSelect({
      address,
      latitude: center.lat,
      longitude: center.lng,
      placeId,
      pincode: structuredData.pincode,
      city: structuredData.city,
      district: structuredData.district,
      state: structuredData.state,
      street: structuredData.street,
    });
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {/* Search Bar matching screenshot */}
        <div className={styles.searchContainer} ref={searchContainerRef}>
          {isSearching ? (
            <Loader2 size={18} className={`${styles.searchIcon} animate-spin`} color="#f95721" />
          ) : (
            <Search size={18} className={styles.searchIcon} />
          )}
          <input
            className={styles.searchInput}
            placeholder="Search for area, landmark or address"
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyDown={handleKeyDown}
          />
          {searchQuery && (
            <button
              type="button"
              className={styles.clearSearchBtn}
              onClick={() => {
                setSearchQuery("");
                setSuggestions([]);
                setShowSuggestions(false);
              }}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}

          {/* Autocomplete suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <ul className={styles.suggestionsList}>
              {suggestions.map((item, idx) => (
                <li
                  key={item.place_id || idx}
                  className={styles.suggestionItem}
                  onClick={() => handleSelectSuggestion(item)}
                >
                  <MapPin size={16} className={styles.suggestionIcon} />
                  <span>{item.display_name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Dedicated Prominent "Use Current Location" Action Bar */}
        <button
          type="button"
          className={styles.currentLocationBar}
          onClick={handleLocateMe}
          disabled={isLocating}
        >
          {isLocating ? (
            <Loader2 size={16} className="animate-spin" color="#ea580c" />
          ) : (
            <Navigation size={16} color="#ea580c" />
          )}
          <span>{isLocating ? "Detecting current location..." : "📍 Use My Current Location"}</span>
        </button>

        {/* OpenStreetMap with Leaflet, CartoDB Tiles, Red Center Pin, and Custom Zoom Controls */}
        <LeafletMap
          center={center}
          onCenterChange={setCenter}
          onIdle={handleIdle}
          isDragging={isDragging}
          setIsDragging={setIsDragging}
          onLocateMe={handleLocateMe}
        />

        {/* Bottom Address Display & Orange Action Button matching screenshot */}
        <div className={styles.bottomSection}>
          <div className={styles.addressBlock}>
            <span className={styles.addressLabel}>Selected Address</span>
            <div className={styles.addressText}>
              {isGeocoding ? (
                <>
                  <Loader2 size={14} className="animate-spin" color="#f95721" />
                  <span>Updating address...</span>
                </>
              ) : (
                <span>{address || "Namakkal, Tamil Nadu 637001, India"}</span>
              )}
            </div>
          </div>

          <button
            type="button"
            className={styles.useAddressBtn}
            onClick={handleConfirm}
            disabled={isGeocoding || !address}
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapLocationPicker;
