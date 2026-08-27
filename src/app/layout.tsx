import type { Metadata } from "next";
import localFont from "next/font/local";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import CartSidebar from "@/components/CartSidebar";
import WishlistSidebar from "@/components/WishlistSidebar";
import LoginModal from "@/components/LoginModal";
import Footer from "@/components/Footer";
import ThemeProvider from "@/components/ThemeProvider";
import ApolloWrapper from "@/components/ApolloWrapper";
import "./globals.css";

const fellix = localFont({
  src: [
    {
      path: "../../public/font/Fellix-TRIAL-Thin.otf",
      weight: "100",
      style: "normal",
    },
    {
      path: "../../public/font/Fellix-TRIAL-Light.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/font/Fellix-TRIAL-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/font/Fellix-TRIAL-Medium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/font/Fellix-TRIAL-SemiBold.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/font/Fellix-TRIAL-Bold.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../public/font/Fellix-TRIAL-ExtraBold.otf",
      weight: "800",
      style: "normal",
    },
    {
      path: "../../public/font/Fellix-TRIAL-Black.otf",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-fellix",
});

export const metadata: Metadata = {
  title: "VaathuKadai - SDS The Taste of Tamilnadu",
  description: "Authentic Tamil Nadu delicacies delivered fresh - Duck Fry, Duck Gravy, Nattukozhi, Kudal, Biryani, and Parotta.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fellix.variable}>
      <body>
        <ApolloWrapper>
          <WishlistProvider>
            <CartProvider>
              <ThemeProvider />
              {children}
              <CartSidebar />
              <WishlistSidebar />
              <LoginModal />
              <Footer />
            </CartProvider>
          </WishlistProvider>
        </ApolloWrapper>
      </body>
    </html>
  );
}

