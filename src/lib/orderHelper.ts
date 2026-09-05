export interface OrderItem {
  id?: string;
  name: string;
  price: string;
  numericPrice?: number;
  image: string;
  size: string;
  quantity: number;
}

/**
 * Builds tracking stepper steps dynamically from a status string and the order
 * placement date/time. This is the single source of truth for step generation —
 * used by both saveOrderToLocalStorage (initial state) and the order detail page
 * localStorage fallback (re-derived on every load so steps stay accurate).
 */
export function buildStepsFromStatus(
  status: string,
  dateStr: string,
  timeStr: string
): { title: string; time?: string; completed: boolean; active?: boolean }[] {
  const s = (status || "").toLowerCase().replace(/_/g, " ");

  const isDelivered     = s === "delivered" || s === "completed";
  const isCancelled     = s === "cancelled" || s === "canceled";
  const isOutForDelivery= s === "out for delivery" || s === "in transit" || s === "shipped";
  const isPreparing     = s === "preparing food" || s === "processing" || s === "preparing";
  const isConfirmed     = s === "confirmed";
  // Default (just placed)
  const isPlaced        = !isDelivered && !isCancelled && !isOutForDelivery && !isPreparing && !isConfirmed;

  if (isCancelled) {
    return [
      { title: "Order Placed",    time: `${dateStr}, ${timeStr}`, completed: true },
      { title: "Order Cancelled", time: "Cancelled",               completed: true, active: true }
    ];
  }

  return [
    {
      title: "Order Placed",
      time: `${dateStr}, ${timeStr}`,
      completed: true,
      active: isPlaced
    },
    {
      title: "Kitchen Confirmed",
      time: isPlaced ? "Awaiting acceptance" : undefined,
      completed: isConfirmed || isPreparing || isOutForDelivery || isDelivered,
      active: isConfirmed
    },
    {
      title: "Preparing Food",
      time: isPreparing ? "Cooking Now" : undefined,
      completed: isPreparing || isOutForDelivery || isDelivered,
      active: isPreparing
    },
    {
      title: "Out for Local Delivery",
      time: isOutForDelivery ? "Rider on the way" : undefined,
      completed: isOutForDelivery || isDelivered,
      active: isOutForDelivery
    },
    {
      title: "Delivered",
      time: isDelivered ? `${dateStr}, ${timeStr}` : undefined,
      completed: isDelivered,
      active: isDelivered
    }
  ];
}

export interface OrderDetails {
  id: string;
  date: string;
  time: string;
  status: string;
  subtotal: string;
  shipping: string;
  total: string;
  address: {
    name: string;
    street: string;
    cityState: string;
    phone: string;
  };
  payment: {
    type: string;
    cardNo: string;
  };
  steps: {
    title: string;
    time?: string;
    completed: boolean;
    active?: boolean;
  }[];
  items: OrderItem[];
}

export function saveOrderToLocalStorage({
  orderId,
  items,
  subtotal,
  shippingCost,
  totalAmount,
  selectedAddress,
  paymentMethod,
  paymentDetail
}: {
  orderId: string;
  items: any[];
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  selectedAddress?: any;
  paymentMethod?: string;
  paymentDetail?: string;
}): OrderDetails {
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  let addrName = selectedAddress?.name;
  let addrStreet = selectedAddress?.street;
  let addrCityState = selectedAddress?.cityState;
  let addrPhone = selectedAddress?.phone;

  if (!addrStreet && typeof window !== "undefined") {
    try {
      const savedAddresses = JSON.parse(localStorage.getItem("vaathukadai_addresses") || "[]");
      const def = savedAddresses.find((a: any) => a.isDefault) || savedAddresses[0];
      if (def) {
        addrName = addrName || def.name;
        addrStreet = def.street || "";
        addrCityState = def.cityState || [def.district, def.state, def.pincode].filter(Boolean).join(", ");
        addrPhone = addrPhone || def.phone;
      }
    } catch (e) {}
  }

  const userPhone = typeof window !== "undefined" ? localStorage.getItem("user_phone") : "";

  const newOrder: OrderDetails = {
    id: orderId,
    date: dateStr,
    time: timeStr,
    status: "Order Placed",
    subtotal: `₹${subtotal.toFixed(2)}`,
    shipping: `₹${shippingCost.toFixed(2)}`,
    total: `₹${totalAmount.toFixed(2)}`,
    address: {
      name: addrName || "Customer",
      street: addrStreet || "",
      cityState: addrCityState || "",
      phone: addrPhone || userPhone || ""
    },
    payment: {
      type: "Paid",
      cardNo: paymentMethod || "Razorpay Online Payment"
    },
    // Only store the real initial step — steps are rebuilt dynamically from status
    // via buildStepsFromStatus() on every load, so they always reflect the latest state.
    steps: buildStepsFromStatus("Order Placed", dateStr, timeStr),
    items: items.map((i: any) => ({
      id: i.id || (i.name ? i.name.toLowerCase().replace(/[^a-z0-9]/g, "-") : undefined),
      name: i.name || i.title || "Product",
      price: i.price ? (typeof i.price === "number" ? `₹${i.price}` : i.price) : "₹180.00",
      numericPrice: typeof i.numericPrice === "number" ? i.numericPrice : (typeof i.price === "number" ? i.price : (parseFloat(String(i.price).replace(/[^\d.]/g, "")) || 180)),
      image: i.image || (typeof i.thumbnail === "string" ? i.thumbnail : i.thumbnail?.mediaUrl) || "/images/placeholder.png",
      size: i.size || "Standard",
      quantity: i.quantity || 1
    }))
  };

  try {
    const existing: OrderDetails[] = JSON.parse(localStorage.getItem("placed_orders") || "[]");
    const updated = [newOrder, ...existing.filter((o) => o.id !== orderId)];
    localStorage.setItem("placed_orders", JSON.stringify(updated));
  } catch (e) {
    console.error("Error saving placed order:", e);
  }

  return newOrder;
}

export interface OrderETAInfo {
  title: string;
  subtitle: string;
  emoji: string;
  bgGradient: string;
  borderColor: string;
  textColor: string;
  subTextColor: string;
  iconColor: string;
  progressPercent: number;
}

export function calculateOrderETA(createdAtInput?: string | Date, statusInput?: string): OrderETAInfo {
  const createdAt = createdAtInput ? new Date(createdAtInput) : new Date();
  const rawStatus = (statusInput || "PLACED").toUpperCase();
  const now = Date.now();
  const elapsedMinutes = Math.max(0, Math.floor((now - createdAt.getTime()) / (1000 * 60)));

  if (rawStatus === "DELIVERED" || rawStatus === "COMPLETED") {
    return {
      title: "Order Delivered",
      subtitle: "Delivered successfully! Enjoy your meal 🎉",
      emoji: "🎉",
      bgGradient: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
      borderColor: "#86efac",
      textColor: "#166534",
      subTextColor: "#15803d",
      iconColor: "#16a34a",
      progressPercent: 100
    };
  }

  if (rawStatus === "CANCELLED" || rawStatus === "CANCELED") {
    return {
      title: "Order Cancelled",
      subtitle: "This food order has been cancelled",
      emoji: "❌",
      bgGradient: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
      borderColor: "#fca5a5",
      textColor: "#991b1b",
      subTextColor: "#b91c1c",
      iconColor: "#dc2626",
      progressPercent: 0
    };
  }

  if (rawStatus === "OUT_FOR_DELIVERY" || rawStatus === "IN_TRANSIT" || rawStatus === "SHIPPED") {
    return {
      title: "Rider is In Transit",
      subtitle: "Your food is on the way to your delivery address",
      emoji: "🛵",
      bgGradient: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
      borderColor: "#93c5fd",
      textColor: "#1e40af",
      subTextColor: "#1d4ed8",
      iconColor: "#2563eb",
      progressPercent: 75
    };
  }

  if (rawStatus === "PROCESSING" || rawStatus === "PREPARING") {
    return {
      title: "Kitchen Preparing Food",
      subtitle: "Chef is cooking your fresh delicacies right now",
      emoji: "🍳",
      bgGradient: "linear-gradient(135deg, #fefce8 0%, #fef9c3 100%)",
      borderColor: "#fde047",
      textColor: "#854d0e",
      subTextColor: "#a16207",
      iconColor: "#ca8a04",
      progressPercent: 45
    };
  }

  return {
    title: "Order Placed",
    subtitle: "Restaurant has received your order and is accepting it",
    emoji: "🛵",
    bgGradient: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
    borderColor: "#fed7aa",
    textColor: "#9a3412",
    subTextColor: "#c2410c",
    iconColor: "#ea580c",
    progressPercent: 20
  };
}

export function mapApiOrderToDetails(apiOrder: any): OrderDetails {
  // Backend sends timestamps in UTC but WITHOUT 'Z' suffix.
  // Appending 'Z' forces JavaScript to parse as UTC so toLocaleTimeString()
  // correctly converts to the user's local timezone (e.g. IST = UTC+5:30).
  const parseUTC = (ts: string | undefined) => {
    if (!ts) return new Date();
    return new Date(ts.endsWith("Z") || ts.includes("+") ? ts : ts + "Z");
  };
  const createdAt = parseUTC(apiOrder.createdAt);
  const dateStr = createdAt.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  const timeStr = createdAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  const formatOffsetTime = (minutesOffset: number) => {
    const offsetDate = new Date(createdAt.getTime() + minutesOffset * 60 * 1000);
    return offsetDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  };

  const rawStatus = (apiOrder.orderStatus || "PLACED").toUpperCase();
  
  let status = "In Transit";
  if (rawStatus === "DELIVERED" || rawStatus === "COMPLETED") {
    status = "Delivered";
  } else if (rawStatus === "CANCELLED" || rawStatus === "CANCELED") {
    status = "Cancelled";
  } else if (rawStatus === "OUT_FOR_DELIVERY" || rawStatus === "IN_TRANSIT" || rawStatus === "SHIPPED") {
    status = "Out for Delivery";
  } else if (rawStatus === "PROCESSING" || rawStatus === "PREPARING") {
    status = "Preparing Food";
  } else if (rawStatus === "CONFIRMED") {
    status = "Confirmed";
  } else {
    status = "Order Placed";
  }

  const isCancelled = status === "Cancelled";
  const isDelivered = status === "Delivered";
  const isOutForDelivery = rawStatus === "OUT_FOR_DELIVERY" || rawStatus === "IN_TRANSIT" || rawStatus === "SHIPPED";
  const isPreparing = rawStatus === "PROCESSING" || rawStatus === "PREPARING";
  const isConfirmed = rawStatus === "CONFIRMED";
  const isPlaced = rawStatus === "PLACED" || rawStatus === "PENDING";

  const steps = isCancelled ? [
    { title: "Order Placed", time: `${dateStr}, ${timeStr}`, completed: true },
    { title: "Order Cancelled", time: "Cancelled", completed: true, active: true }
  ] : [
    { 
      title: "Order Placed", 
      time: `${dateStr}, ${timeStr}`, 
      completed: true,
      active: isPlaced
    },
    { 
      title: "Kitchen Confirmed", 
      time: isPlaced ? "Awaiting acceptance" : formatOffsetTime(2), 
      completed: isConfirmed || isPreparing || isOutForDelivery || isDelivered,
      active: isConfirmed
    },
    { 
      title: "Preparing Food", 
      time: isDelivered || isOutForDelivery ? formatOffsetTime(12) : (isPreparing ? "Cooking Now" : undefined), 
      completed: isPreparing || isOutForDelivery || isDelivered, 
      active: isPreparing 
    },
    { 
      title: "Out for Local Delivery", 
      time: isDelivered ? formatOffsetTime(22) : (isOutForDelivery ? "Rider on the way" : undefined), 
      completed: isOutForDelivery || isDelivered, 
      active: isOutForDelivery 
    },
    { 
      title: "Delivered", 
      time: isDelivered ? formatOffsetTime(30) : undefined, 
      completed: isDelivered, 
      active: isDelivered 
    }
  ];

  const addr = apiOrder.deliveryAddress;
  let addrName = addr?.customerName;
  let addrStreet = [addr?.addressLine1, addr?.addressLine2].filter(Boolean).join(", ");
  let addrCityState = [addr?.district, addr?.state, addr?.pincode].filter(Boolean).join(", ");
  let addrPhone = addr?.phoneNumber;

  if (!addrStreet && typeof window !== "undefined") {
    try {
      const savedAddresses = JSON.parse(localStorage.getItem("vaathukadai_addresses") || "[]");
      const def = savedAddresses.find((a: any) => a.isDefault) || savedAddresses[0];
      if (def) {
        addrName = addrName || def.name;
        addrStreet = def.street || "";
        addrCityState = def.cityState || [def.district, def.state, def.pincode].filter(Boolean).join(", ");
        addrPhone = addrPhone || def.phone;
      }
    } catch (e) {}
  }

  const userPhone = typeof window !== "undefined" ? localStorage.getItem("user_phone") : "";

  const addressObj = {
    name: addrName || "Customer",
    street: addrStreet || "",
    cityState: addrCityState || "",
    phone: addrPhone || userPhone || ""
  };

  const rawPaymentStatus = (apiOrder.paymentStatus || "").toUpperCase();
  const isPaid = rawPaymentStatus === "PAID" || rawPaymentStatus === "SUCCESS";
  const paymentMethodName = apiOrder.payments?.[0]?.paymentMethod || "Razorpay Online Payment";

  const items = Array.isArray(apiOrder.items) ? apiOrder.items.map((i: any) => ({
    id: i.product?.id || (i.product?.title ? i.product.title.toLowerCase().replace(/[^a-z0-9]/g, "-") : undefined),
    name: i.product?.title || "Food Item",
    // Store as per-unit price string (not line total) so it stays consistent with numericPrice
    price: `₹${(i.unitPrice || 0).toFixed(2)}`,
    numericPrice: i.unitPrice || 180,
    image: i.product?.thumbnail?.mediaUrl || (typeof i.product?.thumbnail === "string" ? i.product.thumbnail : "/images/placeholder.png"),
    size: "Standard",
    quantity: i.quantity || 1
  })) : [];

  return {
    id: apiOrder.id,
    date: dateStr,
    time: timeStr,
    status,
    subtotal: `₹${(apiOrder.itemTotal || 0).toFixed(2)}`,
    shipping: `₹${(apiOrder.deliveryFee || 0).toFixed(2)}`,
    total: `₹${(apiOrder.grandTotal || 0).toFixed(2)}`,
    address: addressObj,
    payment: {
      type: isPaid ? "Paid" : "Unpaid",
      cardNo: paymentMethodName
    },
    steps,
    items
  };
}

export function cancelOrderInStorage(orderId: string): boolean {
  try {
    const existing: OrderDetails[] = JSON.parse(localStorage.getItem("placed_orders") || "[]");
    const updated = existing.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          status: "Cancelled",
          steps: [
            { title: "Order Placed", time: o.date, completed: true },
            { title: "Order Cancelled", time: "Just now", completed: true, active: true }
          ]
        };
      }
      return o;
    });
    localStorage.setItem("placed_orders", JSON.stringify(updated));
    return true;
  } catch (e) {
    console.error("Error cancelling order:", e);
    return false;
  }
}
