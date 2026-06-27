// Payment gateway integration layer for Maaya
// Razorpay uses the real test key provided. Other gateways are scaffolded
// with a unified mock flow — wire server-side order creation when backend is added.

export const RAZORPAY_KEY_ID = "rzp_test_T69tCzlJDITVs0";

export type GatewayId = "razorpay" | "phonepe" | "cashfree" | "payu" | "stripe";

export type Gateway = {
  id: GatewayId;
  name: string;
  tagline: string;
  methods: string;
  badge?: string;
};

export const GATEWAYS: Gateway[] = [
  { id: "razorpay", name: "Razorpay", tagline: "UPI, Cards, Netbanking, Wallets", methods: "UPI · Cards · NB", badge: "Recommended" },
  { id: "phonepe",  name: "PhonePe",  tagline: "UPI & PhonePe wallet",          methods: "UPI · Wallet" },
  { id: "cashfree", name: "Cashfree", tagline: "All Indian payment methods",    methods: "UPI · Cards · NB" },
  { id: "payu",     name: "PayU",     tagline: "Cards, EMI, Netbanking",        methods: "Cards · EMI · NB" },
  { id: "stripe",   name: "Stripe",   tagline: "International cards",           methods: "Cards · Wallets" },
];

export type CustomerInfo = {
  name: string; email: string; phone: string;
  address: string; city: string; state: string; pincode: string;
};

export type PayArgs = {
  amount: number; // INR rupees
  orderId: string;
  customer: CustomerInfo;
  onSuccess: (paymentId: string) => void;
  onFailure: (reason: string) => void;
};

function loadScript(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const s = document.createElement("script");
    s.src = src; s.onload = () => resolve(true); s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

declare global { interface Window { Razorpay?: any } }

async function payRazorpay({ amount, orderId, customer, onSuccess, onFailure }: PayArgs) {
  const ok = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
  if (!ok) return onFailure("Could not load Razorpay. Check your connection.");

  // NOTE: In production, create an order on your server (Orders API) and pass order_id.
  // This client-only flow works for the test key without server signature verification.
  const rzp = new window.Razorpay({
    key: RAZORPAY_KEY_ID,
    amount: Math.round(amount * 100),
    currency: "INR",
    name: "Maaya",
    description: `Order ${orderId}`,
    image: "/favicon.ico",
    prefill: { name: customer.name, email: customer.email, contact: customer.phone },
    notes: { order_id: orderId, address: `${customer.address}, ${customer.city}` },
    theme: { color: "#D4AF37" },
    handler: (res: any) => onSuccess(res.razorpay_payment_id || "rzp_" + Date.now()),
    modal: { ondismiss: () => onFailure("Payment cancelled") },
  });
  rzp.on("payment.failed", (res: any) => onFailure(res?.error?.description || "Payment failed"));
  rzp.open();
}

// Mock flow for gateways that require server-side order creation.
// Replace each with the real SDK call after backend is wired.
async function mockGateway(name: string, { onSuccess, onFailure }: PayArgs) {
  await new Promise(r => setTimeout(r, 1200));
  // 90% success in mock
  if (Math.random() < 0.9) onSuccess(`${name.toLowerCase()}_${Date.now()}`);
  else onFailure(`${name} declined the transaction. Try another method.`);
}

export async function startPayment(gateway: GatewayId, args: PayArgs) {
  switch (gateway) {
    case "razorpay": return payRazorpay(args);
    case "phonepe":  return mockGateway("PhonePe", args);
    case "cashfree": return mockGateway("Cashfree", args);
    case "payu":     return mockGateway("PayU", args);
    case "stripe":   return mockGateway("Stripe", args);
  }
}
