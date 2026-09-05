"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { useCart } from "@/context/CartContext";
import { ChevronLeft, HelpCircle, Check, MapPin, CreditCard, RotateCcw, Clock, Receipt } from "lucide-react";
import { OrderDetails, mapApiOrderToDetails, calculateOrderETA, buildStepsFromStatus } from "@/lib/orderHelper";
import { useQuery } from "@apollo/client/react";
import { GET_ORDER_BY_ID } from "@/lib/queries";
import styles from "./page.module.css";

// UUID v4 pattern check — backend rejects anything that is not a valid UUID
const isValidUUID = (id: string) =>
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function OrderDetailsPage({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = React.use(params);
  const id = resolvedParams.id;
  const { addToCart, updateQuantity, setSidebarOpen, addresses, user } = useCart();

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [nowTick, setNowTick] = useState<number>(Date.now());

  // Real-time backend live polling every 5 seconds.
  // Skip only for locally-generated ORD-XXXXXX IDs that will never be in the backend.
  const { data } = useQuery<any>(GET_ORDER_BY_ID, {
    variables: { id },
    skip: !id || id.startsWith("ORD-"),
    pollInterval: 5000,
    errorPolicy: "ignore",
    fetchPolicy: "network-only"
  });

  // Re-evaluate live ETA countdown every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setNowTick(Date.now());
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (data?.order) {
      setOrder(mapApiOrderToDetails(data.order));
      return;
    }

    try {
      const savedOrders: OrderDetails[] = JSON.parse(localStorage.getItem("placed_orders") || "[]");
      const found = savedOrders.find((o) => o.id === id);

      if (found) {
        // Rebuild steps dynamically from the stored status — never use the stale
        // baked-in steps from localStorage which were written at order-placement time.
        found.steps = buildStepsFromStatus(found.status || "Order Placed", found.date, found.time);

        // If legacy mock address was saved in this order, dynamically replace with real address
        if (
          found.address.street === "Main St, Sector 4" || 
          found.address.cityState === "Chennai, Tamil Nadu 600001" ||
          found.address.phone === "+91 8300125550"
        ) {
          try {
            const savedAddresses = JSON.parse(localStorage.getItem("vaathukadai_addresses") || "[]");
            const def = savedAddresses.find((a: any) => a.isDefault) || savedAddresses[0];
            if (def) {
              found.address.name = def.name || found.address.name;
              found.address.street = def.street || "";
              found.address.cityState = def.cityState || [def.district, def.state, def.pincode].filter(Boolean).join(", ");
              found.address.phone = def.phone || localStorage.getItem("user_phone") || "";
            }
          } catch (e) {}
        }
        setOrder(found);
      } else {
        setOrder(null);
      }
    } catch (e) {
      console.error(e);
      setOrder(null);
    }
  }, [id, data]);

  const handleReorder = async () => {
    if (!order || !order.items || order.items.length === 0) return;

    for (const item of order.items) {
      const rawPrice = item.price;
      // numericPrice is always per-unit. The price string may be a line total
      // for backend orders, so always derive the display price from numericPrice.
      const numPrice = typeof item.numericPrice === "number" && item.numericPrice > 0
        ? item.numericPrice
        : (parseFloat(String(rawPrice).replace(/[^\d.]/g, "")) || 180);
      const displayPriceStr = `₹${numPrice.toFixed(2)}`;
      const itemQty = item.quantity && item.quantity > 0 ? item.quantity : 1;

      // Only use UUIDs for backend sync. Slug-based IDs cannot be stored in DB.
      const rawId = item.id || "";
      const itemId = isValidUUID(rawId)
        ? rawId
        : item.name.toLowerCase().replace(/[^a-z0-9]/g, "-");

      await addToCart({
        id: itemId,
        name: item.name,
        subtitle: "",
        price: displayPriceStr,
        numericPrice: numPrice,
        image: item.image || "/images/placeholder.png",
        size: item.size || "Standard",
        color: "Default"
      });

      if (itemQty > 1) {
        await updateQuantity(itemId, item.size || "Standard", "Default", itemQty);
      }
    }

    setSidebarOpen(true);
    router.push("/cart");
  };

  if (!order) {
    return (
      <MobileContainer>
        <header className={styles.header}>
          <button onClick={() => router.push("/orders")} className={styles.iconButton} aria-label="Go back">
            <ChevronLeft size={22} />
          </button>
          <h2 className={styles.title}>Order Details</h2>
          <div style={{ width: 32 }} />
        </header>
        <main className={styles.mainContent} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <p style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>Order Not Found</p>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "4px" }}>We couldn't locate this order in your account history.</p>
          <button
            onClick={() => router.push("/orders")}
            style={{ marginTop: "16px", padding: "10px 20px", borderRadius: "12px", backgroundColor: "#0a4234", color: "#fff", border: "none", fontWeight: 700, cursor: "pointer" }}
          >
            View My Orders
          </button>
        </main>
        <BottomNav />
      </MobileContainer>
    );
  }

  // Compute live ETA using order creation time and latest status
  const dynamicEta = calculateOrderETA(data?.order?.createdAt || order.date, data?.order?.orderStatus || order.status);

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
        <h2 className={styles.title}>Order Details</h2>
        <button
          onClick={() => alert("Connecting with order customer support chat...")}
          className={styles.iconButton}
          aria-label="Support Help"
        >
          <HelpCircle size={20} strokeWidth={1.8} className={styles.icon} />
        </button>
      </header>

      <main className={styles.mainContent}>
        {/* Dynamic Estimated Delivery ETA Banner with Live Progress */}
        <div style={{ 
          background: dynamicEta.bgGradient, 
          border: `1px solid ${dynamicEta.borderColor}`, 
          borderRadius: "14px", 
          padding: "16px 18px", 
          marginBottom: "16px", 
          display: "flex", 
          flexDirection: "column",
          gap: "10px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.04)" 
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{
                background: "rgba(255, 255, 255, 0.7)",
                borderRadius: "50%",
                padding: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 6px rgba(0,0,0,0.05)"
              }}>
                <Clock size={20} color={dynamicEta.iconColor} />
              </div>
              <div>
                <div style={{ fontSize: "15px", fontWeight: 800, color: dynamicEta.textColor }}>{dynamicEta.title}</div>
                <div style={{ fontSize: "12.5px", color: dynamicEta.subTextColor, marginTop: "2px", fontWeight: 600 }}>{dynamicEta.subtitle}</div>
              </div>
            </div>
            <span style={{ fontSize: "26px" }}>{dynamicEta.emoji}</span>
          </div>

          {/* Dynamic Live Progress Bar */}
          {dynamicEta.progressPercent > 0 && dynamicEta.progressPercent < 100 && (
            <div style={{ width: "100%", height: "5px", background: "rgba(0,0,0,0.08)", borderRadius: "4px", overflow: "hidden" }}>
              <div style={{ 
                width: `${dynamicEta.progressPercent}%`, 
                height: "100%", 
                background: dynamicEta.iconColor, 
                borderRadius: "4px",
                transition: "width 0.6s ease"
              }} />
            </div>
          )}
        </div>
        <div className={styles.responsiveWrapper}>
          
          {/* Left Column - Stepper timeline & Items list */}
          <div className={styles.leftCol}>
            {/* Tracking Stepper */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>Tracking Status</h3>
                <span className={styles.orderTag}>{order.id}</span>
              </div>

              <div className={styles.stepper}>
                {order.steps.map((step, idx) => (
                  <div key={idx} className={styles.stepRow}>
                    <div className={styles.indicatorCol}>
                      <div
                        className={`${styles.circle} ${
                          step.completed
                            ? step.active
                              ? styles.circleActive
                              : styles.circleCompleted
                            : styles.circlePending
                        }`}
                      >
                        {step.completed && !step.active && <Check size={12} strokeWidth={3} />}
                        {step.active && <div className={styles.innerDot} />}
                      </div>
                      {idx < order.steps.length - 1 && (
                        <div
                          className={`${styles.line} ${
                            step.completed && order.steps[idx + 1].completed
                              ? styles.lineCompleted
                              : styles.linePending
                          }`}
                        />
                      )}
                    </div>
                    <div className={styles.stepMeta}>
                      <span
                        className={`${styles.stepTitle} ${
                          step.active ? styles.titleActive : ""
                        }`}
                      >
                        {step.title}
                      </span>
                      {step.time && <span className={styles.stepTime}>{step.time}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Purchased Items List */}
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Purchased Items</h3>
              <div className={styles.itemsList}>
                {order.items.map((item, idx) => (
                  <div key={idx} className={styles.itemRow}>
                    <div className={styles.itemImageWrapper}>
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={50}
                        height={50}
                        className={styles.itemImage}
                        unoptimized
                      />
                    </div>
                    <div className={styles.itemMeta}>
                      <h4 className={styles.itemName}>{item.name}</h4>
                      <span className={styles.itemSpecs}>
                        Weight: {item.size} • Qty: {item.quantity}
                      </span>
                    </div>
                    <span className={styles.itemPrice}>{item.price}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Address, Payments, Financial details */}
          <div className={styles.rightCol}>
            {/* Delivery address */}
            {(() => {
              // deliveryAddress is null in backend for this order — detect that clearly.
              const hasRealAddress = !!data?.order?.deliveryAddress;
              const activeAddr = addresses.find(a => a.isDefault) || addresses[0];
              const displayAddressName = (order.address.name && order.address.name !== "Customer") 
                ? order.address.name 
                : (activeAddr?.name || user?.name || "Customer");
              const displayAddressStreet = order.address.street || activeAddr?.street || "";
              const displayAddressCityState = order.address.cityState || activeAddr?.cityState || (activeAddr ? [activeAddr.district, activeAddr.state, activeAddr.pincode].filter(Boolean).join(", ") : "");
              const displayAddressPhone = order.address.phone || activeAddr?.phone || user?.phone || "";

              const isOrderPaid = (data?.order?.paymentStatus || "").toUpperCase() === "PAID" ||
                                  (data?.order?.paymentStatus || "").toUpperCase() === "SUCCESS" ||
                                  order.payment.type.toLowerCase() === "paid";

              // Normalize raw backend payment method strings to friendly labels.
              // Prefer the Razorpay payment record if multiple payments exist.
              const normalizePaymentMethod = (method: string) => {
                const m = (method || "").toUpperCase();
                if (m === "RAZORPAY" || m === "ONLINE") return "Razorpay Online Payment";
                if (m === "COD" || m === "CASH") return "Cash on Delivery";
                if (m === "WALLET") return "Wallet";
                return method || "Razorpay Online Payment";
              };
              const bestPayment = data?.order?.payments?.find((p: any) =>
                ["RAZORPAY", "Razorpay"].includes(p.paymentMethod)
              ) || data?.order?.payments?.[0];
              const paymentMethodDisplay = normalizePaymentMethod(
                bestPayment?.paymentMethod || order.payment.cardNo || "Razorpay Online Payment"
              );

              return (
                <>
                  <div className={styles.card}>
                    <div className={styles.sectionHeader}>
                      <MapPin size={18} strokeWidth={2} className={styles.sectionIcon} />
                      <h3 className={styles.cardTitleInline}>Shipping Address</h3>
                    </div>
                    {!hasRealAddress && (
                      <p style={{ fontSize: "11px", color: "#d97706", fontWeight: 600, marginBottom: "6px", background: "#fef9c3", padding: "4px 8px", borderRadius: "6px" }}>
                        ⚠️ Delivery address was not saved with this order
                      </p>
                    )}
                    <div className={styles.addressMeta}>
                      <h4 className={styles.addressName}>{displayAddressName}</h4>
                      {displayAddressStreet && <p className={styles.addressText}>{displayAddressStreet}</p>}
                      {displayAddressCityState && <p className={styles.addressText}>{displayAddressCityState}</p>}
                      {displayAddressPhone && <p className={styles.addressPhone}>Phone: {displayAddressPhone}</p>}
                    </div>
                  </div>

                  {/* Payment Status Card */}
                  <div className={styles.card}>
                    <div className={styles.sectionHeader}>
                      <CreditCard size={18} strokeWidth={2} className={styles.sectionIcon} />
                      <h3 className={styles.cardTitleInline}>Payment Status</h3>
                    </div>
                    <div className={styles.paymentMeta} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span 
                          style={{
                            padding: "4px 14px",
                            borderRadius: "20px",
                            fontSize: "13px",
                            fontWeight: 800,
                            backgroundColor: isOrderPaid ? "#dcfce7" : "#fef3c7",
                            color: isOrderPaid ? "#16a34a" : "#d97706",
                            border: isOrderPaid ? "1px solid #bbf7d0" : "1px solid #fde68a",
                            display: "inline-block"
                          }}
                        >
                          {isOrderPaid ? "Paid" : "Unpaid"}
                        </span>
                      </div>
                      <span className={styles.cardNo} style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: 600 }}>
                        {paymentMethodDisplay}
                      </span>
                    </div>
                  </div>
                </>
              );
            })()}

            {/* Cost breakdown */}
            <div className={styles.card}>
              <div className={styles.sectionHeader}>
                <Receipt size={18} strokeWidth={2} className={styles.sectionIcon} />
                <h3 className={styles.cardTitleInline}>Price Details</h3>
              </div>
              <div className={styles.priceSummary}>
                <div className={styles.priceRow}>
                  <span className={styles.priceLabel}>Subtotal</span>
                  <span className={styles.priceValue}>{order.subtotal}</span>
                </div>
                <div className={styles.priceRow}>
                  <span className={styles.priceLabel}>Delivery Charges</span>
                  <span className={styles.priceValue}>{order.shipping}</span>
                </div>
                <div className={`${styles.priceRow} ${styles.totalRow}`}>
                  <span className={styles.totalLabel}>Total Amount</span>
                  <span className={styles.totalValue}>{order.total}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons: Reorder */}
            <div style={{ marginTop: 16 }}>
              <button
                type="button"
                onClick={handleReorder}
                style={{
                  width: "100%",
                  padding: "14px 20px",
                  background: "#0a4234",
                  border: "none",
                  color: "#ffffff",
                  fontWeight: 750,
                  borderRadius: "12px",
                  fontSize: "15px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  boxShadow: "0 4px 12px rgba(10, 66, 52, 0.2)",
                  transition: "all 0.2s ease"
                }}
              >
                <RotateCcw size={16} />
                <span>Reorder These Dishes</span>
              </button>
            </div>
          </div>

        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
