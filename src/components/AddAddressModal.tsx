"use client";

import React, { useState } from "react";
import { X, MapPin, Home, Briefcase, Tag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import styles from "./AddAddressModal.module.css";

interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddAddressModal({ isOpen, onClose }: AddAddressModalProps) {
  const { addAddress } = useCart();

  const [tag, setTag] = useState<"Home" | "Work" | "Other">("Home");
  const [customerName, setCustomerName] = useState("");
  const [flatStreet, setFlatStreet] = useState("");
  const [cityStatePin, setCityStatePin] = useState("");
  const [phone, setPhone] = useState("");
  const [isDefault, setIsDefault] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !flatStreet.trim() || !cityStatePin.trim() || !phone.trim()) {
      alert("Please fill in all address fields.");
      return;
    }

    addAddress({
      name: `${tag} - ${customerName}`,
      street: flatStreet,
      cityState: cityStatePin,
      country: "India",
      phone: phone,
      isDefault: isDefault,
    });

    // Reset & close
    setCustomerName("");
    setFlatStreet("");
    setCityStatePin("");
    setPhone("");
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerTitleRow}>
            <MapPin size={20} className={styles.pinIcon} />
            <h3 className={styles.title}>Add Delivery Address</h3>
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
          <div className={styles.inputField}>
            <label>Recipient Name</label>
            <input
              type="text"
              placeholder="e.g. Ramesh Kumar"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>

          <div className={styles.inputField}>
            <label>Flat / House No., Street, Area</label>
            <input
              type="text"
              placeholder="e.g. Door No. 42, 2nd Main Rd, Anna Nagar"
              value={flatStreet}
              onChange={(e) => setFlatStreet(e.target.value)}
              required
            />
          </div>

          <div className={styles.inputField}>
            <label>City, State & Pincode</label>
            <input
              type="text"
              placeholder="e.g. Chennai, Tamil Nadu 600040"
              value={cityStatePin}
              onChange={(e) => setCityStatePin(e.target.value)}
              required
            />
          </div>

          <div className={styles.inputField}>
            <label>Phone Number</label>
            <input
              type="tel"
              placeholder="e.g. +91 8300125550"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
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
            Save & Deliver Here
          </button>
        </form>
      </div>
    </div>
  );
}
