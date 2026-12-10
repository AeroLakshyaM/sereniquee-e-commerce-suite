-- Customer line items are created only by create_checkout_order. The existing
-- authenticated admin policy still permits inserts for offline invoices.
DROP POLICY IF EXISTS "Users and guests can insert their own order items" ON public.order_items;
REVOKE INSERT ON TABLE public.order_items FROM PUBLIC, anon;
GRANT INSERT ON TABLE public.order_items TO authenticated;

-- Atomic checkout adjusts stock and coupon usage itself. These older helpers
-- have no storefront or admin browser callers.
REVOKE EXECUTE ON FUNCTION public.decrement_stock(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.increment_coupon_uses(UUID) FROM PUBLIC, anon, authenticated;
