"use client";

import React, { useState, useEffect } from "react";
import { X, MapPin, Home, Briefcase, Tag } from "lucide-react";
import { useCart, Address } from "@/context/CartContext";
import styles from "./AddAddressModal.module.css";
import MapLocationPicker from "./MapLocationPicker";

interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  addressToEdit?: Address | null;
  onSuccess?: () => void;
}

export default function AddAddressModal({ isOpen, onClose, addressToEdit, onSuccess }: AddAddressModalProps) {
  const { addAddress, updateAddress, isLoggedIn, setLoginModalOpen } = useCart();

  const [tag, setTag] = useState<"Home" | "Work" | "Other">("Home");
  const [customerName, setCustomerName] = useState("");
  const [flatStreet, setFlatStreet] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [phone, setPhone] = useState("");
  const [isDefault, setIsDefault] = useState(true);
  // New state for map picker
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{address:string; latitude:number; longitude:number; placeId:string} | null>(null);


  useEffect(() => {
    if (addressToEdit) {
      // Parse tag if available e.g. "Home - Customer"
      let namePart = addressToEdit.name || "";
      if (namePart.startsWith("Home - ")) {
        setTag("Home");
        namePart = namePart.replace("Home - ", "");
      } else if (namePart.startsWith("Work - ")) {
        setTag("Work");
        namePart = namePart.replace("Work - ", "");
      } else if (namePart.startsWith("Other - ")) {
        setTag("Other");
        namePart = namePart.replace("Other - ", "");
      }
      setCustomerName(namePart);
      setFlatStreet(addressToEdit.street || "");
      setAddressLine2(addressToEdit.addressLine2 || "");
      setDistrict(addressToEdit.district || "");
      setState(addressToEdit.state || "");
      setPincode(addressToEdit.pincode || "");
      setPhone(addressToEdit.phone || "");
      setIsDefault(addressToEdit.isDefault ?? false);
    } else {
      setTag("Home");
      setCustomerName("");
      setFlatStreet("");
      setAddressLine2("");
      setDistrict("");
      setState("");
      setPincode("");
      setPhone("");
      setIsDefault(true);
    }
  }, [addressToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      onClose();
      return;
    }
    if (!customerName.trim()) {
      alert("Please fill in the Recipient Name field.");
      return;
    }
    if (!phone.trim()) {
      alert("Please fill in the Phone Number field.");
      return;
    }
    if (!flatStreet.trim()) {
      alert("Please fill in the Street Address field.");
      return;
    }
    if (!district.trim()) {
      alert("Please fill in the City / District field.");
      return;
    }
    if (!state.trim()) {
      alert("Please fill in the State field.");
      return;
    }
    if (!pincode.trim()) {
      alert("Please fill in the Pincode field.");
      return;
    }

    const cleanPin = pincode.replace(/\D/g, "");
    if (cleanPin.length !== 6 || !cleanPin.startsWith("637")) {
      alert("Delivery is not available for this location");
      return;
    }

    const formattedName = customerName.includes(" - ") ? customerName.trim() : `${tag} - ${customerName.trim()}`;
    const cityStateFormatted = `${district.trim()}, ${state.trim()} ${pincode.trim()}`;

    if (addressToEdit) {
      updateAddress(addressToEdit.id, {
        name: formattedName,
        street: flatStreet.trim(),
        addressLine2: addressLine2.trim(),
        district: district.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        cityState: cityStateFormatted,
        country: addressToEdit.country || "India",
        phone: phone.trim(),
        isDefault: isDefault,
        latitude: selectedLocation?.latitude,
        longitude: selectedLocation?.longitude,
        placeId: selectedLocation?.placeId,
      });
    } else {
      addAddress({
        name: formattedName,
        street: flatStreet.trim(),
        addressLine2: addressLine2.trim(),
        district: district.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        cityState: cityStateFormatted,
        country: "India",
        phone: phone.trim(),
        isDefault: isDefault,
        latitude: selectedLocation?.latitude,
        longitude: selectedLocation?.longitude,
        placeId: selectedLocation?.placeId,
      });
    }

    // Reset & close
    setCustomerName("");
    setFlatStreet("");
    setAddressLine2("");
    setDistrict("");
    setState("");
    setPincode("");
    setPhone("");
    setSelectedLocation(null);
    onClose();
    if (onSuccess) {
      onSuccess();
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerTitleRow}>
            <MapPin size={20} className={styles.pinIcon} />
            <h3 className={styles.title}>{addressToEdit ? "Edit Delivery Address" : "Add Delivery Address"}</h3>
          </div>
          <button onClick={onClose} className={styles.closeBtn} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Address Tag Selector (Home/Work/Other) */}
        <div className={styles.tagGroup}>
          <button
            type="button"
            className={`${styles.tagBtn} ${tag === "Home" ? styles.tagBtnActive : ""}`}
            onClick={() => setTag("Home")}
          >
            <Home size={15} /> Home
          </button>
          <button
            type="button"
            className={`${styles.tagBtn} ${tag === "Work" ? styles.tagBtnActive : ""}`}
            onClick={() => setTag("Work")}
          >
            <Briefcase size={15} /> Work
          </button>
          <button
            type="button"
            className={`${styles.tagBtn} ${tag === "Other" ? styles.tagBtnActive : ""}`}
            onClick={() => setTag("Other")}
          >
            <Tag size={15} /> Other
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Button to open map picker */}
          <button type="button" className={styles.mapBtn} onClick={() => setShowMapPicker(true)}>
            Select on Map
          </button>
          {showMapPicker && (
            <MapLocationPicker
              isOpen={showMapPicker}
              onClose={() => setShowMapPicker(false)}
              onSelect={(data) => {
                setSelectedLocation(data);
                setFlatStreet(data.address);
                
                // Attempt to extract pincode (6 digits)
                const pinMatch = data.address.match(/\b\d{6}\b/);
                if (pinMatch) {
                  setPincode(pinMatch[0]);
                }
                
                // Attempt to extract state
                if (data.address.includes("Tamil Nadu")) {
                  setState("Tamil Nadu");
                }
                
                // Extract possible district/city
                if (data.address.includes("Chennai")) {
                  setDistrict("Chennai");
                }
                
                setShowMapPicker(false);
              }}
              initialPosition={selectedLocation ? { lat: selectedLocation.latitude, lng: selectedLocation.longitude } : undefined}
            />
          )}
          <div className={styles.inputField}>
            <label>Recipient Name *</label>
            <input
              type="text"
              placeholder="e.g. Ramesh Kumar"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>

          <div className={styles.inputField}>
            <label>Phone Number *</label>
            <input
              type="tel"
              placeholder="e.g. +91 8300125550"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className={styles.inputField}>
            <label>Flat / House No. / Street Address *</label>
            <input
              type="text"
              placeholder="e.g. Door No. 42, 2nd Main Rd"
              value={flatStreet}
              onChange={(e) => setFlatStreet(e.target.value)}
              required
            />
          </div>

          <div className={styles.inputField}>
            <label>Area / Landmark (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Anna Nagar, Near Park"
              value={addressLine2}
              onChange={(e) => setAddressLine2(e.target.value)}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div className={styles.inputField}>
              <label>City / District *</label>
              <input
                type="text"
                placeholder="e.g. Namakkal"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                required
              />
            </div>

            <div className={styles.inputField}>
              <label>State *</label>
              <input
                type="text"
                placeholder="e.g. Tamil Nadu"
                value={state}
                onChange={(e) => setState(e.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.inputField}>
            <label>Pincode *</label>
            <input
              type="text"
              placeholder="e.g. 637001"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              required
            />
          </div>

          <div className={styles.checkboxRow}>
            <input
              type="checkbox"
              id="is-default-check"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
            />
            <label htmlFor="is-default-check">Set as primary delivery address</label>
          </div>

          <button type="submit" className={styles.saveBtn}>
            {addressToEdit ? "Update Address" : "Save & Deliver Here"}
          </button>
        </form>
      </div>
    </div>
  );
}
