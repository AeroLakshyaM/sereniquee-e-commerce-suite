import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import Checkout from './Checkout';

const mocks = vi.hoisted(() => ({
  createOrder: vi.fn(),
  clearCart: vi.fn(),
  saveProfile: vi.fn(),
  toast: vi.fn(),
  user: { id: 'customer-1', email: 'customer@example.com' },
  profile: {
    full_name: 'Test Customer', email: '', phone: '9000000000', address: '10 Candle Lane',
    city: 'Indore', postal_code: '452001', country: 'India',
  },
}));

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: mocks.user, loading: false }) }));
vi.mock('@/contexts/CartContext', () => ({
  useCart: () => ({
    items: [{ product: { id: 'candle-1', name: 'Test Candle', price: 100 }, quantity: 1 }],
    totalPrice: 100,
    clearCart: mocks.clearCart,
  }),
}));
vi.mock('@/hooks/useOrders', () => ({ useCreateOrder: () => ({ mutateAsync: mocks.createOrder }) }));
vi.mock('@/hooks/useProfile', () => ({
  useProfile: () => ({ data: mocks.profile }),
  useUpdateProfile: () => ({ mutate: mocks.saveProfile }),
}));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock('@/components/layout/SeoHelmet', () => ({ SeoHelmet: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
vi.mock('@/lib/errorReporting', () => ({ reportClientError: vi.fn() }));

it('reuses the checkout key after a lost response and locks the form during submission', async () => {
  mocks.createOrder.mockRejectedValueOnce(new Error('Connection lost')).mockResolvedValueOnce({
    id: 'order-1', order_number: 'SC-1', total_amount: 105, payment_status: 'cod_pending',
  });
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Checkout /></MemoryRouter>);

  expect((screen.getByRole('textbox', { name: 'Email' }) as HTMLInputElement).value).toBe('customer@example.com');
  fireEvent.click(screen.getByRole('button', { name: /cash on delivery/i }));
  const submit = screen.getByRole('button', { name: /place order with cod/i });
  fireEvent.click(submit);
  expect((submit as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByRole('button', { name: /confirming your order/i })).toBe(submit);

  expect((await screen.findByRole('alert')).textContent).toContain('We couldn’t confirm your order.');
  expect(mocks.clearCart).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: /place order with cod/i }));

  await waitFor(() => expect(mocks.clearCart).toHaveBeenCalledTimes(1));
  expect(mocks.createOrder).toHaveBeenCalledTimes(2);
  const [first, retry] = mocks.createOrder.mock.calls.map(([order]) => order);
  expect(first.idempotencyKey).toBeTruthy();
  expect(retry).toEqual(first);
  expect(first.customerEmail).toBe('customer@example.com');
  expect(mocks.saveProfile).toHaveBeenCalledTimes(1);
});
