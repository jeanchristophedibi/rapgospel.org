export type CheckoutStatus = "pending_seller_confirmation" | "payment_pending" | "completed";
export type SellerConfirmationStatus = "pending" | "confirmed" | "not_required";
export type PaymentStatus = "pending" | "paid";

export type CheckoutShippingAddress = {
  name: string;
  line1: string;
  city: string;
  country: string;
};

export type CheckoutCreationResponse = {
  order_id: string;
  status: CheckoutStatus;
  redirect_url?: string;
};

export type CheckoutStatusResponse = {
  order_id: string;
  status: CheckoutStatus;
  seller_confirmation_status: SellerConfirmationStatus;
  payment_status: PaymentStatus;
};

export function getPublicCheckoutApiBaseUrl() {
  return process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? null;
}

