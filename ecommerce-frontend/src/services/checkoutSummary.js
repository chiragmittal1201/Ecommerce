/**
 * calculateCheckoutSummary
 *
 * Calculates shipping and discount based on the cart.
 *
 * When the backend provides a subtotal (via CartContext.cartSubtotal),
 * it is passed in directly — no frontend re-sum owf item prices.
 * If the backend subtotal is unavailable (null/undefined), it falls back
 * to summing item.price * item.quantity from the cart items array.
 *
 * Shipping and discount rules are temporary business logic.
 * Replace this entire function body with a backend API call when
 * the backend exposes a checkout pricing endpoint.
 */
export const calculateCheckoutSummary = (cartItems = [], backendSubtotal = null) => {
  // Prefer backend-calculated subtotal; fall back to local sum.
  const subtotal = backendSubtotal != null
    ? backendSubtotal
    : cartItems.reduce((acc, item) => acc + (item.price ?? item.priceSnapshot ?? 0) * item.quantity, 0);

  // Temporary business rule: Free shipping over ₹999, else ₹99
  const shipping = subtotal > 999 || subtotal === 0 ? 0 : 99;

  // Placeholder — backend does not yet have a discount/coupon endpoint
  const discount = 0;

  const grandTotal = subtotal + shipping - discount;

  return {
    itemsCount: cartItems.reduce((acc, item) => acc + item.quantity, 0),
    subtotal,
    shipping,
    discount,
    grandTotal,
  };
};
