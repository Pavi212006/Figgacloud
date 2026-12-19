export const RETURN_TRANSITIONS = {
  REQUESTED: ["UNDER_REVIEW", "CANCELLED"],
  UNDER_REVIEW: ["APPROVED", "REJECTED"],
  APPROVED: ["IN_TRANSIT"],
  IN_TRANSIT: ["RECEIVED"],
  RECEIVED: ["INSPECTED"],
  INSPECTED: ["RESOLVED"],
  RESOLVED: ["COMPLETED"]
};

export function isAllowedTransition(currentStatus, nextStatus) {
  return RETURN_TRANSITIONS[currentStatus]?.includes(nextStatus) ?? false;
}

export function validatePurchaseDate(purchaseDate, now = new Date(), windowDays = 14) {
  const date = new Date(purchaseDate);
  if (Number.isNaN(date.getTime())) return { valid: false, reason: "invalid" };
  if (date > now) return { valid: false, reason: "future" };
  if ((now.getTime() - date.getTime()) / 86400000 > windowDays) {
    return { valid: false, reason: "outside-window" };
  }
  return { valid: true, date };
}

export function isValidRefundAmount(amount, quantity, unitPrice) {
  if (amount === null || amount === undefined || (typeof amount === "string" && !amount.trim())) return false;
  const value = Number(amount);
  const maximum = Number(quantity) * Number(unitPrice);
  return Number.isFinite(value) && Number.isFinite(maximum) && maximum >= 0 && value >= 0 && value <= maximum;
}
