"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, Plus, Minus, MapPin, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { useCart, Address } from "@/context/CartContext";
import AddAddressModal from "@/components/AddAddressModal";
import styles from "./CartSidebar.module.css";

export default function CartSidebar() {
  const router = useRouter();
  const {
    cartItems,
    isSidebarOpen,
    setSidebarOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    shippingCost,
    discountAmount,
    addresses,
    selectedAddressId,
    selectAddress,
    deleteAddress,
    isLoggedIn,
    setLoginModalOpen,
  } = useCart();

  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [addressToEdit, setAddressToEdit] = useState<Address | null>(null);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses.find((a) => a.isDefault) || addresses[0];

  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={`${styles.backdrop} ${isSidebarOpen ? styles.backdropVisible : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Slide-out Sidebar */}
      <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.header}>
          <button
            onClick={() => setSidebarOpen(false)}
            className={styles.closeButton}
            aria-label="Close cart"
          >
            <X size={20} className={styles.icon} />
          </button>
          <h2 className={styles.title}>Cart</h2>
          <div className={styles.headerSpacer} />
        </div>

        <div className={styles.content}>
          {cartItems.length > 0 ? (
            <>
              {/* Cart Items List */}
              <div className={styles.itemsList}>
                {cartItems.map((item) => (
                  <div key={`${item.id}-${item.size}-${item.color}`} className={styles.cartItem}>
                    {/* Image with dismiss badge */}
                    <div className={styles.imageContainer}>
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={90}
                        height={100}
                        className={styles.itemImage}
                        unoptimized
                      />
                      <button
                        onClick={() => removeFromCart(item.id, item.size, item.color)}
                        className={styles.removeButton}
                        aria-label="Remove item"
                      >
                        <X size={10} strokeWidth={3} className={styles.closeIcon} />
                      </button>
                    </div>

                    {/* Description Details */}
                    <div className={styles.itemInfo}>
                      <h3 className={styles.itemName}>
                        {item.name} {item.size && item.size !== "Standard" ? `(${item.size})` : ""}
                      </h3>
                      {item.subtitle && <p className={styles.itemSubtitle}>{item.subtitle}</p>}
                      <div style={{ display: "flex", gap: "8px", alignItems: "center", fontSize: "12px", color: "#666", marginTop: "2px" }}>
                        <span>Portion: <strong>{item.size}</strong></span>
                        <span>•</span>
                        <span>Price: <strong>{item.price}</strong></span>
                      </div>
                      
                      <div className={styles.priceRow} style={{ marginTop: "6px" }}>
                        <span className={styles.itemPrice}>
                          Total: ₹{((item.numericPrice || parseFloat(String(item.price).replace(/[^\d.]/g, "")) || 0) * item.quantity).toFixed(2)}
                        </span>
                        {/* Selector Controls */}
                        <div className={styles.quantityControls}>
                          <button
                            onClick={() => updateQuantity(item.id, item.size, item.color, item.quantity - 1)}
                            className={styles.qtyBtn}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={11} strokeWidth={3} />
                          </button>
                          <span className={styles.qtyText}>{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.size, item.color, item.quantity + 1)}
                            className={styles.qtyBtn}
                            aria-label="Increase quantity"
                          >
                            <Plus size={11} strokeWidth={3} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Shipping Address Section */}
              <div className={styles.addressSection}>
                <div className={styles.sectionHeader} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <MapPin size={18} color="#e63946" />
                    <h4 className={styles.sectionTitle} style={{ fontSize: "13px", fontWeight: 750, color: "var(--text-primary)", margin: 0 }}>Delivery Address</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isLoggedIn) {
                        setLoginModalOpen(true);
                        return;
                      }
                      setAddressToEdit(null);
                      setIsAddAddressOpen(true);
                    }}
                    style={{ background: "rgba(10,66,52,0.08)", color: "var(--accent)", padding: "5px 10px", borderRadius: "8px", border: "1px solid rgba(10,66,52,0.15)", fontSize: "12px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}
                  >
                    <Plus size={14} /> Add New
                  </button>
                </div>

                {addresses.length === 0 ? (
                  <div className={styles.noAddressBox} style={{ padding: "16px", borderRadius: "12px", border: "1px dashed rgba(0,0,0,0.15)", textAlign: "center" }}>
                    <p className={styles.noAddressText} style={{ fontSize: "12px", color: "var(--text-secondary)", margin: "0 0 8px 0" }}>No delivery address saved yet.</p>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isLoggedIn) {
                          setLoginModalOpen(true);
                          return;
                        }
                        setAddressToEdit(null);
                        setIsAddAddressOpen(true);
                      }}
                      style={{ background: "#E86024", color: "#fff", padding: "8px 16px", borderRadius: "8px", border: "none", fontSize: "12px", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" }}
                    >
                      <Plus size={14} /> Add New Address
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {addresses.map((addr) => {
                      const isSelected = addr.id === selectedAddress?.id;
                      return (
                        <div
                          key={addr.id}
                          onClick={() => selectAddress(addr.id)}
                          style={{
                            padding: "12px 14px",
                            borderRadius: "14px",
                            border: isSelected ? "2px solid var(--accent)" : "1px solid rgba(0,0,0,0.08)",
                            backgroundColor: isSelected ? "rgba(10,66,52,0.04)" : "var(--card-bg, #ffffff)",
                            cursor: "pointer",
                            transition: "all 0.2s ease"
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <span style={{ fontSize: "13px", fontWeight: 750, color: "var(--text-primary)" }}>{addr.name}</span>
                              {addr.isDefault && (
                                <span style={{ fontSize: "10px", fontWeight: 700, backgroundColor: "#e2e8f0", color: "#475569", padding: "2px 6px", borderRadius: "6px" }}>Default</span>
                              )}
                              {isSelected && (
                                <span style={{ fontSize: "10px", fontWeight: 800, backgroundColor: "var(--accent)", color: "#fff", padding: "2px 6px", borderRadius: "6px" }}>Selected</span>
                              )}
                            </div>
                            <div style={{ display: "flex", gap: "10px", alignItems: "center" }} onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => {
                                  setAddressToEdit(addr);
                                  setIsAddAddressOpen(true);
                                }}
                                style={{ display: "flex", alignItems: "center", gap: "3px", background: "none", border: "none", color: "var(--accent)", fontSize: "12px", fontWeight: 700, cursor: "pointer", padding: "2px" }}
                                title="Edit address"
                              >
                                <Pencil size={13} /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm("Are you sure you want to delete this address?")) {
                                    deleteAddress(addr.id);
                                  }
                                }}
                                style={{ display: "flex", alignItems: "center", gap: "3px", background: "none", border: "none", color: "#dc2626", fontSize: "12px", fontWeight: 600, cursor: "pointer", padding: "2px" }}
                                title="Delete address"
                              >
                                <Trash2 size={13} /> Delete
                              </button>
                            </div>
                          </div>
                          <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: "2px 0 0 0", lineHeight: 1.35 }}>{addr.street}</p>
                          {addr.cityState && (
                            <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: "2px 0 0 0", lineHeight: 1.35 }}>{addr.cityState}</p>
                          )}
                          {addr.phone && (
                            <p style={{ fontSize: "11.5px", color: "var(--text-primary)", margin: "4px 0 0 0", fontWeight: 600 }}>Phone: {addr.phone}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Breakdown pricing list */}
              <div className={styles.pricingSummary} style={{ marginTop: "14px" }}>
                 <div className={styles.summaryRow}>
                   <span>Item Subtotal:</span>
                   <span>₹{subtotal.toFixed(2)}</span>
                 </div>
                 {discountAmount > 0 && (
                   <div className={styles.summaryRow}>
                     <span>Discount:</span>
                     <span>-₹{discountAmount.toFixed(2)}</span>
                   </div>
                 )}
                <div className={styles.summaryRow}>
                  <span>Delivery Fee:</span>
                  <span>₹{shippingCost.toFixed(2)}</span>
                </div>
                <div className={`${styles.summaryRow} ${styles.totalRow}`}>
                  <span>Total Amount to Pay:</span>
                  <span>₹{totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <div className={styles.checkoutAction} style={{ marginTop: "16px" }}>
                <button 
                  className={styles.checkoutBtn} 
                  type="button" 
                  onClick={() => {
                    if (!isLoggedIn) {
                      setSidebarOpen(false);
                      setLoginModalOpen(true);
                      router.push("/login");
                    } else if (addresses.length === 0) {
                      setIsAddAddressOpen(true);
                    } else {
                      setSidebarOpen(false);
                      router.push("/checkout");
                    }
                  }}
                  style={{ padding: "15px", borderRadius: "16px", fontSize: "15px", fontWeight: 800, backgroundColor: "#E86024" }}
                >
                  Proceed to Checkout • ₹{totalAmount.toFixed(2)} →
                </button>
              </div>
            </>
          ) : (
            <div className={styles.emptyState}>
              <p>Your cart is empty</p>
            </div>
          )}
        </div>
      </aside>

      {/* Add / Edit Address Modal */}
      <AddAddressModal
        isOpen={isAddAddressOpen}
        onClose={() => {
          setIsAddAddressOpen(false);
          setAddressToEdit(null);
        }}
        onSuccess={() => {
          setSidebarOpen(false);
          router.push("/checkout");
        }}
        addressToEdit={addressToEdit}
      />
    </>
  );
}
