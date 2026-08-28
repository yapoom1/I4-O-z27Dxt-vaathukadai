"use client";

import React from "react";
import { Plus, Minus } from "lucide-react";
import styles from "./DetailsAddToCart.module.css";
import { useCart } from "@/context/CartContext";
import { getProductPrice } from "@/lib/portionHelper";
import { extractProductImage } from "@/lib/imageHelper";

export default function DetailsAddToCart({ product }: { product?: any }) {
  const { cartItems, addToCart, updateQuantity, removeFromCart, isLoggedIn, setLoginModalOpen } = useCart();

  if (!product) return null;

  const cartItem = cartItems.find((item) => 
    item.id === product.id || item.id.replace(/-(quarter|half|full)$/, "") === product.id
  );
  const quantity = cartItem ? cartItem.quantity : 0;
  const currentSize = cartItem ? cartItem.size : (product.selectedSize || "Standard");
  const currentId = cartItem ? cartItem.id : product.id;

  const handleIncrement = () => {
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
    if (quantity === 0) {
      const realNumPrice = typeof product.numericPrice === "number" && product.numericPrice > 0
        ? product.numericPrice
        : getProductPrice(product);
      const displayPriceStr = typeof product.price === "string" && product.price.startsWith("₹")
        ? product.price
        : `₹${realNumPrice}`;

      addToCart({
        id: product.id,
        name: product.title,
        subtitle: product.subtitle || "",
        price: displayPriceStr,
        numericPrice: realNumPrice,
        image: extractProductImage(product),
        size: product.selectedSize || "Standard",
        color: "Default"
      });
    } else {
      updateQuantity(currentId, currentSize, "Default", quantity + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      updateQuantity(currentId, currentSize, "Default", quantity - 1);
    } else if (quantity === 1) {
      removeFromCart(currentId, currentSize, "Default");
    }
  };

  return (
    <div className={`${styles.container} ${quantity > 0 ? styles.active : ""}`}>
      {/* Main Add Button (Qty is 0) */}
      <button
        className={styles.addButton}
        onClick={handleIncrement}
        style={{
          opacity: quantity === 0 ? 1 : 0,
          pointerEvents: quantity === 0 ? "auto" : "none",
          transform: quantity === 0 ? "scale(1)" : "scale(0.95)",
        }}
      >
        Add to Cart
      </button>

      {/* Adjust quantity (Qty > 0) */}
      <div
        className={styles.quantityControls}
        style={{
          opacity: quantity > 0 ? 1 : 0,
          pointerEvents: quantity > 0 ? "auto" : "none",
          transform: quantity > 0 ? "scale(1)" : "scale(1.05)",
        }}
      >
        <button
          className={styles.qtyButton}
          onClick={handleDecrement}
          aria-label="Decrease quantity"
        >
          <Minus size={16} strokeWidth={2.5} />
        </button>
        <span className={styles.quantityText}>{quantity}</span>
        <button
          className={styles.qtyButton}
          onClick={handleIncrement}
          aria-label="Increase quantity"
        >
          <Plus size={16} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
