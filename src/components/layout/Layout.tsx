import { ReactNode } from 'react';
import { useMatch } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { WhatsAppButton } from './WhatsAppButton';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const productPage = useMatch('/product/:slug');
  const checkoutPage = useMatch('/checkout');
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16 lg:pt-20">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      {!productPage && !checkoutPage && <WhatsAppButton />}
    </div>
  );
}
