"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useQuery, useMutation, useApolloClient } from "@apollo/client/react";
import { 
  GET_ME, 
  GET_MY_CART, 
  GET_MY_ADDRESSES, 
  ADD_TO_CART, 
  UPDATE_CART_ITEM, 
  REMOVE_FROM_CART, 
  APPLY_COUPON_TO_CART,
  CREATE_USER_ADDRESS
} from "@/lib/queries";
import { getProductPrice } from "@/lib/portionHelper";
import { extractProductImage } from "@/lib/imageHelper";

export interface CartItem {
  id: string;
  name: string;
  subtitle: string;
  price: string;
  numericPrice: number;
  image: string;
  quantity: number;
  size: string;
  color: string;
}

export interface Address {
  id: string;
  name: string;
  street: string;
  cityState: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  avatar: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string, size: string, color: string) => void;
  updateQuantity: (id: string, size: string, color: string, quantity: number) => void;
  clearCart: () => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  cartCount: number;
  subtotal: number;
  shippingCost: number;
  deliveryFee: number;
  appliedCoupon: string | null;
  discountAmount: number;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  addresses: Address[];
  selectedAddressId: string | null;
  selectAddress: (id: string) => void;
  addAddress: (address: Omit<Address, "id" | "isDefault"> & { isDefault?: boolean }) => void;
  deleteAddress: (id: string) => void;
  setAddressAsDefault: (id: string) => void;
  
  // Auth Integration
  isLoggedIn: boolean;
  user: UserProfile | null;
  login: (userData: any) => void;
  logout: () => void;
  isLoginModalOpen: boolean;
  setLoginModalOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const client = useApolloClient();

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"));
  }, []);

  // Queries
  const { data: meData } = useQuery<any>(GET_ME, { skip: !isLoggedIn });
  const { data: cartData, refetch: refetchCart } = useQuery<any>(GET_MY_CART, { skip: !isLoggedIn });
  const { data: addressesData, refetch: refetchAddresses } = useQuery<any>(GET_MY_ADDRESSES, { skip: !isLoggedIn });

  // Mutations
  const [addToCartMut] = useMutation<any>(ADD_TO_CART);
  const [updateCartItemMut] = useMutation<any>(UPDATE_CART_ITEM);
  const [removeFromCartMut] = useMutation<any>(REMOVE_FROM_CART);
  const [applyCouponMut] = useMutation<any>(APPLY_COUPON_TO_CART);
  const [createAddressMut] = useMutation<any>(CREATE_USER_ADDRESS);

  const [localUser, setLocalUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const phone = localStorage.getItem("user_phone");
    setIsLoggedIn(!!token);
    if (token && phone && !meData?.me) {
      setLocalUser({
        name: `User ${phone}`,
        email: `user_${phone.slice(-4)}@vaathukadai.com`,
        phone: `+91 ${phone}`,
        avatar: "/images/profile.png"
      });
    }
  }, [meData]);

  // Derived State
  const user: UserProfile | null = meData?.me ? {
    name: meData.me.name || `User ${meData.me.mobilenumber}`,
    email: meData.me.email || `user_${meData.me.mobilenumber?.slice(-4)}@vaathukadai.com`,
    phone: meData.me.mobilenumber || "",
    avatar: "/images/profile.png"
  } : (isLoggedIn ? (localUser || {
    name: "User " + (typeof window !== "undefined" ? localStorage.getItem("user_phone") || "8300125550" : "8300125550"),
    email: "sandhiyaduckshop@gmail.com",
    phone: "+91 " + (typeof window !== "undefined" ? localStorage.getItem("user_phone") || "8300125550" : "8300125550"),
    avatar: "/images/profile.png"
  }) : null);

  const [localCart, setLocalCart] = useState<CartItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("vaathukadai_cart");
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLocalCart(parsed);
        }
      }
    } catch (e) {
      console.warn("Error loading cart from localStorage", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Persist localCart to localStorage on changes
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem("vaathukadai_cart", JSON.stringify(localCart));
    } catch (e) {
      console.warn("Error saving cart to localStorage", e);
    }
  }, [localCart, isInitialized]);

// Helper to strip generated variant suffixes for backend GraphQL queries requiring valid UUIDs
const getCleanProductId = (id: string): string => {
  return id.replace(/-(quarter|half|full)$/, "");
};

  // Sync with backend cart if logged in and backend returns data
  useEffect(() => {
    if (!isLoggedIn) return;
    if (cartData?.myCart?.items?.length) {
      setLocalCart((prevLocal) => {
        const backendItems: CartItem[] = cartData.myCart.items.map((item: any) => {
          const prod = item.product;
          const cleanProdId = prod.id;
          const matchingLocal = prevLocal.find((l) => getCleanProductId(l.id) === cleanProdId);

          const calculatedPrice = getProductPrice(prod);
          const finalNumPrice = matchingLocal && matchingLocal.numericPrice > 0 
            ? matchingLocal.numericPrice 
            : (calculatedPrice > 0 ? calculatedPrice : 180);

          const finalName = matchingLocal ? matchingLocal.name : prod.title;
          const finalSize = matchingLocal ? matchingLocal.size : "Standard";
          const finalPriceStr = matchingLocal ? matchingLocal.price : `₹${finalNumPrice}`;
          const finalId = matchingLocal ? matchingLocal.id : prod.id;

          return {
            id: finalId,
            name: finalName,
            subtitle: prod.subtitle || "",
            price: finalPriceStr,
            numericPrice: finalNumPrice,
            image: matchingLocal?.image || extractProductImage(prod),
            quantity: item.quantity,
            size: finalSize,
            color: "Default"
          };
        });
        return backendItems;
      });
    }
  }, [cartData, isLoggedIn]);

  const cartItems = isLoggedIn ? localCart : [];

  const [localAddresses, setLocalAddresses] = useState<Address[]>([
    {
      id: "ADDR-1",
      name: "Home - Default",
      street: "Door No. 12, Main Road, Sector 4",
      cityState: "Chennai, Tamil Nadu 600001",
      country: "India",
      phone: "+91 8300125550",
      isDefault: true
    }
  ]);

  const addresses: Address[] = isLoggedIn ? (addressesData?.myAddresses?.length ? addressesData.myAddresses.map((addr: any) => ({
    id: addr.id,
    name: addr.customerName,
    street: `${addr.addressLine1} ${addr.addressLine2 || ""}`.trim(),
    cityState: `${addr.district}, ${addr.state} ${addr.pincode}`,
    country: "India",
    phone: addr.phoneNumber,
    isDefault: addr.isPrimary
  })) : localAddresses) : [];

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>("ADDR-1");

  useEffect(() => {
    if (addresses.length > 0 && (!selectedAddressId || !addresses.some(a => a.id === selectedAddressId))) {
      const defaultAddr = addresses.find(a => a.isDefault);
      setSelectedAddressId(defaultAddr ? defaultAddr.id : addresses[0].id);
    }
  }, [addresses, selectedAddressId]);

  const login = (userData: any) => {
    setIsLoggedIn(true);
  };

  const logout = () => {
    // 1. Clear tokens & user data
    localStorage.removeItem("token");
    localStorage.removeItem("user_phone");

    // 2. Clear stored user items
    try {
      localStorage.removeItem("vaathukadai_cart");
      localStorage.removeItem("vaathukadai_wishlist");
      localStorage.removeItem("placed_orders");
      localStorage.removeItem("vaathukadai_addresses");
    } catch (e) {}

    // 3. Reset all context states
    setIsLoggedIn(false);
    setLocalUser(null);
    setLocalCart([]);
    setSelectedAddressId(null);

    // 4. Broadcast logout event to clear other contexts (e.g., WishlistContext)
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("user_logout"));
    }

    // 5. Reset Apollo Store
    try { client.resetStore(); } catch (e) {}
  };

  const addToCart = async (item: Omit<CartItem, "quantity">) => {
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
    setLocalCart((prev) => {
      const existingIndex = prev.findIndex((i) => i.id === item.id && i.size === item.size);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }
      return [...prev, { ...item, quantity: 1 }];
    });

    if (isLoggedIn) {
      try {
        const cleanId = getCleanProductId(item.id);
        await addToCartMut({ variables: { productId: cleanId, quantity: 1 } });
        refetchCart();
      } catch (e) {
        console.warn("Backend sync note:", e);
      }
    }
  };

  const removeFromCart = async (id: string, size: string, color: string) => {
    setLocalCart((prev) => prev.filter((i) => !(i.id === id && i.size === size)));

    if (isLoggedIn) {
      try {
        const cleanId = getCleanProductId(id);
        await removeFromCartMut({ variables: { productId: cleanId } });
        refetchCart();
      } catch (e) {
        console.warn("Backend sync note:", e);
      }
    }
  };

  const updateQuantity = async (id: string, size: string, color: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id, size, color);
      return;
    }
    setLocalCart((prev) =>
      prev.map((i) => (i.id === id && i.size === size ? { ...i, quantity } : i))
    );

    if (isLoggedIn) {
      try {
        const cleanId = getCleanProductId(id);
        await updateCartItemMut({ variables: { productId: cleanId, quantity } });
        refetchCart();
      } catch (e) {
        console.warn("Backend sync note:", e);
      }
    }
  };

  const clearCart = () => {
    setLocalCart([]);
    try {
      localStorage.removeItem("vaathukadai_cart");
    } catch (e) {}
  };

  const applyCoupon = async (code: string): Promise<boolean> => {
    if (code.toUpperCase() === "FREESHIP" || code.toUpperCase() === "DISCOUNT10") {
      return true;
    }
    if (!isLoggedIn) return false;
    try {
      const { data } = await applyCouponMut({ variables: { code } });
      refetchCart();
      return !!data?.applyCouponToCart;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const removeCoupon = () => {
  };

  const addAddress = async (newAddrData: Omit<Address, "id" | "isDefault"> & { isDefault?: boolean }) => {
    const newAddrObj: Address = {
      id: `ADDR-${Date.now()}`,
      name: newAddrData.name,
      street: newAddrData.street,
      cityState: newAddrData.cityState,
      country: newAddrData.country || "India",
      phone: newAddrData.phone,
      isDefault: newAddrData.isDefault ?? true
    };

    setLocalAddresses((prev) => {
      if (newAddrObj.isDefault) {
        return [newAddrObj, ...prev.map((a) => ({ ...a, isDefault: false }))];
      }
      return [...prev, newAddrObj];
    });
    setSelectedAddressId(newAddrObj.id);

    if (isLoggedIn) {
      try {
        await createAddressMut({ 
          variables: { 
            input: {
              customerName: newAddrData.name,
              phoneNumber: newAddrData.phone,
              addressLine1: newAddrData.street,
              addressLine2: "",
              district: newAddrData.cityState.split(",")[0] || "",
              state: newAddrData.cityState.split(",")[1]?.trim() || "",
              pincode: newAddrData.cityState.split(" ").pop() || "",
              isPrimary: newAddrData.isDefault || false
            }
          } 
        });
        refetchAddresses();
      } catch (e) {
        console.warn("Backend address note:", e);
      }
    }
  };

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
  };

  const deleteAddress = (id: string) => {
  };

  const setAddressAsDefault = (id: string) => {
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => {
    const itemPrice = typeof item.numericPrice === "number" && !isNaN(item.numericPrice) 
      ? item.numericPrice 
      : (parseFloat(String(item.price).replace(/[^\d.]/g, "")) || 0);
    return sum + itemPrice * item.quantity;
  }, 0);
  const discountAmount = cartData?.myCart?.billSummary?.discountApplied || 0;
  
  // Checking if there are applied coupons returned
  const appliedCoupons = cartData?.myCart?.appliedCoupons;
  const appliedCoupon = appliedCoupons?.length ? appliedCoupons[0].code : null;

  // Dynamically fetch deliveryFee from backend GraphQL myCart (fallback to 99)
  const backendDeliveryFee = cartData?.myCart?.billSummary?.deliveryFee ?? cartData?.myCart?.deliveryFee ?? null;
  const deliveryFee = (backendDeliveryFee != null && Number(backendDeliveryFee) > 0) ? Number(backendDeliveryFee) : 99;
  const shippingCost = cartItems.length > 0 ? (appliedCoupon === "FREESHIP" ? 0 : deliveryFee) : 0;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isSidebarOpen,
        setSidebarOpen,
        cartCount,
        subtotal,
        shippingCost,
        deliveryFee,
        appliedCoupon,
        discountAmount,
        applyCoupon,
        removeCoupon,
        addresses,
        selectedAddressId,
        selectAddress,
        addAddress,
        deleteAddress,
        setAddressAsDefault,
        
        isLoggedIn,
        user,
        login,
        logout,
        isLoginModalOpen,
        setLoginModalOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
