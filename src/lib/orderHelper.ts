export interface OrderItem {
  name: string;
  price: string;
  image: string;
  size: string;
  quantity: number;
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

  const newOrder: OrderDetails = {
    id: orderId,
    date: dateStr,
    time: timeStr,
    status: "In Transit",
    subtotal: `₹${subtotal.toFixed(2)}`,
    shipping: `₹${shippingCost.toFixed(2)}`,
    total: `₹${totalAmount.toFixed(2)}`,
    address: {
      name: selectedAddress?.name || "Customer",
      street: selectedAddress?.street || "Main St, Sector 4",
      cityState: selectedAddress?.cityState || "Chennai, Tamil Nadu 600001",
      phone: selectedAddress?.phone || "+91 8300125550"
    },
    payment: {
      type: paymentMethod || "Cash on Delivery (COD)",
      cardNo: paymentDetail || "Pay on Delivery"
    },
    steps: [
      { title: "Order Placed", time: `${dateStr}, ${timeStr}`, completed: true },
      { title: "Payment Confirmed", time: `${dateStr}, ${timeStr}`, completed: true },
      { title: "Processed & Packed", time: `${dateStr}, ${timeStr}`, completed: true },
      { title: "In Transit", time: `${dateStr}, ${timeStr}`, completed: true, active: true },
      { title: "Delivered", completed: false }
    ],
    items: items.map((i: any) => ({
      name: i.name || i.title || "Product",
      price: i.price ? (typeof i.price === "number" ? `₹${i.price}` : i.price) : "₹180.00",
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
    const remaining = Math.max(3, 10 - Math.max(0, elapsedMinutes - 20));
    return {
      title: "Rider is On The Way",
      subtitle: `Arriving at your doorstep in ~${remaining} mins`,
      emoji: "🛵",
      bgGradient: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
      borderColor: "#fed7aa",
      textColor: "#9a3412",
      subTextColor: "#c2410c",
      iconColor: "#ea580c",
      progressPercent: 80
    };
  }

  if (rawStatus === "PROCESSING" || rawStatus === "PREPARING") {
    const remaining = Math.max(8, 25 - elapsedMinutes);
    return {
      title: "Food is Cooking Fresh",
      subtitle: `Chef preparing dishes • Arriving in ~${remaining} mins`,
      emoji: "🍳",
      bgGradient: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
      borderColor: "#fed7aa",
      textColor: "#9a3412",
      subTextColor: "#c2410c",
      iconColor: "#ea580c",
      progressPercent: 55
    };
  }

  if (rawStatus === "CONFIRMED") {
    const remaining = Math.max(15, 30 - elapsedMinutes);
    return {
      title: "Kitchen Confirmed",
      subtitle: `Order accepted • Arriving in ~${remaining} mins`,
      emoji: "👨‍🍳",
      bgGradient: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
      borderColor: "#fed7aa",
      textColor: "#9a3412",
      subTextColor: "#c2410c",
      iconColor: "#ea580c",
      progressPercent: 35
    };
  }

  // Default: PLACED / PENDING
  const remaining = Math.max(5, 30 - elapsedMinutes);
  return {
    title: "Estimated Live Delivery",
    subtitle: `Arriving in ~${Math.max(1, remaining - 5)} - ${remaining} mins`,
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
  const createdAt = apiOrder.createdAt ? new Date(apiOrder.createdAt) : new Date();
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
  const addressObj = {
    name: addr?.customerName || "Customer",
    street: [addr?.addressLine1, addr?.addressLine2].filter(Boolean).join(", ") || "Local Street Address",
    cityState: [addr?.district, addr?.state, addr?.pincode].filter(Boolean).join(", ") || "Tamil Nadu, IN",
    phone: addr?.phoneNumber || ""
  };

  const items = Array.isArray(apiOrder.items) ? apiOrder.items.map((i: any) => ({
    name: i.product?.title || "Food Item",
    price: `₹${((i.unitPrice || 0) * (i.quantity || 1)).toFixed(2)}`,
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
      type: apiOrder.paymentStatus ? `Payment (${apiOrder.paymentStatus})` : "Cash / UPI on Delivery",
      cardNo: "Local Street Delivery"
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
