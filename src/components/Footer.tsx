"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* Brand Column */}
        <div className={styles.brandCol}>
          <div className={styles.logoWrapper}>
            <Image 
              src="/logo.png" 
              alt="VaathuKadai Logo" 
              width={76} 
              height={76} 
              className={styles.logoImg}
            />
          </div>
          <h4 className={styles.brandTitle}>VaathuKadai - SDS</h4>
          <p className={styles.tagline}>
            Authentic traditional Tamil Nadu delicacies — Duck Fry, Nattukozhi Gravy, Kudal, Biryani, and Parotta delivered fresh to your door.
          </p>
        </div>

        {/* Link Column 1: Quick Links */}
        <div className={styles.linkCol}>
          <span className={styles.colTitle}>Quick Links</span>
          <ul className={styles.linkList}>
            <li>
              <Link 
                href="/#product-grid-section" 
                className={styles.link}
                onClick={() => {
                  const el = document.getElementById("product-grid-section");
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth" });
                  }
                }}
              >
                Home Menu
              </Link>
            </li>
            <li>
              <Link href="/categories" className={styles.link}>
                Food Categories
              </Link>
            </li>
            <li>
              <Link href="/addresses" className={styles.link}>
                Shipping Addresses
              </Link>
            </li>
          </ul>
        </div>

        {/* Link Column 2: Legal Policies */}
        <div className={styles.linkCol}>
          <span className={styles.colTitle}>Policies & Account</span>
          <ul className={styles.linkList}>
            <li>
              <Link href="/terms" className={styles.link}>
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link href="/privacy" className={styles.link}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/orders" className={styles.link}>
                My Orders
              </Link>
            </li>
          </ul>
        </div>

        {/* Link Column 3: Contact Info */}
        <div className={styles.linkCol}>
          <span className={styles.colTitle}>Contact Us</span>
          <ul className={styles.contactList}>
            <li>
              <span className={styles.contactLabel}>Email:</span>
              <a 
                href="mailto:sandhiyaduckshop@gmail.com?subject=Inquiry%20-%20VaathuKadai" 
                className={styles.contactValue}
                aria-label="Send email to sandhiyaduckshop@gmail.com"
              >
                sandhiyaduckshop@gmail.com
              </a>
            </li>
            <li>
              <span className={styles.contactLabel}>Phone:</span>
              <a 
                href="tel:+918300125550" 
                className={styles.contactValue}
                aria-label="Call +91 8300125550"
              >
                +91 8300125550
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className={styles.bottomRow}>
        <span className={styles.copyright}>
          © {new Date().getFullYear()} VaathuKadai - SDS The Taste of Tamilnadu. All rights reserved.
        </span>
      </div>
    </footer>
  );
}
