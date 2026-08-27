"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import {
  ChevronLeft,
  CreditCard,
  Smartphone,
  Banknote,
  Plus,
  Trash2,
  CheckCircle,
  ShieldCheck
} from "lucide-react";
import styles from "./page.module.css";

interface SavedPayment {
  id: string;
  type: "UPI" | "CARD" | "COD";
  title: string;
  subtitle: string;
  isDefault?: boolean;
}

export default function PaymentMethodsPage() {
  const router = useRouter();

  const [methods, setMethods] = useState<SavedPayment[]>([
    {
      id: "1",
      type: "UPI",
      title: "Google Pay (GPay)",
      subtitle: "user@okaxis",
      isDefault: true,
    },
    {
      id: "2",
      type: "UPI",
      title: "PhonePe UPI",
      subtitle: "8300125550@ybl",
    },
    {
      id: "3",
      type: "CARD",
      title: "HDFC Credit Card",
      subtitle: "•••• •••• •••• 4242",
    },
    {
      id: "4",
      type: "COD",
      title: "Cash on Delivery",
      subtitle: "Pay cash upon food arrival",
    },
  ]);

  const [newUpiId, setNewUpiId] = useState("");
  const [showAddUpi, setShowAddUpi] = useState(false);

  const handleAddUpi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUpiId.trim()) return;
    const newMethod: SavedPayment = {
      id: Date.now().toString(),
      type: "UPI",
      title: "UPI ID",
      subtitle: newUpiId.trim(),
    };
    setMethods([newMethod, ...methods]);
    setNewUpiId("");
    setShowAddUpi(false);
  };

  const handleDelete = (id: string) => {
    setMethods(methods.filter((m) => m.id !== id));
  };

  const handleSetDefault = (id: string) => {
    setMethods(
      methods.map((m) => ({
        ...m,
        isDefault: m.id === id,
      }))
    );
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
        <h2 className={styles.title}>Payment Methods</h2>
        <button
          onClick={() => setShowAddUpi(!showAddUpi)}
          className={styles.addBtnHeader}
        >
          + Add
        </button>
      </header>

      <main className={styles.mainContent}>
        {/* Security Banner */}
        <div className={styles.securityBanner}>
          <ShieldCheck size={20} color="#28a745" />
          <span>Your payment info is encrypted & 100% secure</span>
        </div>

        {/* Add UPI Inline Form */}
        {showAddUpi && (
          <form onSubmit={handleAddUpi} className={styles.addForm}>
            <h4 className={styles.addFormTitle}>Add New UPI ID</h4>
            <div className={styles.inputGroup}>
              <input
                type="text"
                placeholder="e.g. yourname@upi or mobile@okaxis"
                value={newUpiId}
                onChange={(e) => setNewUpiId(e.target.value)}
                className={styles.input}
                required
              />
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button type="submit" className={styles.saveUpiBtn}>
                Save UPI ID
              </button>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => setShowAddUpi(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Payment Methods List */}
        <div className={styles.list}>
          {methods.map((item) => (
            <div
              key={item.id}
              className={`${styles.card} ${item.isDefault ? styles.cardDefault : ""}`}
              onClick={() => handleSetDefault(item.id)}
            >
              <div className={styles.iconBadge}>
                {item.type === "UPI" && <Smartphone size={20} color="#e63946" />}
                {item.type === "CARD" && <CreditCard size={20} color="#e63946" />}
                {item.type === "COD" && <Banknote size={20} color="#e63946" />}
              </div>

              <div className={styles.cardDetails}>
                <div className={styles.cardTitleRow}>
                  <h4 className={styles.cardTitle}>{item.title}</h4>
                  {item.isDefault && <span className={styles.defaultBadge}>Default</span>}
                </div>
                <p className={styles.cardSub}>{item.subtitle}</p>
              </div>

              <div className={styles.actionRow} onClick={(e) => e.stopPropagation()}>
                {item.type !== "COD" && (
                  <button
                    onClick={() => handleDelete(item.id)}
                    className={styles.deleteBtn}
                    aria-label="Delete"
                  >
                    <Trash2 size={16} color="#999" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
