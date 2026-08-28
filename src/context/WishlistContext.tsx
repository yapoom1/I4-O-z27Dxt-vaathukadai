"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Product } from "@/data/products";
import { extractProductImage } from "@/lib/imageHelper";

export interface WishlistItem {
  id: string;
  title: string;
  subtitle?: string;
  price: string | number;
  image: string;
  product: Product;
}

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  isWishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  toggleWishlist: (product: any) => void;
  isInWishlist: (id: string) => boolean;
  removeFromWishlist: (id: string) => void;
  clearWishlist: () => void;
  wishlistCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);

  // Load wishlist from localStorage on mount to prevent SSR hydration mismatch
  useEffect(() => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (!token) {
        setWishlistItems([]);
        localStorage.removeItem("vaathukadai_wishlist");
      } else {
        const saved = localStorage.getItem("vaathukadai_wishlist");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setWishlistItems(parsed);
          }
        }
      }
    } catch {
      // Ignore localStorage errors
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Listen for user_logout broadcast event to clear wishlist state immediately
  useEffect(() => {
    const handleLogout = () => {
      setWishlistItems([]);
      try {
        localStorage.removeItem("vaathukadai_wishlist");
      } catch (e) {}
    };

    if (typeof window !== "undefined") {
      window.addEventListener("user_logout", handleLogout);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("user_logout", handleLogout);
      }
    };
  }, []);

  // Save wishlist to localStorage when updated
  useEffect(() => {
    if (!isInitialized) return;
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (!token) {
        localStorage.removeItem("vaathukadai_wishlist");
      } else {
        localStorage.setItem("vaathukadai_wishlist", JSON.stringify(wishlistItems));
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [wishlistItems, isInitialized]);

  const isInWishlist = (id: string) => {
    return wishlistItems.some((item) => item.id === id);
  };

  const toggleWishlist = (product: Record<string, unknown>) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;
    if (!product || typeof product.id !== "string") return;
    const prodId = product.id;
    const exists = wishlistItems.some((item) => item.id === prodId);

    if (exists) {
      setWishlistItems((prev) => prev.filter((item) => item.id !== prodId));
    } else {
      const imageUrl = extractProductImage(product);
      const displayPrice = typeof product.price === "string" ? product.price : `₹${product.price || product.effectivePrice || 180}`;
      
      const newItem: WishlistItem = {
        id: prodId,
        title: (product.title as string) || "Product",
        subtitle: (product.subtitle as string) || "",
        price: displayPrice,
        image: imageUrl,
        product: product as unknown as Product
      };

      setWishlistItems((prev) => [...prev, newItem]);
    }
  };

  const removeFromWishlist = (id: string) => {
    setWishlistItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearWishlist = () => {
    setWishlistItems([]);
    try {
      localStorage.removeItem("vaathukadai_wishlist");
    } catch (e) {}
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        isWishlistOpen,
        setWishlistOpen,
        toggleWishlist,
        isInWishlist,
        removeFromWishlist,
        clearWishlist,
        wishlistCount: wishlistItems.length
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
