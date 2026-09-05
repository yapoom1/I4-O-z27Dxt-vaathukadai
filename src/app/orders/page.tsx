"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { ChevronLeft, ShoppingBag, RotateCcw } from "lucide-react";
import { OrderDetails, mapApiOrderToDetails } from "@/lib/orderHelper";
import { useQuery } from "@apollo/client/react";
import { GET_MY_ORDERS } from "@/lib/queries";
import { useCart } from "@/context/CartContext";
import styles from "./page.module.css";

// UUID v4 pattern check — backend rejects anything that is not a valid UUID
const isValidUUID = (id: string) =>
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);

interface OrderItem {
  id?: string;
  name: string;
  price: string;
  numericPrice?: number;
  image: string;
  size: string;
  quantity: number;
}

interface OrderData {
  id: string;
  date: string;
  status: string;
  total: string;
  items: OrderItem[];
  statusMessage?: string;
  actionText: string;
}

export default function MyOrdersPage() {
  const router = useRouter();
  const { addToCart, updateQuantity, setSidebarOpen } = useCart();
  const [activeTab, setActiveTab] = useState<"Active" | "Completed" | "Cancelled">("Active");
  const [orders, setOrders] = useState<OrderData[]>([]);

  const { data, loading, refetch } = useQuery<any>(GET_MY_ORDERS, {
    errorPolicy: "ignore",
    fetchPolicy: "network-only"
  });

  const handleReorderOrder = async (order: OrderData, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!order || !order.items || order.items.length === 0) return;

    for (const item of order.items) {
      const rawPrice = item.price;
      // numericPrice is always per-unit. Always derive from it, not the price string.
      const numPrice = typeof item.numericPrice === "number" && item.numericPrice > 0
        ? item.numericPrice
        : (parseFloat(String(rawPrice).replace(/[^\d.]/g, "")) || 180);
      const displayPriceStr = `₹${numPrice.toFixed(2)}`;
      const itemQty = item.quantity && item.quantity > 0 ? item.quantity : 1;

      // Only use UUIDs for backend sync. Slug-based IDs (from old localStorage orders)
      // cannot be stored in the backend DB (backend expects UUID for productId).
      const rawId = item.id || "";
      const itemId = isValidUUID(rawId)
        ? rawId
        : item.name.toLowerCase().replace(/[^a-z0-9]/g, "-"); // local-only fallback

      // Add once to create the cart entry, then update quantity if qty > 1.
      // This avoids the race condition of firing multiple concurrent addToCartMut calls.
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

      // If qty > 1, update to the correct quantity in one shot
      if (itemQty > 1) {
        await updateQuantity(itemId, item.size || "Standard", "Default", itemQty);
      }
    }

    setSidebarOpen(true);
    router.push("/cart");
  };

  useEffect(() => {
    let combined: OrderData[] = [];

    // 1. Process real orders from backend DB via GraphQL
    if (data?.myOrders && Array.isArray(data.myOrders) && data.myOrders.length > 0) {
      const dbOrders = data.myOrders.map((apiO: any) => {
        const details = mapApiOrderToDetails(apiO);
        return {
          id: details.id,
          date: details.date,
          status: details.status,
          total: details.total,
          statusMessage: details.status === "Delivered" 
            ? "Delivered successfully" 
            : details.status === "Cancelled" 
            ? "Order cancelled" 
            : "Order confirmed & food preparation in progress",
          actionText: "Track Order",
          items: details.items
        };
      });
      combined = [...dbOrders];
    }

    // 2. Merge with local storage orders
    try {
      const savedOrders: OrderDetails[] = JSON.parse(localStorage.getItem("placed_orders") || "[]");
      if (savedOrders.length > 0) {
        const localMapped: OrderData[] = savedOrders.map((o) => ({
          id: o.id,
          date: o.date,
          status: o.status || "In Transit",
          total: o.total,
          statusMessage: o.status === "Cancelled" ? "Order cancelled" : "Order processing & delivery in progress",
          actionText: "Track Order",
          items: o.items
        }));

        // Deduplicate by ID
        const existingIds = new Set(combined.map((o) => o.id));
        for (const loc of localMapped) {
          if (!existingIds.has(loc.id)) {
            combined.push(loc);
          }
        }
      }
    } catch (e) {
      console.error("Error reading stored orders", e);
    }

    setOrders(combined);
  }, [data]);

  const filteredOrders = orders.filter((order) => {
    const isCompleted = order.status === "Delivered";
    const isCancelled = order.status === "Cancelled";
    const isActive = !isCompleted && !isCancelled;

    if (activeTab === "Active") return isActive;
    if (activeTab === "Completed") return isCompleted;
    return isCancelled;
  });

  const getStatusClass = (status: string) => {
    if (status === "Delivered") return styles.badgeDelivered;
    if (status === "Cancelled") return styles.badgeCancelled;
    return styles.badgeTransit;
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
        <h2 className={styles.title}>My Orders</h2>
        <button
          onClick={() => router.push("/cart")}
          className={styles.iconButton}
          aria-label="Shopping cart"
        >
          <ShoppingBag size={20} strokeWidth={1.8} className={styles.icon} />
        </button>
      </header>

      <main className={styles.mainContent}>
        {/* Filter Tab Buttons */}
        <div className={styles.tabContainer}>
          {(["Active", "Completed", "Cancelled"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : styles.tabBtnInactive}`}
              type="button"
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Orders Card Stack */}
        {filteredOrders.length > 0 ? (
          <div className={styles.ordersList}>
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className={styles.orderCard}
                onClick={() => router.push(`/order/${order.id}`)}
                style={{ cursor: "pointer" }}
              >
                
                {/* Header Information */}
                <div className={styles.cardHeader}>
                  <div className={styles.headerLeft}>
                    <span className={styles.orderId}>{order.id}</span>
                    <span className={styles.orderDate}>{order.date}</span>
                  </div>
                  <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
                    {order.status}
                  </span>
                </div>

                {/* Items Listing Rows */}
                <div className={styles.itemsBlock}>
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

                {/* Update Log Notes */}
                {order.statusMessage && (
                  <div className={styles.updateLog}>
                    <p className={styles.logText}>
                      <strong>Update:</strong> {order.statusMessage}
                    </p>
                  </div>
                )}

                {/* Totals & Actions Footer */}
                <div className={styles.cardFooter}>
                  <div className={styles.totalBlock}>
                    <span className={styles.totalLabel}>Total Amount</span>
                    <span className={styles.totalValue}>{order.total}</span>
                  </div>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <button
                      onClick={(e) => handleReorderOrder(order, e)}
                      type="button"
                      style={{
                        padding: "8px 14px",
                        background: "#0a4234",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "8px",
                        fontSize: "13px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px"
                      }}
                    >
                      <RotateCcw size={14} />
                      <span>Reorder</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/order/${order.id}`);
                      }}
                      className={styles.actionBtn}
                      type="button"
                    >
                      {order.actionText}
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <p className={styles.emptyText}>No orders found in this section.</p>
          </div>
        )}
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
