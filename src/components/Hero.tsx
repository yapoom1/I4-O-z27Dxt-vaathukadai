"use client";

import React, { useState } from "react";
import Image from "next/image";
import { MapPin, Search, ArrowRight, X } from "lucide-react";
import MapLocationPicker from "./MapLocationPicker";
import styles from "./Hero.module.css";

interface HeroProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onSelectCategory?: (id: string, name: string) => void;
}

export default function Hero({ searchQuery = "", onSearchChange, onSelectCategory }: HeroProps) {
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [pincode, setPincode] = useState("637001");
  const [deliveryArea, setDeliveryArea] = useState("Namakkal");
  const [pincodeMessage, setPincodeMessage] = useState("");

  // Load saved delivery preference
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const savedPin = localStorage.getItem("delivery_pincode");
      if (savedPin) {
        setPincode(savedPin);
      }
      const savedArea = localStorage.getItem("delivery_area");
      if (savedArea) {
        setDeliveryArea(savedArea);
      }
    }
  }, []);

  const scrollToGrid = () => {
    if (typeof window !== "undefined") {
      const el = document.getElementById("product-grid-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onSearchChange?.(val);
  };

  const handleClearSearch = () => {
    onSearchChange?.("");
  };

  const handleExploreDishes = () => {
    onSelectCategory?.("fry", "Fry");
    scrollToGrid();
  };

  const handleExploreGroceries = () => {
    onSelectCategory?.("fresh meat", "Fresh Meat");
    scrollToGrid();
  };

  const validateAndSetPincode = (inputPin: string) => {
    const clean = inputPin.replace(/\D/g, "").slice(0, 6);
    setPincode(clean);
    
    if (clean.length === 6) {
      if (clean.startsWith("637")) {
        setPincodeMessage(`✓ Delivering to Namakkal District (${clean})`);
        if (typeof window !== "undefined") {
          localStorage.setItem("delivery_pincode", clean);
        }
      } else {
        setPincodeMessage("Delivery is not available for this location");
      }
    } else {
      setPincodeMessage("Please enter a valid 6-digit pincode.");
    }
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    validateAndSetPincode(pincode);
  };

  const handleSelectArea = (pin: string) => {
    validateAndSetPincode(pin);
  };

  const handleSavePreference = () => {
    if (!pincode.startsWith("637") || pincode.length !== 6) {
      setPincodeMessage("Delivery is not available for this location");
      return;
    }
    if (typeof window !== "undefined") {
      localStorage.setItem("delivery_pincode", pincode);
    }
    setIsLocationModalOpen(false);
  };

  return (
    <div className={styles.heroContainer}>
      {/* Top Logo & Header */}
      <div className={styles.heroHeader}>
        <div className={styles.brandLogoGroup}>
          <div className={styles.logoCircle}>
            <Image
              src="/logo.png"
              alt="SDS Logo"
              width={46}
              height={46}
              className={styles.logoImage}
              priority
            />
          </div>
          <div className={styles.brandText}>
            <span className={styles.brandName}>SDS</span>
            <span className={styles.brandTagline}>The Taste of Tamilnadu • Authentic Traditional Foods</span>
          </div>
        </div>
      </div>

      {/* Dual Location & Search Bar */}
      <div className={styles.searchBarRow}>
        <div 
          className={styles.locationBox} 
          onClick={() => setIsLocationModalOpen(true)}
          style={{ cursor: "pointer" }}
          title="Change Delivery Location on Map"
        >
          <MapPin size={18} className={styles.locationIcon} />
          <span>Deliver to {deliveryArea} ({pincode || "637001"}) 📍</span>
        </div>
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search Duck Fry, Nattukozhi Gravy, Kudal, Biryani..."
            value={searchQuery}
            onChange={handleSearchInputChange}
            className={styles.searchInput}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className={styles.clearSearchBtn}
              aria-label="Clear search"
            >
              <X size={16} color="var(--text-secondary)" />
            </button>
          )}
        </div>
      </div>

      {/* Exploration Feature Cards */}
      <div className={styles.cardsGrid}>
        {/* Card 1: Traditional Food & Meats */}
        <div className={styles.exploreCard} onClick={handleExploreDishes}>
          <div className={styles.cardContent}>
            <h3 className={styles.cardTitle}>TRADITIONAL DISHES</h3>
            <p className={styles.cardSubtitle}>Duck Fry, Nattukozhi Gravy, Kudal & Biryani</p>
            <button className={styles.exploreButton} type="button">
              <span>Explore Dishes</span>
              <ArrowRight size={13} />
            </button>
          </div>
          <div className={styles.cardImageWrapper}>
            <Image
              src="/images/cat_fry.jpg"
              alt="Traditional Dishes"
              fill
              className={styles.cardImage}
              priority
            />
          </div>
        </div>

        {/* Card 2: Fresh Meats & Seafood */}
        <div className={styles.exploreCard} onClick={handleExploreGroceries}>
          <div className={styles.cardContent}>
            <h3 className={styles.cardTitle}>FRESH MEATS</h3>
            <p className={styles.cardSubtitle}>Country Chicken, Mutton & Raw Kudal</p>
            <button className={styles.exploreButton} type="button">
              <span>Explore Meats</span>
              <ArrowRight size={13} />
            </button>
          </div>
          <div className={styles.cardImageWrapper}>
            <Image
              src="/images/cat_fresh_meat.jpg"
              alt="Fresh Meats"
              fill
              className={styles.cardImage}
              priority
            />
          </div>
        </div>
      </div>

      {/* Map Location Picker Modal (Homepage 'Deliver to') */}
      {isLocationModalOpen && (
        <MapLocationPicker
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
          title="Select Delivery Location"
          buttonText="Use This Address"
          onSelect={(data) => {
            const rawPin = data.pincode || "";
            const cleanPin = rawPin.replace(/\D/g, "").slice(0, 6);
            const area = data.city || data.district || "Namakkal";

            if (cleanPin.length === 6 && cleanPin.startsWith("637")) {
              setPincode(cleanPin);
              setDeliveryArea(area);
              if (typeof window !== "undefined") {
                localStorage.setItem("delivery_pincode", cleanPin);
                localStorage.setItem("delivery_area", area);
                localStorage.setItem("delivery_full_address", data.address);
              }
              setIsLocationModalOpen(false);
            } else if (cleanPin.length === 6 && !cleanPin.startsWith("637")) {
              alert(
                `Delivery is currently only available for Namakkal District (pincodes starting with 637). Selected location (${cleanPin}) is outside our delivery zone.`
              );
            } else {
              // Default to Namakkal 637001
              setPincode("637001");
              setDeliveryArea(area);
              if (typeof window !== "undefined") {
                localStorage.setItem("delivery_pincode", "637001");
                localStorage.setItem("delivery_area", area);
                localStorage.setItem("delivery_full_address", data.address);
              }
              setIsLocationModalOpen(false);
            }
          }}
        />
      )}
    </div>
  );
}
