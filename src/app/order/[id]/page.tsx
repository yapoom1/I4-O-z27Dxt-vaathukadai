"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { useCart } from "@/context/CartContext";
import { ChevronLeft, HelpCircle, Check, MapPin, CreditCard, RotateCcw, Clock } from "lucide-react";
import { OrderDetails, mapApiOrderToDetails, cancelOrderInStorage, calculateOrderETA } from "@/lib/orderHelper";
import { useQuery } from "@apollo/client/react";
import { GET_ORDER_BY_ID } from "@/lib/queries";
import styles from "./page.module.css";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function OrderDetailsPage({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = React.use(params);
  const id = resolvedParams.id;
  const { addToCart, setSidebarOpen } = useCart();

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [nowTick, setNowTick] = useState<number>(Date.now());

  // Real-time backend live polling every 5 seconds
  const { data } = useQuery<any>(GET_ORDER_BY_ID, {
    variables: { id },
    skip: !id || id.length < 10,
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
        setOrder(found);
      } else {
        const now = new Date();
        const dateStr = now.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
        const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

        setOrder({
          id,
          date: dateStr,
          time: timeStr,
          status: "Order Placed",
          subtotal: "₹180.00",
          shipping: "₹15.00",
          total: "₹195.00",
          address: {
            name: "Customer",
            street: "Local Street Address",
            cityState: "Tamil Nadu, IN 600001",
            phone: "+91 8300125550"
          },
          payment: {
            type: "Cash on Delivery (COD)",
            cardNo: "Local Street Delivery"
          },
          steps: [
            { title: "Order Placed", time: `${dateStr}, ${timeStr}`, completed: true, active: true },
            { title: "Kitchen Confirmed", time: "Awaiting acceptance", completed: false },
            { title: "Preparing Food", completed: false },
            { title: "Out for Local Delivery", completed: false },
            { title: "Delivered", completed: false }
          ],
          items: [
            {
              name: "Traditional Dish",
              price: "₹180.00",
              image: "/images/placeholder.png",
              size: "Standard",
              quantity: 1
            }
          ]
        });
      }
    } catch (e) {
      console.error(e);
    }
  }, [id, data]);

  const handleReorder = () => {
    if (!order || !order.items) return;
    order.items.forEach((item) => {
      const rawPrice = item.price;
      const numPrice = typeof rawPrice === "number" ? rawPrice : (parseFloat(String(rawPrice).replace(/[^\d.]/g, "")) || 180);
      const displayPriceStr = typeof rawPrice === "string" && rawPrice.startsWith("₹") ? rawPrice : `₹${numPrice}`;

      addToCart({
        id: `${item.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
        name: item.name,
        subtitle: "",
        price: displayPriceStr,
        numericPrice: numPrice,
        image: item.image || "/images/placeholder.png",
        size: item.size || "Standard",
        color: "Default"
      });
    });
    setSidebarOpen(true);
    router.push("/cart");
  };

  const handleCancelOrder = () => {
    if (!order) return;
    const confirmCancel = window.confirm("Are you sure you want to cancel this food order?");
    if (!confirmCancel) return;

    cancelOrderInStorage(order.id);
    setOrder((prev) => {
      if (!prev) return null;
      const nowStr = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      return {
        ...prev,
        status: "Cancelled",
        steps: [
          { title: "Order Placed", time: prev.time, completed: true },
          { title: "Order Cancelled", time: nowStr, completed: true, active: true }
        ]
      };
    });

    alert("Your order has been cancelled successfully.");
  };

  if (!order) return null;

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
            <div className={styles.card}>
              <div className={styles.sectionHeader}>
                <MapPin size={18} strokeWidth={2} className={styles.sectionIcon} />
                <h3 className={styles.cardTitleInline}>Shipping Address</h3>
              </div>
              <div className={styles.addressMeta}>
                <h4 className={styles.addressName}>{order.address.name}</h4>
                <p className={styles.addressText}>{order.address.street}</p>
                <p className={styles.addressText}>{order.address.cityState}</p>
                <p className={styles.addressPhone}>Phone: {order.address.phone}</p>
              </div>
            </div>

            {/* Payment method */}
            <div className={styles.card}>
              <div className={styles.sectionHeader}>
                <CreditCard size={18} strokeWidth={2} className={styles.sectionIcon} />
                <h3 className={styles.cardTitleInline}>Payment Method</h3>
              </div>
              <div className={styles.paymentMeta}>
                <span className={styles.cardType}>{order.payment.type}</span>
                <span className={styles.cardNo}>{order.payment.cardNo}</span>
              </div>
            </div>

            {/* Cost breakdown */}
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Price Details</h3>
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

            {/* Action Buttons: Reorder & Cancel */}
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: "10px" }}>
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

              {order.status !== "Delivered" && order.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={handleCancelOrder}
                  style={{
                    width: "100%",
                    padding: "14px 20px",
                    background: "rgba(220, 38, 38, 0.08)",
                    border: "1.5px solid rgba(220, 38, 38, 0.3)",
                    color: "#dc2626",
                    fontWeight: 600,
                    borderRadius: "12px",
                    fontSize: "15px",
                    cursor: "pointer",
                    transition: "all 0.2s ease"
                  }}
                >
                  Cancel Food Order
                </button>
              )}
            </div>
          </div>

        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
