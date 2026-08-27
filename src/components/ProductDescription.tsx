"use client";

import React from "react";
import styles from "./ProductDescription.module.css";

interface ProductDescriptionProps {
  description?: string | null;
  subtitle?: string | null;
  maxLines?: number;
  className?: string;
}

export default function ProductDescription({
  description,
  subtitle,
  maxLines = 2,
  className = "",
}: ProductDescriptionProps) {
  const text = description || subtitle || "";

  if (!text) return null;

  return (
    <p
      className={`${styles.descriptionText} ${className}`}
      style={{
        WebkitLineClamp: maxLines,
      }}
    >
      {text}
    </p>
  );
}
