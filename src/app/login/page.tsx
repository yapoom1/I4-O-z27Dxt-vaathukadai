"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import MobileContainer from "@/components/MobileContainer";
import BottomNav from "@/components/BottomNav";
import { useCart } from "@/context/CartContext";
import { ChevronLeft, User, LogIn } from "lucide-react";
import styles from "@/app/profile/page.module.css";

export default function LoginPage() {
  const router = useRouter();
  const { isLoggedIn, isAuthReady, setLoginModalOpen } = useCart();

  useEffect(() => {
    if (!isAuthReady) return;
    if (isLoggedIn) {
      router.push("/cart");
    } else {
      setLoginModalOpen(true);
    }
  }, [isLoggedIn, isAuthReady, router, setLoginModalOpen]);

  return (
    <MobileContainer>
      <header className={styles.header}>
        <button
          onClick={() => router.back()}
          className={styles.iconButton}
          aria-label="Go back"
        >
          <ChevronLeft size={22} strokeWidth={1.8} className={styles.icon} />
        </button>
        <h2 className={styles.title}>Account Sign In</h2>
        <div style={{ width: 36 }} />
      </header>

      <main className={styles.mainContent} style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "65vh" }}>
        <div className={styles.loggedOutCard} style={{ width: "100%", maxWidth: "380px" }}>
          <div className={styles.loggedOutIconCircle}>
            <LogIn size={36} color="#E86024" />
          </div>
          <h3 className={styles.loggedOutTitle}>Sign in to Continue</h3>
          <p className={styles.loggedOutText}>
            You must be logged in to proceed to checkout or place an order.
          </p>
          <button 
            type="button" 
            className={styles.loginBtn}
            onClick={() => setLoginModalOpen(true)}
            style={{ backgroundColor: "#E86024", padding: "14px 24px", borderRadius: "14px", fontWeight: 700 }}
          >
            Enter Phone Number / Sign In
          </button>
        </div>
      </main>

      <BottomNav />
    </MobileContainer>
  );
}
