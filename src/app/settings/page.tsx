"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { useCart } from "@/context/CartContext";
import {
  ChevronLeft,
  Bell,
  Globe,
  Moon,
  Shield,
  User,
  Check,
  Save
} from "lucide-react";
import styles from "./page.module.css";

export default function SettingsPage() {
  const router = useRouter();
  const { user } = useCart();

  const [name, setName] = useState(user?.name || "Customer");
  const [email, setEmail] = useState(user?.email || "sandhiyaduckshop@gmail.com");
  const [phone, setPhone] = useState(user?.phone || "+91 8300125550");

  const [orderNotifications, setOrderNotifications] = useState(true);
  const [promoNotifications, setPromoNotifications] = useState(true);
  const [whatsappUpdates, setWhatsappUpdates] = useState(true);
  const [language, setLanguage] = useState<"en" | "ta">("en");
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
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
        <h2 className={styles.title}>Account Settings</h2>
        <div style={{ width: 32 }} />
      </header>

      <main className={styles.mainContent}>
        {savedSuccess && (
          <div className={styles.successBanner}>
            <Check size={18} /> Settings saved successfully!
          </div>
        )}

        <form onSubmit={handleSave} className={styles.form}>
          {/* Profile Section */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <User size={18} color="#e63946" />
              <h3 className={styles.sectionTitle}>Personal Details</h3>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.input}
                required
              />
            </div>
          </section>

          {/* Preferences Section */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <Bell size={18} color="#e63946" />
              <h3 className={styles.sectionTitle}>Notifications</h3>
            </div>

            <div className={styles.toggleRow}>
              <div>
                <div className={styles.toggleLabel}>Order Status Alerts</div>
                <div className={styles.toggleSub}>Get real-time updates when food is packed & dispatched</div>
              </div>
              <input
                type="checkbox"
                checked={orderNotifications}
                onChange={(e) => setOrderNotifications(e.target.checked)}
                className={styles.checkbox}
              />
            </div>

            <div className={styles.toggleRow}>
              <div>
                <div className={styles.toggleLabel}>WhatsApp Order Updates</div>
                <div className={styles.toggleSub}>Receive live tracking link on WhatsApp</div>
              </div>
              <input
                type="checkbox"
                checked={whatsappUpdates}
                onChange={(e) => setWhatsappUpdates(e.target.checked)}
                className={styles.checkbox}
              />
            </div>

            <div className={styles.toggleRow}>
              <div>
                <div className={styles.toggleLabel}>Promotional Offers</div>
                <div className={styles.toggleSub}>Exclusive discounts & weekend coupons</div>
              </div>
              <input
                type="checkbox"
                checked={promoNotifications}
                onChange={(e) => setPromoNotifications(e.target.checked)}
                className={styles.checkbox}
              />
            </div>
          </section>

          {/* Regional Settings */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <Globe size={18} color="#e63946" />
              <h3 className={styles.sectionTitle}>Language & Regional</h3>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>App Language</label>
              <select
                value={language}
                onChange={(e: any) => setLanguage(e.target.value)}
                className={styles.select}
              >
                <option value="en">English (Default)</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </div>
          </section>

          <button type="submit" className={styles.saveBtn}>
            <Save size={18} /> Save Settings
          </button>
        </form>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
