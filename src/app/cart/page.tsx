"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Minus, X, ChevronLeft, ShoppingBag, Loader2, MapPin, CreditCard, Banknote, Smartphone, CheckCircle2 } from "lucide-react";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { useCart } from "@/context/CartContext";
import { useMutation } from "@apollo/client/react";
import { CHECKOUT_CART } from "@/lib/queries";
import { saveOrderToLocalStorage } from "@/lib/orderHelper";
import AddAddressModal from "@/components/AddAddressModal";
import PaymentGatewayModal from "@/components/PaymentGatewayModal";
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
    applyCoupon,
    removeCoupon,
    addresses,
    selectedAddressId,
    selectAddress,
    clearCart,
    isLoggedIn,
    setLoginModalOpen,
  } = useCart();

  const [checkoutCart, { loading: checkoutLoading }] = useMutation<any>(CHECKOUT_CART);

  const [promoCode, setPromoCode] = useState("");
  const [isSelectingAddress, setIsSelectingAddress] = useState(false);
  const [paymentMode, setPaymentMode] = useState<"COD" | "UPI" | "CARD">("COD");
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [isPaymentGatewayOpen, setIsPaymentGatewayOpen] = useState(false);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses.find((a) => a.isDefault) || addresses[0];

  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

  const executeOrderCheckout = async (paymentInfo: { paymentMethod: string; paymentDetail: string }) => {
    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    saveOrderToLocalStorage({
      orderId,
      items: cartItems,
      subtotal,
      shippingCost,
      totalAmount,
      selectedAddress,
      paymentMethod: paymentInfo.paymentMethod,
      paymentDetail: paymentInfo.paymentDetail
    });

    try {
      await checkoutCart({ variables: { paymentMethod: paymentInfo.paymentMethod } });
    } catch (e: any) {
      console.warn("Backend checkout note:", e);
    }

    clearCart();
    router.push(`/order/${orderId}`);
  };

  const handleCheckout = () => {
    if (paymentMode === "COD") {
      executeOrderCheckout({
        paymentMethod: "Cash on Delivery (COD)",
        paymentDetail: "Pay on Delivery"
      });
    } else {
      setIsPaymentGatewayOpen(true);
    }
  };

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

            {/* Promo Code Input */}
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
                onClick={() => router.push("/coupons")}
              >
                View Available Coupons
              </button>
            </div>

            {/* Price Breakdowns */}
            <div className={styles.pricingSummary} style={{ marginTop: "16px" }}>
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

            {/* Action Checkout CTA */}
            <div className={styles.actionContainer} style={{ marginTop: "20px" }}>
              <button 
                className={styles.checkoutBtn} 
                type="button" 
                onClick={() => {
                  if (!isLoggedIn) {
                    setLoginModalOpen(true);
                    router.push("/login");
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

      <BottomNav />
    </MobileContainer>
  );
}
