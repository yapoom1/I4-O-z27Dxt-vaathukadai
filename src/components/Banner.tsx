import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import styles from "./Banner.module.css";

export default function Banner() {
  return (
    <div className={styles.banner}>
      <div className={styles.content}>
        <h2 className={styles.title} style={{ color: '#ffffff' }}>
          Authentic Traditional<br />
          <span className={styles.highlight} style={{ color: '#ff9d76', textShadow: '0 1px 4px rgba(0,0,0,0.3)' }}>Foods & Spices</span>
        </h2>
        <Link href="/products-v2" className={styles.shopButton}>
          <span>Shop collection</span>
          <ArrowRight size={14} className={styles.arrowIcon} strokeWidth={2.5} />
        </Link>
      </div>
      <div className={styles.imageContainer} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ 
          backgroundColor: '#faf7f2', 
          borderRadius: '50%', 
          padding: '8px', 
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          border: '2px solid var(--accent-orange)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Image 
            src="/logo.png" 
            alt="SDS Logo" 
            width={100} 
            height={100} 
            style={{ objectFit: 'contain' }}
            priority
          />
        </div>
      </div>
    </div>
  );
}
