"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { X, ShoppingBag } from "lucide-react";
import { ProductVariant, getProductPrice } from "@/lib/portionHelper";
import { extractProductImage } from "@/lib/imageHelper";
import { useCart } from "@/context/CartContext";
import styles from "./PortionModal.module.css";

interface PortionModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: any;
  variants: ProductVariant[];
}

export default function PortionModal({
  isOpen,
  onClose,
  product,
  variants,
}: PortionModalProps) {
  const { addToCart, setSidebarOpen, isLoggedIn, setLoginModalOpen } = useCart();
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(0);
    }
  }, [isOpen]);

  if (!isOpen || !product || !variants || variants.length <= 1) return null;

  const fallbackImg = "/images/placeholder.png";
  const displayImg = extractProductImage(product, fallbackImg);
  const basePrice = getProductPrice(product);

  const activeVariant = variants[selectedIndex] || variants[0] || {
    id: product.id,
    title: product.title,
    label: "Full",
    price: basePrice,
  };

  const handleAdd = () => {
    if (!isLoggedIn) {
      onClose();
      setLoginModalOpen(true);
      return;
    }
    addToCart({
      id: activeVariant.id,
      name: product.title,
      subtitle: product.subtitle || "",
      price: `₹${activeVariant.price}`,
      numericPrice: activeVariant.price,
      image: displayImg,
      size: activeVariant.label,
      color: "Default",
    });
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`${styles.backdrop} ${isOpen ? styles.backdropOpen : ""}`}
        onClick={onClose}
      />

      {/* Bottom Sheet */}
      <div className={`${styles.bottomSheet} ${isOpen ? styles.sheetOpen : ""}`}>
        <div className={styles.handleBar} />

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <Image
              src={displayImg}
              alt={product.title || "Product"}
              width={56}
              height={56}
              className={styles.productThumb}
              unoptimized
            />
            <div className={styles.headerInfo}>
              <h3 className={styles.productTitle}>{product.title}</h3>
              <span className={styles.basePrice}>Default Base Price: ₹{basePrice}</span>
            </div>
          </div>
          <button onClick={onClose} className={styles.closeBtn} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Portion Selector */}
        <div className={styles.sectionTitle}>Select Portion</div>
        <div className={styles.variantList}>
          {variants.map((v, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <div
                key={v.id || idx}
                className={`${styles.variantCard} ${
                  isSelected ? styles.variantCardSelected : ""
                }`}
                onClick={() => setSelectedIndex(idx)}
              >
                <div className={styles.variantLeft}>
                  <div
                    className={`${styles.radioCircle} ${
                      isSelected ? styles.radioCircleSelected : ""
                    }`}
                  >
                    {isSelected && <div className={styles.radioDot} />}
                  </div>
                  <span className={styles.variantLabel}>{v.label} Portion</span>
                </div>
                <span className={styles.variantPrice}>₹{v.price}</span>
              </div>
            );
          })}
        </div>

        {/* Add to Cart Action CTA */}
        <button type="button" onClick={handleAdd} className={styles.addBtn}>
          <ShoppingBag size={18} />
          <span>Add to Cart • ₹{activeVariant.price}</span>
        </button>
      </div>
    </>
  );
}
