"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Minus, X, ChevronLeft, ShoppingBag, MapPin } from "lucide-react";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { useCart } from "@/context/CartContext";
import AddAddressModal from "@/components/AddAddressModal";
import styles from "./page.module.css";

export default function MobileCartPage() {
  const router = useRouter();
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    subtotal,
    shippingCost,
    appliedCoupon,
    discountAmount,
    addresses,
    selectedAddress,
    isLoggedIn,
    setLoginModalOpen,
  } = useCart();

  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);

  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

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
        <h2 className={styles.title}>Cart</h2>
        <button className={styles.iconButton} aria-label="Cart Overview">
          <ShoppingBag size={22} strokeWidth={1.8} className={styles.icon} />
        </button>
      </header>

      <main className={styles.mainContent}>
        {cartItems.length > 0 ? (
          <>
            {/* Cart Items */}
            <div className={styles.itemsList}>
              {cartItems.map((item) => (
                <div key={`${item.id}-${item.size}-${item.color}`} className={styles.cartItem}>
                  {/* Image Container with Delete Overlay */}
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

                  {/* Details Info */}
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
                      {/* Quantity Controls */}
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

            {/* Delivery Address Card in Cart */}
            <div
              style={{
                marginTop: "16px",
                backgroundColor: "#fff",
                borderRadius: "16px",
                padding: "14px 16px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                border: "1px solid #f1f5f9",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: selectedAddress ? "8px" : "0",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "14px", color: "#1e293b" }}>
                  <MapPin size={18} color="#E86024" />
                  <span>Delivery Address</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!isLoggedIn) {
                      setLoginModalOpen(true);
                    } else {
                      setIsAddAddressOpen(true);
                    }
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#E86024",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  {selectedAddress ? "Change" : "+ Add Address"}
                </button>
              </div>

              {selectedAddress ? (
                <div>
                  <div style={{ fontSize: "13px", fontWeight: 700, color: "#334155" }}>
                    {selectedAddress.name} {selectedAddress.phone ? `(${selectedAddress.phone})` : ""}
                  </div>
                  <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px", lineHeight: "1.4" }}>
                    {[selectedAddress.street, selectedAddress.addressLine2, selectedAddress.cityState].filter(Boolean).join(", ")}
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => {
                    if (!isLoggedIn) {
                      setLoginModalOpen(true);
                    } else {
                      setIsAddAddressOpen(true);
                    }
                  }}
                  style={{
                    marginTop: "8px",
                    cursor: "pointer",
                    padding: "10px 12px",
                    backgroundColor: "#fff7ed",
                    borderRadius: "10px",
                    border: "1px dashed #fed7aa",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span style={{ fontSize: "12px", color: "#c2410c", fontWeight: 600 }}>
                    📍 Tap to set your delivery location
                  </span>
                  <span style={{ fontSize: "12px", color: "#E86024", fontWeight: 700 }}>Choose on Map →</span>
                </div>
              )}
            </div>

            {/* Price Breakdowns */}
            <div className={styles.pricingSummary} style={{ marginTop: "16px" }}>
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

            {/* Action Checkout CTA */}
            <div className={styles.actionContainer} style={{ marginTop: "20px" }}>
              <button 
                className={styles.checkoutBtn} 
                type="button" 
                onClick={() => {
                  if (!isLoggedIn) {
                    setLoginModalOpen(true);
                    router.push("/login");
                  } else if (addresses.length === 0) {
                    setIsAddAddressOpen(true);
                  } else {
                    router.push("/checkout");
                  }
                }}
                style={{ padding: "16px", borderRadius: "16px", fontSize: "16px", fontWeight: 800, backgroundColor: "#E86024" }}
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
      </main>

      <AddAddressModal
        isOpen={isAddAddressOpen}
        onClose={() => setIsAddAddressOpen(false)}
        onSuccess={() => {
          setIsAddAddressOpen(false);
        }}
      />

      <BottomNav />
    </MobileContainer>
  );
}
