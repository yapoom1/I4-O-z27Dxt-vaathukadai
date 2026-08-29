"use client";

import React, { useState } from "react";
import Image from "next/image";
import { MapPin, Search, ArrowRight, X } from "lucide-react";
import styles from "./Hero.module.css";

interface HeroProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onSelectCategory?: (id: string, name: string) => void;
}

export default function Hero({ searchQuery = "", onSearchChange, onSelectCategory }: HeroProps) {
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [pincode, setPincode] = useState("637001");
  const [pincodeMessage, setPincodeMessage] = useState("");

  // Namakkal Service Areas
  const namakkalAreas = [
    { name: "Namakkal Town", pin: "637001" },
    { name: "Rasipuram", pin: "637408" },
    { name: "Tiruchengode", pin: "637211" },
    { name: "Paramathi Velur", pin: "637207" },
    { name: "Mohanur", pin: "637015" },
    { name: "Sendamangalam", pin: "637409" }
  ];

  // Load saved delivery preference
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const savedPin = localStorage.getItem("delivery_pincode");
      if (savedPin) {
        setPincode(savedPin);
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
    if (val.trim().length > 0) {
      scrollToGrid();
    }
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
          title="Change Delivery Location & Timing"
        >
          <MapPin size={18} className={styles.locationIcon} />
          <span>Deliver to Namakkal ({pincode || "637001"}) 📍</span>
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

      {/* Pincode & Delivery Slot Serviceability Modal */}
      {isLocationModalOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.6)", padding: "16px", backdropFilter: "blur(4px)" }}>
          <div style={{ backgroundColor: "var(--card-bg)", width: "100%", maxWidth: "440px", borderRadius: "20px", padding: "24px", border: "1px solid var(--input-bg)", boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <MapPin size={20} color="var(--accent-orange)" />
                <h3 style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>Delivery Location (Namakkal)</h3>
              </div>
              <button type="button" onClick={() => setIsLocationModalOpen(false)} style={{ border: "none", background: "none", cursor: "pointer", fontSize: "18px", color: "var(--text-secondary)" }}>✕</button>
            </div>

            <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: "0 0 16px 0", lineHeight: 1.4 }}>
              📍 SDS delivers authentic traditional foods exclusively within <strong>Namakkal District (637xxx)</strong>.
            </p>

            {/* Quick Area Selector Chips */}
            <div style={{ marginBottom: "16px" }}>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: "8px" }}>
                Select Namakkal Area:
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {namakkalAreas.map((area) => (
                  <button
                    key={area.pin}
                    type="button"
                    onClick={() => handleSelectArea(area.pin)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "16px",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                      border: pincode === area.pin ? "1.5px solid var(--accent)" : "1px solid var(--input-bg)",
                      backgroundColor: pincode === area.pin ? "rgba(10,66,52,0.08)" : "var(--input-bg)",
                      color: pincode === area.pin ? "var(--accent)" : "var(--text-primary)",
                      transition: "all 0.15s ease"
                    }}
                  >
                    {area.name} ({area.pin})
                  </button>
                ))}
              </div>
            </div>

            {/* Pincode Form */}
            <form onSubmit={handleCheckPincode} style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
              <input
                type="text"
                placeholder="Enter Namakkal Pincode (637xxx)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
                style={{ flex: 1, padding: "10px 14px", borderRadius: "12px", border: "1px solid var(--input-bg)", backgroundColor: "var(--input-bg)", fontSize: "14px", fontWeight: 700, outline: "none", color: "var(--text-primary)" }}
              />
              <button
                type="submit"
                style={{ padding: "10px 16px", borderRadius: "12px", backgroundColor: "var(--accent)", color: "#fff", border: "none", fontWeight: 750, fontSize: "13px", cursor: "pointer" }}
              >
                Verify
              </button>
            </form>

            {pincodeMessage && (
              <div style={{ fontSize: "12px", fontWeight: 700, color: pincodeMessage.startsWith("✓") ? "#16a34a" : "#dc2626", marginBottom: "16px", lineHeight: 1.4 }}>
                {pincodeMessage}
              </div>
            )}

            <button
              type="button"
              onClick={handleSavePreference}
              style={{ width: "100%", padding: "12px", borderRadius: "12px", backgroundColor: "#E86024", color: "#fff", border: "none", fontWeight: 800, fontSize: "14px", cursor: "pointer", marginTop: "4px" }}
            >
              Save Delivery Location
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
