"use client";

import React, { useState, useEffect } from "react";
import { X, MapPin, Home, Briefcase, Tag, Compass } from "lucide-react";
import { useCart, Address } from "@/context/CartContext";
import styles from "./AddAddressModal.module.css";
import MapLocationPicker, { SelectedLocationData } from "./MapLocationPicker";

interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  addressToEdit?: Address | null;
  onSuccess?: () => void;
}

export default function AddAddressModal({ isOpen, onClose, addressToEdit, onSuccess }: AddAddressModalProps) {
  const { addAddress, updateAddress, isLoggedIn, setLoginModalOpen, userProfile } = useCart();

  // Step 1: Map Picker, Step 2: Address Details Form
  const [step, setStep] = useState<"map" | "form">("map");

  const [tag, setTag] = useState<"Home" | "Work" | "Other">("Home");
  const [customerName, setCustomerName] = useState("");
  const [flatStreet, setFlatStreet] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [phone, setPhone] = useState("");
  const [isDefault, setIsDefault] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState<SelectedLocationData | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (addressToEdit) {
      // If editing an existing address, start directly in form mode
      setStep("form");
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
      if (addressToEdit.latitude && addressToEdit.longitude) {
        setSelectedLocation({
          address: addressToEdit.street || "",
          latitude: addressToEdit.latitude,
          longitude: addressToEdit.longitude,
          placeId: addressToEdit.placeId || "",
          pincode: addressToEdit.pincode,
          city: addressToEdit.district,
          state: addressToEdit.state,
        });
      }
    } else {
      // For new addresses, start on the map picker step matching the design
      setStep("map");
      setTag("Home");
      setCustomerName(userProfile?.name || "");
      setFlatStreet("");
      setAddressLine2("");
      setDistrict("Namakkal");
      setState("Tamil Nadu");
      setPincode("637001");
      setPhone(userProfile?.phone || "");
      setIsDefault(true);
      setSelectedLocation(null);
    }
  }, [addressToEdit, isOpen, userProfile]);

  if (!isOpen) return null;

  // Called when user clicks "Use This Address" on the map
  const handleMapSelect = (data: SelectedLocationData) => {
    setSelectedLocation(data);

    // Pre-fill form fields from map selection
    if (data.street) {
      setFlatStreet(data.street);
    } else if (data.address) {
      // Use first segment of address
      setFlatStreet(data.address.split(",")[0].trim());
    }

    if (data.city || data.district) {
      setDistrict(data.city || data.district || "Namakkal");
    } else {
      setDistrict("Namakkal");
    }

    if (data.state) {
      setState(data.state);
    } else {
      setState("Tamil Nadu");
    }

    if (data.pincode) {
      setPincode(data.pincode.replace(/\D/g, "").slice(0, 6));
    } else {
      const match = data.address.match(/\b\d{6}\b/);
      if (match) {
        setPincode(match[0]);
      } else {
        setPincode("637001");
      }
    }

    if (!customerName && userProfile?.name) {
      setCustomerName(userProfile.name);
    }
    if (!phone && userProfile?.phone) {
      setPhone(userProfile.phone);
    }

    // Move smoothly to form details step
    setStep("form");
  };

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
      alert("Please fill in the Flat / House No. / Street Address field.");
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
    if (cleanPin.length !== 6) {
      alert("Please enter a valid 6-digit pincode.");
      return;
    }
    if (!cleanPin.startsWith("637")) {
      const proceed = window.confirm(
        "Note: Santhiya Vaathu Kadai delivers primarily in Namakkal (pincodes starting with 637). Would you like to proceed with this delivery address?"
      );
      if (!proceed) return;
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

  // Step 1: Render Map Location Picker
  if (step === "map") {
    return (
      <MapLocationPicker
        isOpen={isOpen}
        onClose={onClose}
        title={addressToEdit ? "Edit Delivery Address" : "Add Delivery Address"}
        buttonText="Use This Address"
        initialPosition={
          selectedLocation
            ? { lat: selectedLocation.latitude, lng: selectedLocation.longitude }
            : undefined
        }
        onSelect={handleMapSelect}
      />
    );
  }

  // Step 2: Render Address Form with pre-filled details
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerTitleRow}>
            <MapPin size={20} className={styles.pinIcon} />
            <h3 className={styles.title}>{addressToEdit ? "Edit Delivery Address" : "Complete Address Details"}</h3>
          </div>
          <button onClick={onClose} className={styles.closeBtn} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Selected Map Location Bar with Change option */}
        {selectedLocation && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 14px",
              backgroundColor: "#fff7ed",
              borderRadius: "12px",
              border: "1px solid #fed7aa",
              marginBottom: "12px",
              gap: "8px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
              <Compass size={18} color="#ea580c" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: "12px", color: "#9a3412", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {selectedLocation.address}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStep("map")}
              style={{
                backgroundColor: "#f95721",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "5px 10px",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              Change on Map
            </button>
          </div>
        )}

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
              placeholder="e.g. Anna Nagar, Near Namakkal Fort"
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
            <label>Pincode (Namakkal: 637xxx) *</label>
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

          <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
            <button
              type="button"
              onClick={() => setStep("map")}
              style={{
                flex: 1,
                padding: "13px",
                borderRadius: "14px",
                border: "1.5px solid #e2e8f0",
                backgroundColor: "#f8fafc",
                color: "#334155",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Back to Map
            </button>
            <button
              type="submit"
              className={styles.saveBtn}
              style={{
                flex: 2,
                marginTop: 0,
                backgroundColor: "#f95721",
              }}
            >
              {addressToEdit ? "Update Address" : "Save & Deliver Here"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
