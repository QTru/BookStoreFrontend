import { Outlet } from 'react-router-dom';
import Header from '@/components/layout/Header/Header';
import Footer from '@/components/layout/Footer/Footer';
import Toaster from '@/components/common/Toaster/Toaster';
import CartMergeDialog from '@/features/cart/components/CartMergeDialog/CartMergeDialog';
import { useSessionRefresh } from '@/features/auth/hooks/useSessionRefresh';

export default function MainLayout() {
  useSessionRefresh();
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
      <CartMergeDialog />
    </div>
  );
}
