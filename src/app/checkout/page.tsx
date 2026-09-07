"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, MapPin, ShieldCheck, CheckCircle2, Loader2, ArrowRight, Pencil, Trash2 } from "lucide-react";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { useCart, Address } from "@/context/CartContext";
import { useMutation } from "@apollo/client/react";
import { CHECKOUT_CART, INITIATE_CART_PAYMENT, RECORD_PAYMENT, VERIFY_CART_PAYMENT, CLEAR_CART, ADD_TO_CART } from "@/lib/queries";
import { saveOrderToLocalStorage } from "@/lib/orderHelper";
import { openRazorpayCheckout } from "@/lib/razorpay";
import AddAddressModal from "@/components/AddAddressModal";
import styles from "./page.module.css";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cartItems,
    subtotal,
    shippingCost,
    appliedCoupon,
    discountAmount,
    addresses,
    selectedAddressId,
    selectAddress,
    deleteAddress,
    clearCart,
    user,
    isLoggedIn,
    isAuthReady,
    setLoginModalOpen,
    isInitialized,
  } = useCart();

  // Guard: Redirect unauthenticated guest users to login only after auth state is ready
  React.useEffect(() => {
    if (!isAuthReady) return;
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!isLoggedIn && !token) {
      setLoginModalOpen(true);
      router.push("/login");
    }
  }, [isLoggedIn, isAuthReady, router, setLoginModalOpen]);

  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [addressToEdit, setAddressToEdit] = useState<Address | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Auto open Add Address modal if user has no saved address
  React.useEffect(() => {
    if (isLoggedIn && addresses.length === 0) {
      setIsAddAddressOpen(true);
    }
  }, [isLoggedIn, addresses.length]);

  const [checkoutCartMut] = useMutation<any>(CHECKOUT_CART);
  const [initiateCartPaymentMut] = useMutation<any>(INITIATE_CART_PAYMENT);
  const [verifyCartPaymentMut] = useMutation<any>(VERIFY_CART_PAYMENT);
  const [recordPaymentMut] = useMutation<any>(RECORD_PAYMENT);
  const [clearCartMut] = useMutation<any>(CLEAR_CART);
  const [addToCartPreSyncMut] = useMutation<any>(ADD_TO_CART);

  // UUID validation — backend requires valid UUID for productId
  const isValidUUID = (id: string) =>
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses.find((a) => a.isDefault) || addresses[0];

  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

  const handlePlaceOrder = async () => {
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      router.push("/login");
      return;
    }

    if (isProcessing) return; // Prevent double-clicking & duplicate requests
    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    // MANDATORY CHECK: Address must be added and valid before order placement or Razorpay
    if (!selectedAddress || addresses.length === 0) {
      alert("Please add a delivery address before placing your order.");
      setIsAddAddressOpen(true);
      return;
    }

    if (!selectedAddress.street?.trim() || !selectedAddress.phone?.trim()) {
      alert("Your delivery address is incomplete. Please add/edit your address.");
      setAddressToEdit(selectedAddress);
      setIsAddAddressOpen(true);
      return;
    }

    if (selectedAddress?.pincode) {
      const cleanPin = selectedAddress.pincode.replace(/\D/g, "");
      if (cleanPin.length === 6 && !cleanPin.startsWith("637")) {
        const proceed = window.confirm(
          "Note: Santhiya Vaathu Kadai delivers primarily in Namakkal (pincodes starting with 637). Would you like to proceed with this test address?"
        );
        if (!proceed) return;
      }
    }

    setIsProcessing(true);

    // Full Backend-Driven Razorpay Online Payment Integration with Graceful Test Fallback
    try {
      let key = "";
      let razorpayOrderId = "";
      // Use frontend-computed totalAmount as the default; will be overridden by
      // backend's authoritative amount if the backend successfully creates a
      // Razorpay order — this keeps the Razorpay order amount and the UI amount
      // in sync and prevents the "wrong amount" bug on reorder.
      let paymentAmount = totalAmount;
      let currency = "INR";
      let storeName = "SDS - The Taste of Tamilnadu";

      try {
        // ─── Cart Pre-Sync ──────────────────────────────────────────────────
        // Before initiating payment, clear the stale backend cart and re-add
        // all current localCart items that have valid UUID product IDs.
        // This ensures the backend cart exactly reflects what the user sees,
        // including items added via reorder from any past order (old or new).
        try {
          await clearCartMut();
          for (const item of cartItems) {
            const cleanId = item.id.replace(/-(quarter|half|full)$/, "");
            if (isValidUUID(cleanId)) {
              await addToCartPreSyncMut({ variables: { productId: cleanId, quantity: item.quantity } });
            }
          }
        } catch (syncErr) {
          console.warn("Cart pre-sync note:", syncErr);
        }
        // ───────────────────────────────────────────────────────────────────

        const res = await initiateCartPaymentMut();
        const initData = res?.data?.initiateCartPayment;
        if (initData && initData.key) {
          key = initData.key;
          currency = initData.currency || currency;
          storeName = initData.name || storeName;
          // ── Mismatch Check ────────────────────────────────────────────────
          // Compare backend cart total with frontend total.
          // If they match (within ₹1 rounding), use backend razorpayOrderId
          // so the Razorpay order is authoritative.
          // If they differ (e.g. slug items that couldn't sync), skip orderId
          // so Razorpay uses our frontend amount directly — no wrong amount.
          if (typeof initData.amount === "number" && initData.amount > 0) {
            const backendRupees = initData.amount / 100;
            const diff = Math.abs(backendRupees - totalAmount);
            if (diff < 1) {
              // ✅ Amounts match — use backend orderId and amount
              razorpayOrderId = initData.orderId;
              paymentAmount = backendRupees;
            } else {
              // ⚠️ Mismatch — skip orderId, use frontend amount
              // (Razorpay will charge our amount, not the stale backend total)
              console.warn(`Cart mismatch: backend ₹${backendRupees} vs frontend ₹${totalAmount}. Using frontend amount.`);
              paymentAmount = totalAmount;
            }
          }
        }
      } catch (backendErr: any) {
        console.warn("Backend Razorpay initiation note:", backendErr);
      }

      // If backend key is not returned or backend credentials fail authentication, use test key
      const testKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_1DP5mmOlF5G5ag";
      const finalKey = key || testKey;

      await openRazorpayCheckout({
        key: finalKey,
        razorpayOrderId: razorpayOrderId || undefined,
        amount: Math.round(paymentAmount * 100),
        currency: currency,
        name: storeName,
        customerName: selectedAddress?.name || user?.name || "Customer",
        customerPhone: selectedAddress?.phone || user?.phone || "+918300125550",
        customerEmail: user?.email || "sandhiyaduckshop@gmail.com",
        onSuccess: async (rzpRes) => {
          let finalOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

          try {
            if (rzpRes.razorpay_signature && razorpayOrderId) {
              const verifyRes = await verifyCartPaymentMut({
                variables: {
                  paymentId: rzpRes.razorpay_payment_id,
                  signature: rzpRes.razorpay_signature,
                  razorpayOrderId: rzpRes.razorpay_order_id || razorpayOrderId
                }
              });
              if (verifyRes?.data?.verifyCartPayment?.id) {
                finalOrderId = verifyRes.data.verifyCartPayment.id;
              }
            }

            // Execute record payment mutation only if finalOrderId is a valid UUID
            const isUuid = typeof finalOrderId === "string" && /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(finalOrderId);
            if (isUuid) {
              await recordPaymentMut({
                variables: {
                  orderId: finalOrderId,
                  amount: paymentAmount,
                  paymentMethod: "Razorpay",
                  transactionReference: rzpRes.razorpay_payment_id,
                  status: "SUCCESS"
                }
              });
            }

            const checkoutRes = await checkoutCartMut({ variables: { paymentMethod: "Razorpay Online Payment" } });
            if (checkoutRes?.data?.checkoutCart?.id) {
              finalOrderId = checkoutRes.data.checkoutCart.id;
            }
          } catch (e) {
            console.warn("Backend payment verification note:", e);
          }

          saveOrderToLocalStorage({
            orderId: finalOrderId,
            items: cartItems,
            subtotal,
            shippingCost,
            totalAmount,
            selectedAddress,
            paymentMethod: "Razorpay Online Payment",
            paymentDetail: `Razorpay Ref ID: ${rzpRes.razorpay_payment_id}`
          });

          setIsProcessing(false);
          clearCart();
          router.push(`/order/${finalOrderId}`);
        },
        onDismiss: () => {
          setIsProcessing(false);
        }
      });
    } catch (err: any) {
      console.warn("Razorpay launch note:", err);
      alert("Unable to launch payment gateway. Please check your connection and try again.");
      setIsProcessing(false);
    }
  };

  if (!isInitialized) {
    return (
      <MobileContainer>
        <header className={styles.header}>
          <button onClick={() => router.push("/cart")} className={styles.iconButton}>
            <ChevronLeft size={22} />
          </button>
          <h2 className={styles.title}>Checkout</h2>
          <div style={{ width: 36 }} />
        </header>
        <main className={styles.mainContent} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <Loader2 size={32} style={{ animation: "spin 1s linear infinite", color: "#E86024" }} />
          <p style={{ marginTop: 12, fontSize: "14px", color: "var(--text-secondary)" }}>Loading checkout...</p>
        </main>
        <BottomNav />
      </MobileContainer>
    );
  }

  if (cartItems.length === 0) {
    return (
      <MobileContainer>
        <header className={styles.header}>
          <button onClick={() => router.push("/cart")} className={styles.iconButton}>
            <ChevronLeft size={22} />
          </button>
          <h2 className={styles.title}>Checkout</h2>
          <div style={{ width: 36 }} />
        </header>
        <main className={styles.mainContent} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <h3>Your cart is empty</h3>
          <button className={styles.btnAction} onClick={() => router.push("/products")} style={{ marginTop: 12, padding: "10px 20px" }}>
            Explore Foods
          </button>
        </main>
        <BottomNav />
      </MobileContainer>
    );
  }

  return (
    <MobileContainer>
      {/* Header bar */}
      <header className={styles.header}>
        <button onClick={() => router.push("/cart")} className={styles.iconButton} aria-label="Back to Cart">
          <ChevronLeft size={22} />
        </button>
        <h2 className={styles.title}>Checkout</h2>
        <div style={{ width: 36 }} />
      </header>

      <main className={styles.mainContent}>
        <div className={styles.checkoutGrid}>
          {/* Left Column: Address, Items & Payment Options */}
          <div>
            {/* Delivery Address Section */}
            <div className={styles.sectionCard} style={addresses.length === 0 ? { border: "1.5px solid #E86024" } : undefined}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  <MapPin size={18} color="#E86024" /> Delivery Address {addresses.length === 0 && <span style={{ color: "#E86024", fontSize: "11px", fontWeight: 700, marginLeft: "4px" }}>(Required)</span>}
                </span>
                <button className={styles.btnAction} onClick={() => { setAddressToEdit(null); setIsAddAddressOpen(true); }}>
                  + Add New
                </button>
              </div>

              {addresses.length === 0 ? (
                <div style={{ padding: "20px 16px", borderRadius: "12px", border: "1.5px dashed #E86024", textAlign: "center", backgroundColor: "rgba(232, 96, 36, 0.04)" }}>
                  <div style={{ color: "#E86024", fontWeight: 700, fontSize: "14px", marginBottom: "4px" }}>
                    ⚠️ Delivery Address Required
                  </div>
                  <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: "0 0 12px 0" }}>
                    You must enter a delivery address before checkout and order placement.
                  </p>
                  <button
                    type="button"
                    onClick={() => { setAddressToEdit(null); setIsAddAddressOpen(true); }}
                    style={{ background: "#E86024", color: "#fff", padding: "9px 18px", borderRadius: "8px", border: "none", fontSize: "12px", fontWeight: 700, cursor: "pointer", boxShadow: "0 2px 8px rgba(232, 96, 36, 0.25)" }}
                  >
                    + Add Delivery Address Now
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                  {addresses.map((addr) => {
                    const isSelected = addr.id === selectedAddress?.id;
                    return (
                      <div
                        key={addr.id}
                        className={styles.addressBox}
                        style={{
                          cursor: "pointer",
                          border: isSelected ? "2px solid #E86024" : "1px solid var(--input-bg)",
                          backgroundColor: isSelected ? "rgba(232, 96, 36, 0.04)" : "var(--card-bg)",
                          transition: "all 0.15s ease"
                        }}
                        onClick={() => selectAddress(addr.id)}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span className={styles.addressName}>{addr.name}</span>
                            {addr.isDefault && (
                              <span style={{ fontSize: "10px", fontWeight: 700, backgroundColor: "var(--input-bg)", color: "var(--text-secondary)", padding: "2px 6px", borderRadius: 4 }}>Default</span>
                            )}
                            {isSelected && (
                              <span style={{ fontSize: "10px", fontWeight: 800, backgroundColor: "#E86024", color: "#fff", padding: "2px 6px", borderRadius: 4 }}>Selected</span>
                            )}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className={styles.btnAction}
                              style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                              onClick={() => {
                                setAddressToEdit(addr);
                                setIsAddAddressOpen(true);
                              }}
                            >
                              <Pencil size={13} /> Edit
                            </button>
                            <button
                              type="button"
                              className={styles.btnAction}
                              style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: "var(--error)" }}
                              onClick={() => {
                                if (window.confirm("Are you sure you want to delete this address?")) {
                                  deleteAddress(addr.id);
                                }
                              }}
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </div>
                        <p className={styles.addressText}>{addr.street}</p>
                        {addr.cityState && <p className={styles.addressText}>{addr.cityState}</p>}
                        <p className={styles.addressPhone}>Phone: {addr.phone}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Purchased Items Summary */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>Order Items ({cartItems.length})</span>
              </div>
              <div className={styles.itemsList}>
                {cartItems.map((item) => (
                  <div key={`${item.id}-${item.size}`} className={styles.itemRow}>
                    <img src={item.image} alt={item.name} className={styles.itemImage} />
                    <div className={styles.itemMeta}>
                      <h4 className={styles.itemName}>
                        {item.name} {item.size && item.size !== "Standard" ? `(${item.size})` : ""}
                      </h4>
                      <span className={styles.itemQty}>Portion: {item.size} • Price: {item.price} • Qty: {item.quantity}</span>
                    </div>
                    <span className={styles.itemPrice}>
                      ₹{((item.numericPrice || parseFloat(String(item.price).replace(/[^\d.]/g, "")) || 0) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>Payment Method</span>
              </div>

              <div className={styles.paymentOptions}>
                {/* Razorpay Online Payment */}
                <div className={`${styles.paymentCard} ${styles.paymentCardActive}`} style={{ cursor: "default" }}>
                  <div className={styles.paymentIconGroup}>
                    <ShieldCheck size={22} color="#E86024" />
                    <div>
                      <div className={styles.paymentTitle}>Razorpay Online Payment</div>
                      <div className={styles.paymentSub}>UPI, GPay, PhonePe, Paytm, Cards & NetBanking (100% Secure)</div>
                    </div>
                  </div>
                  <CheckCircle2 size={18} color="#E86024" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Bill Details & Place Order */}
          <div>
            <div className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>Bill Summary</span>
              </div>

              <div className={styles.billSummary}>
                <div className={styles.billRow}>
                  <span>Item Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className={styles.billRow}>
                    <span>Discount</span>
                    <span>-₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className={styles.billRow}>
                  <span>Delivery Charges</span>
                  <span>₹{shippingCost.toFixed(2)}</span>
                </div>
                <div className={styles.grandTotalRow}>
                  <span>Total Amount</span>
                  <span>₹{totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                className={styles.placeOrderBtn}
                onClick={addresses.length === 0 || !selectedAddress ? () => { setAddressToEdit(null); setIsAddAddressOpen(true); } : handlePlaceOrder}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
                ) : addresses.length === 0 || !selectedAddress ? (
                  <>
                    <span>+ Add Delivery Address to Place Order</span>
                    <ArrowRight size={16} />
                  </>
                ) : (
                  <>
                    <span>Place Order • ₹{totalAmount.toFixed(2)}</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>

      <AddAddressModal
        isOpen={isAddAddressOpen}
        onClose={() => {
          setIsAddAddressOpen(false);
          setAddressToEdit(null);
        }}
        addressToEdit={addressToEdit}
      />
      <BottomNav />
    </MobileContainer>
  );
}
