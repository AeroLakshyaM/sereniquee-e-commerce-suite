import type { CartItem } from '@/types';

export const CHECKOUT_GST_RATE = 0.05;
export const COURIER_QUOTE_LABEL = 'Quoted after order';
export const COURIER_QUOTE_NOTE = 'We’ll email the courier quote after you order. Shipping is paid separately before dispatch.';

export function calculateCheckoutAmounts(subtotal: number, discount = 0) {
  const discountedPaise = Math.max(0, Math.round(subtotal * 100) - Math.round(discount * 100));
  const gstPaise = Math.round(discountedPaise * CHECKOUT_GST_RATE);

  return { gstAmount: gstPaise / 100, productsTotal: (discountedPaise + gstPaise) / 100 };
}

/** Build the minimal cart payload sent to the trusted checkout RPC. */
export function mapCartToCheckoutItems(items: CartItem[]) {
  return items.map(item => ({
    productId: item.product.id,
    variantId: item.variant?.id,
    quantity: item.quantity,
  }));
}
