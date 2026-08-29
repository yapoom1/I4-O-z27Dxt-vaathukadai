"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { useCart, Address } from "@/context/CartContext";
import { ChevronLeft, Plus, MapPin, Trash2, Pencil } from "lucide-react";
import styles from "./page.module.css";

export default function ShippingAddressesPage() {
  const router = useRouter();
  const {
    addresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setAddressAsDefault,
    isLoggedIn,
    setLoginModalOpen,
  } = useCart();
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [street, setStreet] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [country, setCountry] = useState("India");
  const [phone, setPhone] = useState("");
  const [isDefaultForm, setIsDefaultForm] = useState(false);

  const startEditing = (addr: Address) => {
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
    setEditingAddressId(addr.id);
    setName(addr.name || "");
    setStreet(addr.street || "");
    setAddressLine2(addr.addressLine2 || "");
    setDistrict(addr.district || "");
    setState(addr.state || "");
    setPincode(addr.pincode || "");
    setCountry(addr.country || "India");
    setPhone(addr.phone || "");
    setIsDefaultForm(addr.isDefault || false);
    setShowAddForm(true);
  };

  const resetForm = () => {
    setEditingAddressId(null);
    setName("");
    setStreet("");
    setAddressLine2("");
    setDistrict("");
    setState("");
    setPincode("");
    setCountry("India");
    setPhone("");
    setIsDefaultForm(false);
    setShowAddForm(false);
  };

  const handleAddOrUpdateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
    if (!name.trim()) {
      alert("Please fill in the Full Name / Label field.");
      return;
    }
    if (!phone.trim()) {
      alert("Please fill in the Phone Number field.");
      return;
    }
    if (!street.trim()) {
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

    const cityStateFormatted = `${district}, ${state} ${pincode}`.trim();

    if (editingAddressId) {
      updateAddress(editingAddressId, {
        name: name.trim(),
        street: street.trim(),
        addressLine2: addressLine2.trim(),
        district: district.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        cityState: cityStateFormatted,
        country: country.trim(),
        phone: phone.trim(),
        isDefault: isDefaultForm,
      });
    } else {
      addAddress({
        name: name.trim(),
        street: street.trim(),
        addressLine2: addressLine2.trim(),
        district: district.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        cityState: cityStateFormatted,
        country: country.trim(),
        phone: phone.trim(),
        isDefault: isDefaultForm,
      });
    }

    resetForm();
  };

  return (
    <MobileContainer>
      {/* Header bar */}
      <header className={styles.header}>
        <button
          onClick={() => router.back()}
          className={styles.iconButton}
          aria-label="Go back"
        >
          <ChevronLeft size={22} strokeWidth={1.8} className={styles.icon} />
        </button>
        <h2 className={styles.title}>Shipping Addresses</h2>
        <button
          onClick={() => {
            if (!isLoggedIn) {
              setLoginModalOpen(true);
              return;
            }
            if (showAddForm) {
              resetForm();
            } else {
              setEditingAddressId(null);
              resetForm();
              setShowAddForm(true);
            }
          }}
          className={`${styles.iconButton} ${showAddForm ? styles.iconButtonActive : ""}`}
          aria-label="Add new address"
        >
          <Plus size={22} strokeWidth={1.8} className={styles.icon} />
        </button>
      </header>

      <main className={styles.mainContent}>
        <div className={styles.responsiveWrapper}>
          
          {/* List of saved addresses */}
          <div className={styles.listCol}>
            <h3 className={styles.sectionTitle}>Saved Addresses</h3>
            <div className={styles.addressesList}>
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`${styles.addressCard} ${addr.isDefault ? styles.addressCardDefault : ""}`}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.headerLeft}>
                      <MapPin size={18} className={styles.pinIcon} />
                      <span className={styles.addressLabel}>{addr.name}</span>
                    </div>
                    {addr.isDefault ? (
                      <span className={styles.defaultBadge}>Default</span>
                    ) : (
                      <button
                        onClick={() => setAddressAsDefault(addr.id)}
                        className={styles.setDefaultBtn}
                        type="button"
                      >
                        Set Default
                      </button>
                    )}
                  </div>

                  <div className={styles.cardBody}>
                    <p className={styles.streetText}>{addr.street}</p>
                    <p className={styles.cityText}>{addr.cityState}, {addr.country}</p>
                    <p className={styles.phoneText}>Phone: {addr.phone}</p>
                  </div>

                  <div className={styles.cardFooter}>
                    <button
                      onClick={() => startEditing(addr)}
                      className={styles.setDefaultBtn}
                      style={{ textDecoration: "none", color: "var(--foreground)", display: "flex", alignItems: "center", gap: "4px" }}
                      type="button"
                    >
                      <Pencil size={15} /> Edit
                    </button>
                    <button
                      onClick={() => deleteAddress(addr.id)}
                      className={styles.deleteBtn}
                      type="button"
                      aria-label="Delete address"
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                </div>
              ))}
              
              {addresses.length === 0 && (
                <div className={styles.emptyState}>
                  <p>{isLoggedIn ? "No shipping addresses saved." : "Please sign in to view and manage your saved shipping addresses."}</p>
                  {!isLoggedIn && (
                    <button
                      type="button"
                      onClick={() => setLoginModalOpen(true)}
                      className={styles.saveBtn}
                      style={{ marginTop: "16px", padding: "0 24px", height: "40px" }}
                    >
                      Sign In / Register
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Add/Edit Address Form Block */}
          <div className={`${styles.formCol} ${showAddForm ? styles.formColOpen : ""}`}>
            <div className={styles.dragHandle} />
            <div className={styles.formCard}>
              <h3 className={styles.formTitle}>{editingAddressId ? "Edit Address" : "Add New Address"}</h3>
              <form onSubmit={handleAddOrUpdateAddress} className={styles.addressForm}>
                
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Full Name / Recipient Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={styles.textInput}
                    required
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Phone Number *</label>
                  <input
                    type="tel"
                    placeholder="e.g. +91 8300125550"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={styles.textInput}
                    required
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Flat / House No. / Street Address *</label>
                  <input
                    type="text"
                    placeholder="e.g. Door No 12, Main Road"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className={styles.textInput}
                    required
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Area / Landmark (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Near Bus Stand"
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    className={styles.textInput}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>City / District *</label>
                    <input
                      type="text"
                      placeholder="e.g. Namakkal"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className={styles.textInput}
                      required
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>State *</label>
                    <input
                      type="text"
                      placeholder="e.g. Tamil Nadu"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className={styles.textInput}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Pincode *</label>
                    <input
                      type="text"
                      placeholder="e.g. 637001"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className={styles.textInput}
                      required
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Country</label>
                    <input
                      type="text"
                      placeholder="e.g. India"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className={styles.textInput}
                    />
                  </div>
                </div>

                <div className={styles.checkboxGroup}>
                  <input
                    type="checkbox"
                    id="default-checkbox"
                    checked={isDefaultForm}
                    onChange={(e) => setIsDefaultForm(e.target.checked)}
                    className={styles.checkboxInput}
                  />
                  <label htmlFor="default-checkbox" className={styles.checkboxLabel}>
                    Set as default shipping address
                  </label>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button type="submit" className={styles.saveBtn} style={{ flex: 1 }}>
                    {editingAddressId ? "Update Address" : "Save Address"}
                  </button>
                  {editingAddressId && (
                    <button type="button" onClick={resetForm} className={styles.saveBtn} style={{ backgroundColor: "var(--input-bg)", color: "var(--text-primary)", width: "auto", padding: "0 16px" }}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Backdrop layer for mobile bottom sheet */}
          {showAddForm && (
            <div className={styles.backdrop} onClick={resetForm} />
          )}

        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
