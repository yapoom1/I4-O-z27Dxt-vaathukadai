"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useApolloClient } from "@apollo/client/react";
import { 
  GET_ME, 
  UPDATE_ME,
  GET_MY_CART, 
  GET_MY_ADDRESSES, 
  ADD_TO_CART, 
  UPDATE_CART_ITEM, 
  REMOVE_FROM_CART, 
  APPLY_COUPON_TO_CART,
  CREATE_USER_ADDRESS,
  UPDATE_USER_ADDRESS,
  DELETE_USER_ADDRESS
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
  addressLine2?: string;
  district: string;
  state: string;
  pincode: string;
  cityState?: string;
  country?: string;
  phone: string;
  isDefault: boolean;
  // New optional location fields
  latitude?: number;
  longitude?: number;
  placeId?: string;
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
  selectedAddress: Address | null;
  selectAddress: (id: string) => void;
  addAddress: (address: Omit<Address, "id" | "isDefault"> & { isDefault?: boolean }) => void;
  updateAddress: (id: string, address: Omit<Address, "id">) => void;
  deleteAddress: (id: string) => void;
  setAddressAsDefault: (id: string) => void;
  
  // Auth Integration
  isLoggedIn: boolean;
  isAuthReady: boolean;
  user: UserProfile | null;
  userProfile: UserProfile | null;
  login: (userData: any) => void;
  logout: () => void;
  updateUserProfile: (profile: Partial<UserProfile>) => Promise<boolean>;
  isLoginModalOpen: boolean;
  setLoginModalOpen: (open: boolean) => void;
  isInitialized: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const client = useApolloClient();

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    setIsLoggedIn(!!token);
    setIsAuthReady(true);
  }, []);

  // Queries
  const { data: meData, refetch: refetchMe } = useQuery<any>(GET_ME, { skip: !isLoggedIn });
  const { data: cartData, refetch: refetchCart } = useQuery<any>(GET_MY_CART, { skip: !isLoggedIn });
  const { data: addressesData, refetch: refetchAddresses } = useQuery<any>(GET_MY_ADDRESSES, { skip: !isLoggedIn, fetchPolicy: "network-only" });

  // Mutations
  const [updateMeMut] = useMutation<any>(UPDATE_ME);
  const [addToCartMut] = useMutation<any>(ADD_TO_CART);
  const [updateCartItemMut] = useMutation<any>(UPDATE_CART_ITEM);
  const [removeFromCartMut] = useMutation<any>(REMOVE_FROM_CART);
  const [applyCouponMut] = useMutation<any>(APPLY_COUPON_TO_CART);
  const [createAddressMut] = useMutation<any>(CREATE_USER_ADDRESS);
  const [updateAddressMut] = useMutation<any>(UPDATE_USER_ADDRESS);
  const [deleteAddressMut] = useMutation<any>(DELETE_USER_ADDRESS);

  const [localUser, setLocalUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const phone = localStorage.getItem("user_phone") || "";
    const savedProfileStr = localStorage.getItem("vaathukadai_user_profile");
    setIsLoggedIn(!!token);

    if (savedProfileStr) {
      try {
        setLocalUser(JSON.parse(savedProfileStr));
      } catch (e) {}
    } else if (token || phone) {
      setLocalUser({
        name: phone ? `User ${phone}` : "Customer",
        email: "",
        phone: phone ? (phone.startsWith("+") ? phone : `+91 ${phone}`) : "",
        avatar: "/images/profile.png"
      });
    }
  }, [meData]);

  const updateUserProfile = async (updatedData: Partial<UserProfile>): Promise<boolean> => {
    setLocalUser((prev) => {
      const updated: UserProfile = {
        name: updatedData.name ?? prev?.name ?? "",
        email: updatedData.email ?? prev?.email ?? "",
        phone: updatedData.phone ?? prev?.phone ?? "",
        avatar: updatedData.avatar ?? prev?.avatar ?? "/images/profile.png",
      };
      try {
        localStorage.setItem("vaathukadai_user_profile", JSON.stringify(updated));
        if (updated.phone) {
          localStorage.setItem("user_phone", updated.phone.replace(/\D/g, ""));
        }
      } catch (e) {}
      return updated;
    });

    if (isLoggedIn) {
      try {
        const cleanPhone = updatedData.phone ? updatedData.phone.replace(/\D/g, "") : undefined;
        await updateMeMut({
          variables: {
            input: {
              ...(updatedData.name ? { name: updatedData.name } : {}),
              ...(updatedData.email ? { email: updatedData.email } : {}),
              ...(cleanPhone ? { mobilenumber: cleanPhone } : {}),
            }
          }
        });
        await refetchMe();
        return true;
      } catch (err) {
        console.error("Failed to update user profile in backend:", err);
        return false;
      }
    }
    return true;
  };

  // Derived State (Memoized to prevent infinite re-render loops in consumers)
  const user: UserProfile | null = useMemo(() => {
    const savedPhone = typeof window !== "undefined" ? localStorage.getItem("user_phone") : "";
    if (meData?.me) {
      return {
        name: meData.me.name || localUser?.name || (meData.me.mobilenumber ? `User ${meData.me.mobilenumber}` : "Customer"),
        email: meData.me.email || localUser?.email || "",
        phone: meData.me.mobilenumber ? (meData.me.mobilenumber.startsWith("+") ? meData.me.mobilenumber : `+91 ${meData.me.mobilenumber}`) : (localUser?.phone || (savedPhone ? `+91 ${savedPhone}` : "")),
        avatar: localUser?.avatar || "/images/profile.png"
      };
    }
    if (isLoggedIn) {
      return localUser || {
        name: savedPhone ? `User ${savedPhone}` : "Customer",
        email: "",
        phone: savedPhone ? (savedPhone.startsWith("+") ? savedPhone : `+91 ${savedPhone}`) : "",
        avatar: "/images/profile.png"
      };
    }
    return null;
  }, [meData, isLoggedIn, localUser]);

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

  const [localAddresses, setLocalAddresses] = useState<Address[]>([]);

  // Load stored addresses from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("vaathukadai_addresses");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLocalAddresses(parsed);
        }
      }
    } catch (e) {}
  }, []);

  // Save localAddresses to localStorage on change
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem("vaathukadai_addresses", JSON.stringify(localAddresses));
    } catch (e) {}
  }, [localAddresses, isInitialized]);

  // Sync backend addresses to localAddresses state
  useEffect(() => {
    if (addressesData?.myAddresses) {
      const mapped: Address[] = addressesData.myAddresses.map((addr: any) => ({
        id: addr.id,
        name: addr.customerName,
        street: addr.addressLine1 || "",
        addressLine2: addr.addressLine2 || "",
        district: addr.district || "",
        state: addr.state || "",
        pincode: addr.pincode || "",
        cityState: [addr.district, addr.state, addr.pincode].filter(Boolean).join(", "),
        country: "India",
        phone: addr.phoneNumber,
        isDefault: addr.isPrimary
      }));
      setLocalAddresses(mapped);
    }
  }, [addressesData]);

  const addresses: Address[] = localAddresses;

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  useEffect(() => {
    if (addresses.length > 0 && (!selectedAddressId || !addresses.some(a => a.id === selectedAddressId))) {
      const defaultAddr = addresses.find(a => a.isDefault);
      setSelectedAddressId(defaultAddr ? defaultAddr.id : addresses[0].id);
    }
  }, [addresses, selectedAddressId]);

  const selectedAddress = addresses.find(a => a.id === selectedAddressId) || (addresses.length > 0 ? addresses[0] : null);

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
      localStorage.removeItem("vaathukadai_user_profile");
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
        return prev.map((cartItem, idx) =>
          idx === existingIndex
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });

    if (isLoggedIn) {
      try {
        const cleanId = getCleanProductId(item.id);
        await addToCartMut({ variables: { productId: cleanId, quantity: 1 } });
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
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }

    const cityStateComputed = newAddrData.cityState || [newAddrData.district, newAddrData.state, newAddrData.pincode].filter(Boolean).join(", ");
    const newAddrObj: Address = {
      id: `ADDR-${Date.now()}`,
      name: newAddrData.name,
      street: newAddrData.street,
      addressLine2: newAddrData.addressLine2 || "",
      district: newAddrData.district || "",
      state: newAddrData.state || "",
      pincode: newAddrData.pincode || "",
      cityState: cityStateComputed,
      country: newAddrData.country || "India",
      phone: newAddrData.phone,
      isDefault: newAddrData.isDefault ?? true,
      latitude: newAddrData.latitude,
      longitude: newAddrData.longitude,
      placeId: newAddrData.placeId,
    };

    setLocalAddresses((prev) => {
      if (newAddrObj.isDefault) {
        return [newAddrObj, ...prev.map((a) => ({ ...a, isDefault: false }))];
      }
      return [...prev, newAddrObj];
    });
    setSelectedAddressId(newAddrObj.id);

    try {
      const latLong = newAddrData.latitude && newAddrData.longitude ? `${newAddrData.latitude},${newAddrData.longitude}` : undefined;
      await createAddressMut({ 
        variables: { 
          input: {
            customerName: newAddrData.name,
            phoneNumber: newAddrData.phone,
            addressLine1: newAddrData.street,
            addressLine2: newAddrData.addressLine2 || "",
            district: newAddrData.district || "",
            state: newAddrData.state || "",
            pincode: newAddrData.pincode || "",
            isPrimary: newAddrData.isDefault || false,
            ...(latLong ? { latLong } : {}),
            ...(newAddrData.addressLine2 ? { landmark: newAddrData.addressLine2 } : {})
          }
        } 
      });
      await refetchAddresses();
    } catch (e) {
      console.warn("Backend address note:", e);
    }
  };

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
  };

  const updateAddress = async (id: string, updatedAddrData: Omit<Address, "id">) => {
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }

    const cityStateComputed = updatedAddrData.cityState || [updatedAddrData.district, updatedAddrData.state, updatedAddrData.pincode].filter(Boolean).join(", ");
    setLocalAddresses((prev) =>
      prev.map((addr) => {
        if (addr.id === id) {
          return { ...addr, ...updatedAddrData, cityState: cityStateComputed, id };
        } else if (updatedAddrData.isDefault) {
          return { ...addr, isDefault: false };
        }
        return addr;
      })
    );

    if (!id.startsWith("ADDR-")) {
      try {
        const latLong = updatedAddrData.latitude && updatedAddrData.longitude ? `${updatedAddrData.latitude},${updatedAddrData.longitude}` : undefined;
        await updateAddressMut({
          variables: {
            id,
            input: {
              customerName: updatedAddrData.name,
              phoneNumber: updatedAddrData.phone,
              addressLine1: updatedAddrData.street,
              addressLine2: updatedAddrData.addressLine2 || "",
              district: updatedAddrData.district || "",
              state: updatedAddrData.state || "",
              pincode: updatedAddrData.pincode || "",
              isPrimary: updatedAddrData.isDefault || false,
              ...(latLong ? { latLong } : {}),
              ...(updatedAddrData.addressLine2 ? { landmark: updatedAddrData.addressLine2 } : {})
            }
          }
        });
        await refetchAddresses();
      } catch (e) {
        console.warn("Backend update address note:", e);
      }
    }
  };

  const deleteAddress = async (id: string) => {
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }

    setLocalAddresses((prev) => prev.filter((a) => a.id !== id));
    if (selectedAddressId === id) {
      const remaining = localAddresses.filter((a) => a.id !== id);
      setSelectedAddressId(remaining.length > 0 ? remaining[0].id : null);
    }

    if (!id.startsWith("ADDR-")) {
      try {
        await deleteAddressMut({ 
          variables: { id },
          update(cache: any) {
            const normalizedId = cache.identify({ id, __typename: 'UserAddressType' }) || cache.identify({ id, __typename: 'UserAddress' });
            if (normalizedId) {
              cache.evict({ id: normalizedId });
            }
            cache.gc();
          }
        });
        await refetchAddresses();
      } catch (e) {
        console.warn("Backend delete address note:", e);
      }
    }
  };

  const setAddressAsDefault = (id: string) => {
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }

    setLocalAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
    setSelectedAddressId(id);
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

  // Dynamically fetch deliveryFee from backend GraphQL myCart (fallback to 1)
  const backendDeliveryFee = cartData?.myCart?.billSummary?.deliveryFee ?? cartData?.myCart?.deliveryFee ?? null;
  const deliveryFee = (backendDeliveryFee != null && Number(backendDeliveryFee) > 0) ? Number(backendDeliveryFee) : 1;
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
        selectedAddress,
        selectAddress,
        addAddress,
        updateAddress,
        deleteAddress,
        setAddressAsDefault,
        
        isLoggedIn,
        isAuthReady,
        user,
        userProfile: user,
        login,
        logout,
        updateUserProfile,
        isLoginModalOpen,
        setLoginModalOpen,
        isInitialized,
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
