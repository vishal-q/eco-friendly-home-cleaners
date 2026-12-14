export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PAYMENT_FAILED",
  "CANCELLED",
  "FULFILLED",
  "EXPIRED",
] as const;

export const PAYMENT_STATUSES = ["UNPAID", "PAID", "FAILED", "REFUNDED"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PAYMENT_FAILED: "Payment failed",
  CANCELLED: "Cancelled",
  FULFILLED: "Fulfilled",
  EXPIRED: "Expired",
};

export const ADMIN_ROLES = ["ADMIN"] as const;
export const ORDER_ROLES = ["ADMIN", "SUPPORT_AGENT"] as const;
export const CATALOG_ROLES = ["PRODUCT_CONTENT_MANAGER", "ADMIN"] as const;
