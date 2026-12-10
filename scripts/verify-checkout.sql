-- Run as postgres on a local or staging Supabase database after migration.
BEGIN;

DO $$
DECLARE
  product_id UUID := gen_random_uuid();
  customer_id UUID := gen_random_uuid();
  admin_id UUID := gen_random_uuid();
  guest_key UUID := gen_random_uuid();
  customer_key UUID := gen_random_uuid();
  invoice_id UUID := gen_random_uuid();
  coupon_code TEXT := 'TEST-' || upper(gen_random_uuid()::TEXT);
  cart JSONB := jsonb_build_array(jsonb_build_object('product_id', product_id, 'quantity', 2));
  guest_order RECORD;
  customer_order RECORD;
  retried_id UUID;
BEGIN
  IF has_table_privilege('anon', 'public.order_items', 'INSERT') OR EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'order_items' AND cmd IN ('ALL', 'INSERT')
      AND policyname <> 'Admins can create offline order items'
  ) THEN
    RAISE EXCEPTION 'Shopper line-item permissions are too broad';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM (VALUES ('anon'), ('authenticated')) AS shoppers(role_name)
    CROSS JOIN (VALUES ('public.decrement_stock(uuid,integer)'), ('public.increment_coupon_uses(uuid)')) AS helpers(signature)
    WHERE has_function_privilege(shoppers.role_name, helpers.signature, 'EXECUTE')
  ) THEN
    RAISE EXCEPTION 'A shopper can still execute a legacy helper';
  END IF;

  INSERT INTO auth.users (id, email) VALUES
    (customer_id, customer_id || '@example.invalid'), (admin_id, admin_id || '@example.invalid');
  INSERT INTO public.user_roles (user_id, role) VALUES (admin_id, 'admin') ON CONFLICT DO NOTHING;
  INSERT INTO public.products (id, name, slug, price, stock_quantity)
  VALUES (product_id, 'Checkout test candle', 'checkout-test-' || product_id, 100, 4);
  INSERT INTO public.discount_codes (code, type, value, max_uses)
  VALUES (coupon_code, 'fixed', 20, 2);

  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  PERFORM set_config('request.jwt.claim.sub', '', true);
  SET LOCAL ROLE anon;
  SELECT * INTO STRICT guest_order FROM public.create_checkout_order(
    guest_key, cart, 'Guest Test', 'guest@example.invalid', NULL, 'Guest test address', NULL, coupon_code, 'cod');
  SELECT id INTO STRICT retried_id FROM public.create_checkout_order(
    guest_key, cart, 'Guest Test', 'guest@example.invalid', NULL, 'Guest test address', NULL, coupon_code, 'cod');
  IF guest_order.id <> retried_id OR guest_order.payment_status <> 'cod_pending' OR guest_order.total_amount <> 189 THEN
    RAISE EXCEPTION 'Guest COD checkout or its retry returned an unexpected order';
  END IF;
  RESET ROLE;

  PERFORM set_config('request.jwt.claims', jsonb_build_object('role', 'authenticated', 'sub', customer_id)::TEXT, true);
  SET LOCAL ROLE authenticated;
  SELECT * INTO STRICT customer_order FROM public.create_checkout_order(
    customer_key, cart, 'Customer Test', customer_id || '@example.invalid', NULL, 'Customer test address', NULL, coupon_code, 'upi');
  SELECT id INTO STRICT retried_id FROM public.create_checkout_order(
    customer_key, cart, 'Customer Test', customer_id || '@example.invalid', NULL, 'Customer test address', NULL, coupon_code, 'upi');
  IF customer_order.id <> retried_id OR customer_order.payment_status <> 'pending_payment'
     OR customer_order.payment_expires_at IS NULL OR customer_order.total_amount <> 189 THEN
    RAISE EXCEPTION 'Signed-in UPI checkout or its retry returned an unexpected order';
  END IF;
  RESET ROLE;

  IF (SELECT count(*) FROM public.orders WHERE checkout_idempotency_key IN (guest_key, customer_key)) <> 2
     OR (SELECT count(*) FROM public.order_items WHERE order_id IN (guest_order.id, customer_order.id)) <> 2
     OR (SELECT stock_quantity FROM public.products p WHERE p.id = product_id) IS DISTINCT FROM 0
     OR (SELECT uses_count FROM public.discount_codes d WHERE d.code = coupon_code) IS DISTINCT FROM 2 THEN
    RAISE EXCEPTION 'Checkout retries changed inventory, coupon usage, or order items more than once';
  END IF;

  PERFORM set_config('request.jwt.claims', jsonb_build_object('role', 'authenticated', 'sub', admin_id)::TEXT, true);
  SET LOCAL ROLE authenticated;
  INSERT INTO public.orders (id, order_number, guest_name, total_amount, status, order_source)
  VALUES (invoice_id, 'OFFLINE-TEST-' || invoice_id, 'Invoice Test', 100, 'delivered', 'offline');
  INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time)
  VALUES (invoice_id, product_id, 1, 100);
  RESET ROLE;

  IF NOT EXISTS (SELECT 1 FROM public.order_items oi WHERE oi.order_id = invoice_id) THEN
    RAISE EXCEPTION 'Admin offline invoice item was not saved';
  END IF;
  RAISE NOTICE 'Checkout permissions, order retries, stock, coupon usage, and offline invoice passed';
END;
$$;

ROLLBACK;
