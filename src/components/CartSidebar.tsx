"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, Plus, Minus, MapPin, CheckCircle2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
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
    appliedCoupon,
    discountAmount,
    applyCoupon,
    addresses,
    selectedAddressId,
    selectAddress,
    isLoggedIn,
    setLoginModalOpen,
  } = useCart();

  const [promoCode, setPromoCode] = useState("");
  const [isSelectingAddress, setIsSelectingAddress] = useState(false);
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses.find((a) => a.isDefault) || addresses[0];

  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await applyCoupon(promoCode);
    if (success) {
      alert(`Promo code ${promoCode.toUpperCase()} applied!`);
    } else {
      alert("Invalid code!");
    }
  };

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

              {/* Promo input field */}
              <form onSubmit={handleApplyPromo} className={styles.promoForm}>
                <input
                  type="text"
                  placeholder="Enter Discount code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className={styles.promoInput}
                />
                <button type="submit" className={styles.promoButton}>
                  Apply code
                </button>
              </form>

              <div className={styles.couponsLinkContainer}>
                <button
                  type="button"
                  className={styles.couponsLink}
                  onClick={() => {
                    setSidebarOpen(false);
                    router.push("/coupons");
                  }}
                >
                  View Available Coupons
                </button>
              </div>

              {/* Shipping Address Section (Swiggy Style) */}
              <div className={styles.addressSection}>
                <div className={styles.sectionHeader}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <MapPin size={18} color="#e63946" />
                    <h4 className={styles.sectionTitle}>Delivery Address</h4>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className={styles.addAddressLink}
                      onClick={() => setIsAddAddressOpen(true)}
                      style={{ background: "#fce8e9", color: "#e63946", padding: "4px 10px", borderRadius: "8px", border: "none", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
                    >
                      + Add New
                    </button>
                    {addresses.length > 0 && (
                      <button
                        type="button"
                        className={styles.changeAddressBtn}
                        onClick={() => setIsSelectingAddress(!isSelectingAddress)}
                      >
                        {isSelectingAddress ? "Cancel" : "Change"}
                      </button>
                    )}
                  </div>
                </div>

                {addresses.length === 0 ? (
                  <div className={styles.noAddressBox}>
                    <p className={styles.noAddressText}>No delivery address saved yet.</p>
                    <button
                      type="button"
                      className={styles.addAddressLink}
                      onClick={() => setIsAddAddressOpen(true)}
                    >
                      + Add New Address
                    </button>
                  </div>
                ) : (
                  <>
                    {selectedAddress && (
                      <div className={styles.selectedAddressCard}>
                        <div className={styles.selectedHeader}>
                          <span className={styles.selectedName}>{selectedAddress.name}</span>
                          {selectedAddress.isDefault && (
                            <span className={styles.miniBadge}>Default</span>
                          )}
                        </div>
                        <p className={styles.selectedStreet}>{selectedAddress.street}</p>
                        <p className={styles.selectedCity}>{selectedAddress.cityState}</p>
                        <p className={styles.selectedPhone} style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>Phone: {selectedAddress.phone}</p>
                      </div>
                    )}

                    {isSelectingAddress && (
                      <div className={styles.otherAddressesSection}>
                        <span className={styles.otherAddressesTitle}>Select Delivery Address:</span>
                        <div className={styles.addressSelectorList}>
                          {addresses.map((addr) => (
                            <div
                              key={addr.id}
                              className={`${styles.selectorCard}`}
                              onClick={() => {
                                selectAddress(addr.id);
                                setIsSelectingAddress(false);
                              }}
                              style={{ cursor: "pointer", border: addr.id === selectedAddress?.id ? "2px solid #e63946" : "1px solid #eee", padding: "12px", borderRadius: "12px", marginBottom: "8px", background: addr.id === selectedAddress?.id ? "#fff5f5" : "#fff" }}
                            >
                              <div className={styles.selectorHeader} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span className={styles.selectorName} style={{ fontWeight: 600 }}>{addr.name}</span>
                                {addr.id === selectedAddress?.id && <CheckCircle2 size={16} color="#e63946" />}
                              </div>
                              <p className={styles.selectorStreet} style={{ fontSize: "12px", color: "#555", marginTop: "2px" }}>{addr.street}</p>
                              <p className={styles.selectorCity} style={{ fontSize: "12px", color: "#777" }}>{addr.cityState}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Breakdown pricing list */}
              <div className={styles.pricingSummary} style={{ marginTop: "14px" }}>
                 <div className={styles.summaryRow}>
                   <span>Item Subtotal:</span>
                   <span>₹{subtotal.toFixed(2)}</span>
                 </div>
                 {appliedCoupon && (
                   <div className={styles.summaryRow}>
                     <span>Discount ({appliedCoupon}):</span>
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
                    setSidebarOpen(false);
                    if (!isLoggedIn) {
                      setLoginModalOpen(true);
                      router.push("/login");
                    } else {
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
    </>
  );
}
