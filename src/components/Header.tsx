"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShoppingBag, Bell, User, Heart, Search, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import styles from "./Header.module.css";

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  showSearch?: boolean;
}

export default function Header({ searchQuery, onSearchChange, showSearch = false }: HeaderProps) {
  const router = useRouter();
  const { cartCount, setSidebarOpen, isLoggedIn, user, setLoginModalOpen } = useCart();
  const { wishlistCount, setWishlistOpen } = useWishlist();
  const [localSearch, setLocalSearch] = useState("");
  const [mounted, setMounted] = useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeSearch = searchQuery !== undefined ? searchQuery : localSearch;

  const handleSearchInput = (val: string) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setLocalSearch(val);
    }
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (activeSearch.trim()) {
      router.push(`/products?search=${encodeURIComponent(activeSearch.trim())}`);
    }
  };

  const handleCartClick = () => {
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
    if (window.innerWidth < 768) {
      router.push("/cart");
    } else {
      setSidebarOpen(true);
    }
  };

  const handleWishlistClick = () => {
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
    setWishlistOpen(true);
  };

  const handleProfileClick = () => {
    if (isLoggedIn) {
      router.push("/profile");
    } else {
      setLoginModalOpen(true);
    }
  };

  return (
    <header className={styles.header}>
      <div 
        className={styles.brandContainer}
        onClick={() => router.push("/")}
        style={{ cursor: "pointer" }}
      >
        <div className={styles.logoWrapper}>
          <Image 
            src="/logo.png" 
            alt="VaathuKadai Logo" 
            width={46} 
            height={46} 
            className={styles.logoImg}
            priority
          />
        </div>
        <div className={styles.brandText}>
          <span className={styles.brandTitle}>SDS</span>
          <span className={styles.brandSubtitle}>The Taste of Tamilnadu</span>
        </div>
      </div>

      {/* Header Search Input (Hidden when showSearch is false) */}
      {showSearch && (
        <form className={styles.headerSearchForm} onSubmit={handleSearchSubmit}>
          <Search size={16} className={styles.headerSearchIcon} />
          <input 
            type="text" 
            placeholder="Search Duck Fry, Biryani, Nattukozhi..." 
            value={activeSearch}
            onChange={(e) => handleSearchInput(e.target.value)}
            className={styles.headerSearchInput}
          />
          {activeSearch && (
            <button 
              type="button" 
              onClick={() => handleSearchInput("")} 
              className={styles.headerClearBtn}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </form>
      )}

      <div className={styles.actionsContainer}>
        <div 
          className={styles.profileContainer} 
          onClick={handleProfileClick}
          style={{ cursor: "pointer" }}
          title={isLoggedIn ? "Account Profile" : "Sign In"}
        >
          <div className={styles.profilePic}>
            <User size={20} className={styles.icon} />
          </div>
        </div>
        <button 
          className={styles.iconButton} 
          aria-label="Wishlist"
          onClick={handleWishlistClick}
          title="My Wishlist"
        >
          <Heart size={20} strokeWidth={1.8} className={styles.icon} />
          {mounted && wishlistCount > 0 && <span className={styles.cartBadge} style={{ backgroundColor: "#e53935" }}>{wishlistCount}</span>}
        </button>
        <button 
          className={styles.iconButton} 
          aria-label="Shopping Cart"
          onClick={handleCartClick}
        >
          <ShoppingBag size={20} strokeWidth={1.8} className={styles.icon} />
          {mounted && cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
        </button>
        <button className={styles.iconButton} aria-label="Notifications">
          <Bell size={20} strokeWidth={1.8} className={styles.icon} />
          <span className={styles.notificationBadge} />
        </button>
      </div>
    </header>
  );
}
