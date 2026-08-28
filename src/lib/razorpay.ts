let razorpayScriptPromise: Promise<boolean> | null = null;

// Razorpay Helper Utility for Next.js App Router
export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if ((window as any).Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve) => {
    const existingScript = document.getElementById("razorpay-checkout-js");
    if (existingScript) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

export interface OpenRazorpayOptions {
  amount: number;
  key?: string;
  razorpayOrderId?: string;
  currency?: string;
  name?: string;
  description?: string;
  image?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  onSuccess: (response: RazorpayResponse) => void;
  onDismiss?: () => void;
}

export async function openRazorpayCheckout({
  amount,
  key,
  razorpayOrderId,
  currency = "INR",
  name = "SDS - The Taste of Tamilnadu",
  description = "VaathuKadai Food Order Payment",
  image = "/logo.png",
  customerName = "Customer",
  customerEmail = "sandhiyaduckshop@gmail.com",
  customerPhone = "+918300125550",
  onSuccess,
  onDismiss
}: OpenRazorpayOptions): Promise<boolean> {
  const isLoaded = await loadRazorpayScript();
  if (!isLoaded) {
    alert("Failed to load Razorpay SDK. Please check your internet connection.");
    onDismiss?.();
    return false;
  }

  if (!key || !razorpayOrderId) {
    alert("Backend payment initiation did not return Razorpay credentials.");
    onDismiss?.();
    return false;
  }

  // Ensure amount is passed in paise to Razorpay SDK (e.g. 50000 paise for ₹500)
  const amountInPaise = amount > 5000 ? Math.round(amount) : Math.round(amount * 100);

  const options: any = {
    key,
    order_id: razorpayOrderId,
    amount: amountInPaise,
    currency,
    name,
    description,
    image,
    handler: function (response: RazorpayResponse) {
      onSuccess(response);
    },
    prefill: {
      name: customerName,
      email: customerEmail,
      contact: customerPhone
    },
    theme: {
      color: "#E86024"
    },
    modal: {
      ondismiss: function () {
        onDismiss?.();
      }
    }
  };

  try {
    const rzp = new (window as any).Razorpay(options);
    rzp.open();
    return true;
  } catch (e) {
    console.error("Razorpay SDK launch error:", e);
    onDismiss?.();
    return false;
  }
}
