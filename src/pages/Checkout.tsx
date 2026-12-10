import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useCreateOrder } from '@/hooks/useOrders';
import { mapCartToCheckoutItems } from '@/lib/checkout';
import { useProfile, useUpdateProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { SeoHelmet } from '@/components/layout/SeoHelmet';
import { BrandLoader } from '@/components/layout/BrandLoader';
import { reportClientError } from '@/lib/errorReporting';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tag, UserCircle, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Banknote, CheckCircle2, ClipboardCopy, Clock3, LoaderCircle, Truck } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useStorefrontBasePath, useStorefrontPath } from '@/contexts/StorefrontContext';

const UPI_ID = import.meta.env.VITE_UPI_ID as string | undefined;
const UPI_PAYEE_NAME = (import.meta.env.VITE_UPI_PAYEE_NAME as string | undefined) || 'Sereniquee Candles';
const UPI_QR_IMAGE_URL = import.meta.env.VITE_UPI_QR_IMAGE_URL as string | undefined;
type PendingUpiOrder = { id: string; orderNumber: string | null; amount: number; guestEmail: string; guestName: string; createdAt?: string; expiresAt?: string; resumeToken?: string };

function loadPendingUpiOrder(): PendingUpiOrder | null {
  try {
    const saved = sessionStorage.getItem('pendingUpiOrder');
    return saved ? JSON.parse(saved) as PendingUpiOrder : null;
  } catch {
    return null;
  }
}

export default function Checkout() {
  const navigate = useNavigate();
  const storeBasePath = useStorefrontBasePath();
  const homePath = useStorefrontPath('/');
  const shopPath = useStorefrontPath('/shop');
  const checkoutPath = useStorefrontPath('/checkout');
  const authPath = '/auth';
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const createOrder = useCreateOrder();
  const { toast } = useToast();
  const [checkoutMode, setCheckoutMode] = useState<'guest' | 'user'>('guest');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ id: string; code: string; type: 'percentage' | 'fixed'; value: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<PendingUpiOrder | null>(loadPendingUpiOrder);
  const [utrNumber, setUtrNumber] = useState('');
  const [isSubmittingUtr, setIsSubmittingUtr] = useState(false);
  const [proofImage, setProofImage] = useState<File | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cod'>('upi');
  const [upiSecondsLeft, setUpiSecondsLeft] = useState<number | null>(null);
  const [isCancelingPayment, setIsCancelingPayment] = useState(false);
  const [cancelPaymentOpen, setCancelPaymentOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const orderSubmissionInFlight = useRef(false);
  const checkoutKeyStorage = useRef<string | null>(null);
  const checkoutKeyMemory = useRef<Record<string, string>>({});
  const utrSubmissionInFlight = useRef(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
    specialRequirements: '',
  });
  const clearCheckoutAttemptKey = () => {
    if (!checkoutKeyStorage.current) return;
    delete checkoutKeyMemory.current[checkoutKeyStorage.current];
    try { sessionStorage.removeItem(checkoutKeyStorage.current); } catch { /* Session storage may be unavailable. */ }
    checkoutKeyStorage.current = null;
  };
  // Courier shipping is quoted after the product order is placed.
  const shippingAmount = 0;
  const discountAmount = appliedCoupon
    ? appliedCoupon.type === 'percentage'
      ? Math.min(totalPrice, totalPrice * appliedCoupon.value / 100)
      : Math.min(totalPrice, appliedCoupon.value)
    : 0;
  const discountedSubtotal = Math.max(0, totalPrice - discountAmount);
  const gstAmount = discountedSubtotal * 0.05;
  const grandTotal = discountedSubtotal + shippingAmount + gstAmount;

  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    setCouponError('');
    if (!code) return;
    setIsApplyingCoupon(true);
    try {
      const { data: coupon, error } = await supabase
        .from('discount_codes')
        .select('*')
        .eq('code', code)
        .eq('is_active', true)
        .single();
      if (error) throw error;
      if (coupon.expires_at && new Date(coupon.expires_at) <= new Date()) throw new Error('This coupon has expired.');
      if (coupon.max_uses !== null && (coupon.uses_count ?? 0) >= coupon.max_uses) throw new Error('This coupon has reached its usage limit.');
      if (totalPrice < (coupon.min_order_amount ?? 0)) throw new Error(`Add ₹${((coupon.min_order_amount ?? 0) - totalPrice).toFixed(2)} more to use this coupon.`);
      setAppliedCoupon({ id: coupon.id, code: coupon.code, type: coupon.type as 'percentage' | 'fixed', value: coupon.value });
    } catch (error) {
      setAppliedCoupon(null);
      setCouponError(error instanceof Error ? error.message : 'Coupon is not valid.');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  useEffect(() => {
    if (user) {
      setCheckoutMode('user');
    }
  }, [user]);

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.full_name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        address: profile.address || '',
        city: profile.city || '',
        postalCode: profile.postal_code || '',
        country: profile.country || '',
        specialRequirements: '',
      });
    }
  }, [profile]);

  useEffect(() => {
    const orderId = searchParams.get('resume');
    const resumeToken = searchParams.get('token');
    if (!orderId || !resumeToken) return;
    let cancelled = false;
    const resumePayment = async () => {
      const { data, error } = await supabase.rpc('resume_pending_upi_order', { p_order_id: orderId, p_resume_token: resumeToken });
      if (cancelled) return;
      const order = Array.isArray(data) ? data[0] : data;
      if (error || !order) {
        toast({ title: 'Payment link expired', description: 'This payment attempt is no longer active. Return to checkout to start a new order.' , variant: 'destructive' });
        navigate(checkoutPath, { replace: true });
        return;
      }
      const payment: PendingUpiOrder = {
        id: order.id,
        orderNumber: order.order_number,
        amount: Number(order.amount),
        guestEmail: order.customer_email || '',
        guestName: order.customer_name || 'Customer',
        createdAt: order.created_at,
        expiresAt: order.payment_expires_at,
        resumeToken,
      };
      sessionStorage.setItem('pendingUpiOrder', JSON.stringify(payment));
      setPendingPayment(payment);
      navigate(checkoutPath, { replace: true });
    };
    void resumePayment();
    return () => { cancelled = true; };
  }, [searchParams, navigate, toast, checkoutPath]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    if (!pendingPayment) return;
    let cancelled = false;
    let lastExpiryAttempt = 0;
    let lastStatePoll = 0;
    const refreshExpiry = async () => {
      let createdAt = pendingPayment.createdAt;
      if (!createdAt) {
        const { data } = await supabase.from('orders').select('created_at, payment_expires_at').eq('id', pendingPayment.id).maybeSingle();
        createdAt = data?.created_at || new Date().toISOString();
        const updated = { ...pendingPayment, createdAt, expiresAt: data?.payment_expires_at || undefined };
        if (!cancelled) { sessionStorage.setItem('pendingUpiOrder', JSON.stringify(updated)); setPendingPayment(updated); }
      }
      const expiresAt = pendingPayment.expiresAt ? new Date(pendingPayment.expiresAt).getTime() : new Date(createdAt).getTime() + 15 * 60 * 1000;
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      if (!cancelled) setUpiSecondsLeft(remaining);
      if (Date.now() - lastStatePoll >= 15000) {
        lastStatePoll = Date.now();
        const { data: stateRows } = await supabase.rpc('get_pending_upi_order_state', {
          p_order_id: pendingPayment.id,
          p_guest_email: user ? null : pendingPayment.guestEmail,
          p_resume_token: pendingPayment.resumeToken || null,
        });
        const orderState = Array.isArray(stateRows) ? stateRows[0] : stateRows;
        if (!cancelled && orderState && orderState.payment_status !== 'pending_payment') {
          sessionStorage.removeItem('pendingUpiOrder');
          setPendingPayment(null);
          if (orderState.payment_status === 'submitted_for_verification') {
            toast({ title: 'Payment details already submitted', description: 'Your transaction is being reviewed.' });
            navigate(user && !storeBasePath ? '/profile' : homePath);
          } else {
            toast({ title: 'UPI payment attempt closed', description: 'Your cart is ready. Choose a payment method to place a fresh order.' });
          }
          return;
        }
        if (!cancelled && orderState?.payment_expires_at && orderState.payment_expires_at !== pendingPayment.expiresAt) {
          const refreshed = { ...pendingPayment, expiresAt: orderState.payment_expires_at };
          sessionStorage.setItem('pendingUpiOrder', JSON.stringify(refreshed));
          setPendingPayment(refreshed);
          return;
        }
      }
      if (remaining === 0) {
        if (Date.now() - lastExpiryAttempt < 10000) return;
        lastExpiryAttempt = Date.now();
        const { data: expired, error } = await supabase.rpc('expire_pending_upi_order', {
          p_order_id: pendingPayment.id,
          p_guest_email: user ? null : pendingPayment.guestEmail,
          p_resume_token: pendingPayment.resumeToken || null,
        });
        if (!error && !cancelled) {
          let isExpired = Boolean(expired);
          if (!isExpired) {
            const { data: currentOrder } = await supabase.from('orders').select('payment_status').eq('id', pendingPayment.id).maybeSingle();
            isExpired = currentOrder?.payment_status === 'failed';
          }
          if (!isExpired) return;
          sessionStorage.removeItem('pendingUpiOrder');
          setPendingPayment(null);
          setPaymentMethod('upi');
          toast({ title: 'UPI payment session expired', description: 'Your unpaid order was closed. Choose UPI or cash on delivery to place a fresh order.' });
        }
      }
    };
    void refreshExpiry();
    const timer = window.setInterval(() => void refreshExpiry(), 1000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [pendingPayment, user, toast, homePath, navigate, storeBasePath]);

  const submitUtr = async (event: React.FormEvent) => {
    event.preventDefault();
    if (utrSubmissionInFlight.current || !pendingPayment || !utrNumber.trim()) return;
    utrSubmissionInFlight.current = true;
    setIsSubmittingUtr(true);
    let uploadedProofPath: string | null = null;
    try {
      if (proofImage && (!proofImage.type.startsWith('image/') || proofImage.size > 5 * 1024 * 1024)) {
        throw new Error('Choose an image under 5 MB.');
      }
      if (proofImage) {
        uploadedProofPath = `${pendingPayment.id}/${crypto.randomUUID()}-${proofImage.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const { error: uploadError } = await supabase.storage.from('upi-payment-proofs').upload(uploadedProofPath, proofImage, { contentType: proofImage.type, upsert: false });
        if (uploadError) throw uploadError;
      }
      const { data: submitted, error } = await supabase.rpc('submit_upi_payment_utr', {
        p_order_id: pendingPayment.id,
        p_utr: utrNumber.trim(),
        p_guest_email: user ? null : pendingPayment.guestEmail,
        p_proof_path: uploadedProofPath,
        p_resume_token: pendingPayment.resumeToken || null,
      });
      if (error) throw error;
      if (!submitted) throw new Error('Payment details for this order were already submitted or can no longer be changed.');

      try { await fetch('/api/notify-upi-payment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: pendingPayment.id, event: 'submitted' }) }); }
      catch (emailError) { reportClientError('payment_email_failure', emailError); }

      clearCart();
      sessionStorage.removeItem('pendingUpiOrder');
      toast({ title: 'Payment submitted for verification', description: 'We will confirm your order after checking the UPI transaction.' });
      navigate(user && !storeBasePath ? '/profile' : homePath);
    } catch (error) {
      if (uploadedProofPath) await supabase.storage.from('upi-payment-proofs').remove([uploadedProofPath]);
      toast({ title: 'Could not submit UTR', description: error instanceof Error ? error.message : 'Please try again.', variant: 'destructive' });
    } finally {
      utrSubmissionInFlight.current = false;
      setIsSubmittingUtr(false);
    }
  };

  const cancelUpiAttempt = async () => {
    if (!pendingPayment) return;
    setIsCancelingPayment(true);
    try {
      const { data, error } = await supabase.rpc('cancel_pending_upi_order', {
        p_order_id: pendingPayment.id,
        p_guest_email: user ? null : pendingPayment.guestEmail,
        p_resume_token: pendingPayment.resumeToken || null,
      });
      if (error) throw error;
      if (!data) throw new Error('This payment attempt is no longer active.');
      sessionStorage.removeItem('pendingUpiOrder');
      setPendingPayment(null);
      setCancelPaymentOpen(false);
      toast({ title: 'UPI payment cancelled', description: 'Your cart is ready. You can choose UPI again or select cash on delivery.' });
    } catch (error) {
      toast({ title: 'Could not cancel payment', description: error instanceof Error ? error.message : 'Please try again.', variant: 'destructive' });
    } finally { setIsCancelingPayment(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orderSubmissionInFlight.current || isApplyingCoupon) return;

    if (items.length === 0) {
      toast({
        title: 'Cart is empty',
        description: 'Please add items to your cart before checking out.',
        variant: 'destructive',
      });
      return;
    }

    const customerEmail = user?.email || formData.email;
    const shippingAddress = `${formData.fullName}\n${formData.address}\n${formData.city}, ${formData.postalCode}\n${formData.country}\n${formData.phone}`;
    orderSubmissionInFlight.current = true;
    setIsPlacingOrder(true);
    setCheckoutError('');

    try {
      const checkoutIdentity = user?.id || customerEmail.trim().toLowerCase() || 'guest';
      const storageKey = `sereniquee-checkout-attempt:${checkoutIdentity}`;
      checkoutKeyStorage.current = storageKey;
      let idempotencyKey: string;
      try {
        idempotencyKey = sessionStorage.getItem(storageKey) || checkoutKeyMemory.current[storageKey] || crypto.randomUUID();
        sessionStorage.setItem(storageKey, idempotencyKey);
      } catch {
        idempotencyKey = checkoutKeyMemory.current[storageKey] || crypto.randomUUID();
      }
      checkoutKeyMemory.current[storageKey] = idempotencyKey;

      const createdOrder = await createOrder.mutateAsync({
        items: mapCartToCheckoutItems(items),
        idempotencyKey,
        customerName: formData.fullName,
        customerEmail,
        customerPhone: formData.phone,
        shippingAddress,
        couponCode: appliedCoupon?.code,
        paymentMethod,
        specialRequirements: formData.specialRequirements || null,
      });

      if (createdOrder.payment_status === 'failed') {
        clearCheckoutAttemptKey();
        setCheckoutError('The previous payment attempt has closed. Choose a payment method and submit again to start a new order.');
        return;
      }

      if (user) {
        updateProfile.mutate({
          full_name: formData.fullName,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postal_code: formData.postalCode,
          country: formData.country,
        });
      }

      const paymentDetails: PendingUpiOrder = {
        id: createdOrder.id,
        orderNumber: createdOrder.order_number,
        amount: Number(createdOrder.total_amount),
        guestEmail: customerEmail,
        guestName: formData.fullName,
        createdAt: new Date().toISOString(),
        expiresAt: createdOrder.payment_expires_at || undefined,
      };
      if (Math.abs(paymentDetails.amount - grandTotal) >= 0.01) {
        toast({ title: 'Order total updated', description: `The verified total is ₹${paymentDetails.amount.toFixed(2)} based on current prices and coupon availability.` });
      }
      // A retry can return an order created before the shopper switched payment methods.
      if (createdOrder.payment_status !== 'pending_payment') {
        clearCart();
        clearCheckoutAttemptKey();
        toast({ title: 'Order placed', description: `Order total ₹${paymentDetails.amount.toFixed(2)}. Your courier shipping fee will be quoted by email and paid separately before dispatch.` });
        navigate(user && !storeBasePath ? '/profile' : homePath);
      } else {
        try { sessionStorage.setItem('pendingUpiOrder', JSON.stringify(paymentDetails)); } catch { /* The active payment remains available in this page. */ }
        setPendingPayment(paymentDetails);
        clearCheckoutAttemptKey();
      }
    } catch (error) {
      const rpcError = error as { code?: string; message?: string } | null;
      const validationMessage = rpcError?.code === 'P0001' ? rpcError.message : undefined;
      if (!validationMessage) reportClientError('checkout_failure', error);
      if (validationMessage?.toLowerCase().includes('coupon')) {
        setAppliedCoupon(null);
        setCouponError(validationMessage);
      }
      setCheckoutError(validationMessage || 'We couldn’t confirm your order. Try again to check the same order without placing it twice.');
    } finally {
      orderSubmissionInFlight.current = false;
      setIsPlacingOrder(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <BrandLoader fullScreen={false} />
      </div>
    );
  }

  if (pendingPayment) {
    const upiIntent = UPI_ID
      ? `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_PAYEE_NAME)}&am=${pendingPayment.amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Sereniquee ${pendingPayment.orderNumber || 'order payment'}`)}`
      : undefined;

    return (
      <div className="container-luxury py-12">
        <SeoHelmet title="Pay by UPI - Sereniquee" description="Pay by UPI and submit your transaction reference for manual verification." url="/checkout" />
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Banknote className="h-7 w-7" />
            </div>
            <h1 className="font-serif text-3xl md:text-4xl">Pay by UPI</h1>
            <p className="mt-2 text-muted-foreground">{pendingPayment.orderNumber ? `Order ${pendingPayment.orderNumber}` : 'Secure UPI checkout'}</p>
          </div>

          <div className="grid gap-8 rounded-xl border border-border bg-card p-5 shadow-soft md:grid-cols-2 md:p-8">
            <div className="space-y-5 text-center">
              <div>
                <p className="text-sm text-muted-foreground">Please pay this exact amount</p>
                <p className="mt-1 font-serif text-3xl font-semibold">₹{pendingPayment.amount.toFixed(2)}</p>
              </div>
              {UPI_QR_IMAGE_URL ? (
                <img src={UPI_QR_IMAGE_URL} alt={`UPI payment QR code for ${UPI_PAYEE_NAME}`} className="mx-auto h-auto max-h-[480px] w-full max-w-xs rounded-lg border border-border bg-white p-2 object-contain" />
              ) : (
                <div className="mx-auto flex aspect-square w-56 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 p-5 text-sm text-muted-foreground">
                  <Banknote className="mb-3 h-8 w-8" />
                  UPI QR code will appear here once payment details are configured.
                </div>
              )}
              {UPI_ID && (
                <div className="space-y-2">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Pay to {UPI_PAYEE_NAME}</p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-medium">{UPI_ID}</span>
                    <Button type="button" variant="ghost" size="icon" aria-label="Copy UPI ID" onClick={() => void navigator.clipboard?.writeText(UPI_ID)}>
                      <ClipboardCopy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
              {upiIntent && <a href={upiIntent} className="inline-flex text-sm font-medium text-primary underline underline-offset-4">Open UPI app</a>}
            </div>

            <div className="space-y-5">
              {upiSecondsLeft !== null && <Alert variant={upiSecondsLeft <= 60 ? 'destructive' : 'default'}>
                <Clock3 className="h-4 w-4" />
                <AlertTitle>{upiSecondsLeft > 0 ? 'Complete this UPI payment within 15 minutes' : 'Closing expired UPI order…'}</AlertTitle>
                <AlertDescription>{upiSecondsLeft > 0 ? `Time remaining: ${Math.floor(upiSecondsLeft / 60).toString().padStart(2, '0')}:${(upiSecondsLeft % 60).toString().padStart(2, '0')}. If it expires, you can place a fresh order using UPI or cash on delivery.` : 'Your unpaid order is being closed so you can choose a payment method again.'}</AlertDescription>
              </Alert>}
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Manual payment verification</AlertTitle>
                <AlertDescription>After paying, enter the UTR or transaction reference shown by your UPI app. We will verify it against the bank transaction before confirming your order.</AlertDescription>
              </Alert>
              {!UPI_QR_IMAGE_URL && !UPI_ID && (
                <Alert variant="destructive">
                  <AlertTitle>UPI details are not configured yet</AlertTitle>
                  <AlertDescription>The store owner needs to add the UPI ID and QR image before customers can pay.</AlertDescription>
                </Alert>
              )}
              <form onSubmit={submitUtr} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="utr-number">UPI UTR (Transaction ID)</Label>
                  <Input id="utr-number" value={utrNumber} onChange={event => setUtrNumber(event.target.value)} placeholder="Enter the reference from your UPI app" minLength={6} maxLength={64} required />
                  <p className="text-xs text-muted-foreground">Your order stays pending until we verify the payment.</p>
                </div>
                {!pendingPayment.resumeToken && <div className="space-y-2">
                  <Label htmlFor="payment-proof">Payment screenshot (optional)</Label>
                  <Input id="payment-proof" type="file" accept="image/png,image/jpeg,image/webp" onChange={event => setProofImage(event.target.files?.[0] || null)} />
                  <p className="text-xs text-muted-foreground">Upload a clear screenshot showing the UTR or transaction reference. Images up to 5 MB are accepted.</p>
                  {proofImage && <p className="text-xs text-muted-foreground">Selected: {proofImage.name}</p>}
                </div>}
                <Button type="submit" className="w-full" disabled={isSubmittingUtr || (!UPI_ID && !UPI_QR_IMAGE_URL)}>
                  {isSubmittingUtr ? 'Submitting…' : 'Submit UTR for verification'}
                </Button>
              </form>
              <Button type="button" variant="ghost" className="w-full text-muted-foreground" onClick={() => setCancelPaymentOpen(true)} disabled={isCancelingPayment}>
                Cancel this UPI payment
              </Button>
              <p className="text-center text-xs text-muted-foreground">If you have already paid, submit your UTR instead of cancelling.</p>
            </div>
          </div>
        </div>
        <AlertDialog open={cancelPaymentOpen} onOpenChange={setCancelPaymentOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel this UPI payment?</AlertDialogTitle>
              <AlertDialogDescription>This closes the unpaid order and releases its reserved stock. Your cart will stay available so you can choose UPI again or select cash on delivery. If you have already paid, do not cancel—submit your UTR for review.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isCancelingPayment}>Keep payment open</AlertDialogCancel>
              <AlertDialogAction disabled={isCancelingPayment} onClick={event => { event.preventDefault(); void cancelUpiAttempt(); }}>
                {isCancelingPayment ? 'Cancelling…' : 'Cancel payment'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-luxury py-12 text-center">
        <h1 className="font-serif text-3xl mb-4">Your cart is empty</h1>
        <p className="text-muted-foreground mb-8">Add some candles to your cart to checkout.</p>
        <Button onClick={() => navigate(shopPath)}>Continue Shopping</Button>
      </div>
    );
  }

  return (
    <div className="container-luxury py-12">
      <SeoHelmet
        title="Checkout - Complete Your Order - Sereniquee"
        description="Complete your candle order with UPI. Submit your transaction reference for manual payment verification."
        keywords="checkout, buy candles, UPI payment, payment verification, candle purchase"
        url={checkoutPath}
      />
      <h1 className="font-serif text-3xl md:text-4xl text-center mb-8">Checkout</h1>

      {!user && !authLoading && (
        <div className="max-w-md mx-auto mb-8">
          <Tabs value={checkoutMode} onValueChange={(v) => setCheckoutMode(v as 'guest' | 'user')} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="guest" className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" />
                Guest Checkout
              </TabsTrigger>
              <TabsTrigger value="user" className="flex items-center gap-2">
                <UserCircle className="h-4 w-4" />
                Sign In
              </TabsTrigger>
            </TabsList>
            <TabsContent value="user" className="mt-6 text-center space-y-4">
              <p className="text-muted-foreground">
                Sign in to track your order and enjoy faster checkout.
              </p>
              <Link to={authPath} state={{ from: checkoutPath }}>
                <Button className="w-full">
                  Sign In or Create Account
                </Button>
              </Link>
              <Button
                variant="ghost"
                onClick={() => setCheckoutMode('guest')}
                className="w-full"
              >
                Continue as Guest
              </Button>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {(checkoutMode === 'guest' || user) && (
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-xl">Shipping Information</h2>
              {checkoutMode === 'guest' && !user && (
                <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
                  Guest Checkout
                </span>
              )}
            </div>
            <form onSubmit={handleSubmit} aria-busy={isPlacingOrder}>
              <fieldset disabled={isPlacingOrder} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      name="fullName"
                      autoComplete="name"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={user?.email || formData.email}
                      onChange={handleChange}
                      required
                      readOnly={!!user?.email}
                      placeholder={user ? user.email || '' : 'your.email@example.com'}
                    />
                    {checkoutMode === 'guest' && !user && (
                      <p className="text-xs text-muted-foreground">
                        Order confirmation will be sent to this email
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    name="address"
                    autoComplete="street-address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    rows={3}
                  />
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      name="city"
                      autoComplete="address-level2"
                      value={formData.city}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      name="postalCode"
                      autoComplete="postal-code"
                      value={formData.postalCode}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      name="country"
                      autoComplete="country-name"
                      value={formData.country}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="specialRequirements" className="flex items-center gap-2">
                    <span>Special Requirements (Optional)</span>
                    <span className="text-xs text-muted-foreground font-normal">- Gift wrapping, custom message, etc.</span>
                  </Label>
                  <Textarea
                    id="specialRequirements"
                    name="specialRequirements"
                    value={formData.specialRequirements}
                    onChange={handleChange}
                    placeholder="Any special instructions for your order? E.g., gift wrapping, custom message, delivery instructions, personalization requests, etc."
                    rows={4}
                    className="resize-none border-2 focus:border-primary transition-colors"
                  />
                  <p className="text-xs text-muted-foreground flex items-start gap-1">
                    <span className="text-primary mt-0.5"></span>
                    <span>
                      Let us know if you have any special requests for this order. We'll do our best to accommodate your needs!
                    </span>
                  </p>
                </div>

                <div className="space-y-3">
                  <Label>Payment method</Label>
                  <p className="text-sm text-muted-foreground">The amount below covers products and tax only. We will email a courier-based shipping quote after you place the order. Shipping must be approved and paid separately before dispatch.</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button type="button" aria-pressed={paymentMethod === 'upi'} onClick={() => setPaymentMethod('upi')} className={`rounded-lg border p-4 text-left transition-colors ${paymentMethod === 'upi' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border hover:border-primary/50'}`}>
                      <span className="flex items-center gap-2 font-medium"><Banknote className="h-4 w-4" /> UPI payment</span>
                      <span className="mt-1 block text-xs text-muted-foreground">Pay for products by QR or UPI ID. Shipping is quoted separately after your order.</span>
                    </button>
                    <button type="button" aria-pressed={paymentMethod === 'cod'} onClick={() => setPaymentMethod('cod')} className={`rounded-lg border p-4 text-left transition-colors ${paymentMethod === 'cod' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border hover:border-primary/50'}`}>
                      <span className="flex items-center gap-2 font-medium"><Truck className="h-4 w-4" /> Cash on delivery</span>
                      <span className="mt-1 block text-xs text-muted-foreground">Product amount is due on delivery; shipping is quoted and paid separately before dispatch.</span>
                    </button>
                  </div>
                </div>

                {checkoutError && (
                  <Alert variant="destructive">
                    <AlertTitle>Checkout needs attention</AlertTitle>
                    <AlertDescription>{checkoutError}</AlertDescription>
                  </Alert>
                )}
                <Button
                  type="submit"
                  disabled={isPlacingOrder || isApplyingCoupon || (paymentMethod === 'upi' && (!UPI_ID || !UPI_QR_IMAGE_URL))}
                  className="w-full bg-primary text-primary-foreground py-6 hover:bg-primary/90 active:scale-[0.98] transition-all"
                >
                  {isPlacingOrder ? (
                    <><LoaderCircle className="mr-2 h-4 w-4 motion-safe:animate-spin" aria-hidden="true" /> Confirming your order…</>
                  ) : paymentMethod === 'cod' ? `Place order with COD · ₹${grandTotal.toFixed(2)}` : !UPI_ID || !UPI_QR_IMAGE_URL ? 'UPI payment setup required' : `Continue to UPI payment · ₹${grandTotal.toFixed(2)}`}
                </Button>
                {paymentMethod === 'upi' && (!UPI_ID || !UPI_QR_IMAGE_URL) && <p className="text-xs text-muted-foreground">UPI checkout will be available after the store payment ID and QR code are configured.</p>}
              </fieldset>
            </form>
          </div>

          <div>
            <h2 className="font-serif text-xl mb-6">Order Summary</h2>
            <div className="bg-card p-6 shadow-soft">
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={`${item.product.id}:${item.variant?.id ?? 'base'}`} className="flex gap-4">
                    <div className="w-16 h-20 bg-secondary flex-shrink-0 overflow-hidden">
                      {(item.variant?.image_url || item.product.image_url) ? (
                        <img
                          src={item.variant?.image_url || item.product.image_url || ''}
                          alt={`${item.product.name}${item.variant ? ` — ${item.variant.name}` : ''}`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-serif text-sm">{item.product.name}</h3>
                      {item.variant && <p className="text-xs text-muted-foreground">{item.variant.name}</p>}
                      <p className="text-muted-foreground text-sm">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm">₹{((item.variant?.price ?? item.product.price) * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="mb-4 space-y-2">
                  <Label htmlFor="coupon-code">Coupon code</Label>
                  <div className="flex gap-2">
                    <Input id="coupon-code" value={couponCode} onChange={event => setCouponCode(event.target.value)} placeholder="Enter coupon code" disabled={isPlacingOrder || !!appliedCoupon} />
                    <Button type="button" variant="outline" onClick={() => void applyCoupon()} disabled={isPlacingOrder || isApplyingCoupon || !!appliedCoupon}>
                      <Tag className="mr-2 h-4 w-4" />{isApplyingCoupon ? 'Applying...' : appliedCoupon ? 'Applied' : 'Apply'}
                    </Button>
                  </div>
                  {couponError && <p className="text-sm text-destructive">{couponError}</p>}
                  {appliedCoupon && <p className="text-sm text-green-600">Coupon {appliedCoupon.code} applied.</p>}
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>₹{totalPrice.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Discount</span><span>-₹{discountAmount.toFixed(2)}</span></div>}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>Quoted after order</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST (5%)</span>
                  <span>₹{gstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-medium pt-2 border-t border-border">
                  <span>Total</span>
                  <span className="font-serif text-lg">₹{grandTotal.toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground">We verify current prices, stock, and coupon availability when you place the order.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
