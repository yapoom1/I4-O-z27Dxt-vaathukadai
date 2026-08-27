"use client";

import React from "react";
import styles from "./Title.module.css";

export default function Title() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>
        Authentic Tamil Nadu<br />
        <span style={{ color: "var(--accent-orange)", fontWeight: 800 }}>Heritage Taste & Delicacies</span>
      </h1>
    </div>
  );
}
