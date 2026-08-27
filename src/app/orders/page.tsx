"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { ChevronLeft, ShoppingBag } from "lucide-react";
import { OrderDetails, mapApiOrderToDetails } from "@/lib/orderHelper";
import { useQuery } from "@apollo/client/react";
import { GET_MY_ORDERS } from "@/lib/queries";
import styles from "./page.module.css";

interface OrderItem {
  name: string;
  price: string;
  image: string;
  size: string;
  quantity: number;
}

interface OrderData {
  id: string;
  date: string;
  status: "In Transit" | "Delivered" | "Cancelled";
  total: string;
  items: OrderItem[];
  statusMessage?: string;
  actionText: string;
}

export default function MyOrdersPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"Active" | "Completed" | "Cancelled">("Active");
  const [orders, setOrders] = useState<OrderData[]>([]);

  const { data, loading, refetch } = useQuery<any>(GET_MY_ORDERS, {
    errorPolicy: "ignore",
    fetchPolicy: "network-only"
  });

  useEffect(() => {
    let combined: OrderData[] = [];

    // 1. Process real orders from backend DB via GraphQL
    if (data?.myOrders && Array.isArray(data.myOrders) && data.myOrders.length > 0) {
      const dbOrders = data.myOrders.map((apiO: any) => {
        const details = mapApiOrderToDetails(apiO);
        return {
          id: details.id,
          date: details.date,
          status: details.status as any,
          total: details.total,
          statusMessage: details.status === "Delivered" 
            ? "Delivered successfully" 
            : details.status === "Cancelled" 
            ? "Order cancelled" 
            : "Order confirmed & local street delivery in progress",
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
          status: o.status === "Delivered" ? "Delivered" : (o.status === "Cancelled" ? "Cancelled" : "In Transit"),
          total: o.total,
          statusMessage: o.status === "Cancelled" ? "Order cancelled" : "Order processing & local street delivery in progress",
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
    if (activeTab === "Active") return order.status === "In Transit";
    if (activeTab === "Completed") return order.status === "Delivered";
    return order.status === "Cancelled";
  });

  const getStatusClass = (status: string) => {
    if (status === "In Transit") return styles.badgeTransit;
    if (status === "Delivered") return styles.badgeDelivered;
    return styles.badgeCancelled;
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
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      alert(`${order.actionText} clicked for ${order.id}`);
                    }}
                    className={styles.actionBtn}
                    type="button"
                  >
                    {order.actionText}
                  </button>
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
