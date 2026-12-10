import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import ProductDetail from './ProductDetail';

const store = vi.hoisted(() => ({
  addItem: vi.fn(),
  product: { id: 'urli', slug: 'urli', name: 'Lotus Pond Urli', price: 149, stock_quantity: 0, description: 'A hand-poured centrepiece.', image_urls: [] },
  single: { id: 'single', name: 'Single', price: 149, stock_quantity: 0 },
  pair: { id: 'pair', name: 'Pair', price: 279, stock_quantity: 2 },
}));

vi.mock('@/hooks/useProducts', () => ({ useProductBySlug: () => ({ data: store.product }) }));
vi.mock('@/hooks/useVariants', () => ({ useProductVariants: () => ({ data: [store.single, store.pair] }) }));
vi.mock('@/contexts/CartContext', () => ({ useCart: () => ({ addItem: store.addItem }) }));
vi.mock('@/contexts/AuthContext', () => ({ useOptionalAuth: () => null }));
vi.mock('@/contexts/MobileFavoritesContext', () => ({ useOptionalMobileFavorites: () => null }));
vi.mock('@/hooks/useWishlist', () => ({ useWishlist: () => ({}), useAddToWishlist: () => ({}), useRemoveFromWishlist: () => ({}) }));
vi.mock('@/hooks/useReviews', () => ({ useReviewStats: () => ({}) }));
vi.mock('@/components/product/ProductReviews', () => ({ ProductReviews: () => null }));
vi.mock('@/components/product/RelatedProducts', () => ({ RelatedProducts: () => null }));
vi.mock('@/components/product/ScentPassportButton', () => ({ ScentPassportButton: () => null }));
vi.mock('@/components/layout/SeoHelmet', () => ({ SeoHelmet: () => null }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));

it('shows variant price and availability and adds the chosen variant to the bag', () => {
  render(
    <MemoryRouter initialEntries={['/product/urli']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes><Route path="/product/:slug" element={<ProductDetail />} /></Routes>
    </MemoryRouter>,
  );

  const single = screen.getByRole<HTMLInputElement>('radio', { name: /single/i });
  const pair = screen.getByRole<HTMLInputElement>('radio', { name: /pair/i });
  expect(pair.checked).toBe(true);
  fireEvent.click(single);
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Sold out' }).disabled).toBe(true);
  fireEvent.click(pair);
  fireEvent.click(screen.getByRole('button', { name: /increase quantity/i }));
  fireEvent.click(screen.getByRole('button', { name: /add to bag.*558/i }));
  expect(store.addItem).toHaveBeenCalledWith(store.product, 2, store.pair);
});
