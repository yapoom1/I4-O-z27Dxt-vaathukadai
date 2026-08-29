"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { useCart } from "@/context/CartContext";
import {
  ChevronLeft,
  User,
  Check,
  Save,
  Loader2
} from "lucide-react";
import styles from "./page.module.css";

export default function SettingsPage() {
  const router = useRouter();
  const { user, updateUserProfile, isLoggedIn, setLoginModalOpen } = useCart();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone ? user.phone.replace(/^\+91\s*/, "") : "");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
    setIsSaving(true);
    const success = await updateUserProfile({ name, email, phone });
    setIsSaving(false);
    if (success) {
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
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
        <h2 className={styles.title}>Account Settings</h2>
        <div style={{ width: 32 }} />
      </header>

      <main className={styles.mainContent}>
        {savedSuccess && (
          <div className={styles.successBanner}>
            <Check size={18} /> Settings saved successfully to your account!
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
                placeholder="Enter full name"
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
                placeholder="Enter email address"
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
                placeholder="Enter phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.input}
                required
              />
            </div>
          </section>

          <button type="submit" className={styles.saveBtn} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> Saving...
              </>
            ) : (
              <>
                <Save size={18} /> Save Settings
              </>
            )}
          </button>
        </form>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
