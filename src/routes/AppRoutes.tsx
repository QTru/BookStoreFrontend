import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout/MainLayout';
import Home from '@/pages/Home/Home';
import Catalogue from '@/pages/Catalogue/Catalogue';
import BookDetail from '@/pages/BookDetail/BookDetail';
import Cart from '@/pages/Cart/Cart';
import Login from '@/pages/Login/Login';
import Register from '@/pages/Register/Register';
import Account from '@/pages/Account/Account';
import Orders from '@/pages/Orders/Orders';
import OrderDetail from '@/pages/OrderDetail/OrderDetail';
import Wishlist from '@/pages/Wishlist/Wishlist';
import Library from '@/pages/Library/Library';
import Checkout from '@/pages/Checkout/Checkout';
import CheckoutPay from '@/pages/CheckoutPay/CheckoutPay';
import AdminLayout from '@/components/layout/AdminLayout/AdminLayout';
import AdminProducts from '@/pages/Admin/AdminProducts/AdminProducts';
import AdminProductEdit from '@/pages/Admin/AdminProductEdit/AdminProductEdit';
import AdminCategories from '@/pages/Admin/AdminCategories/AdminCategories';
import AdminAccounts from '@/pages/Admin/AdminAccounts/AdminAccounts';
import AdminAccountDetail from '@/pages/Admin/AdminAccountDetail/AdminAccountDetail';
import AdminOrders from '@/pages/Admin/AdminOrders/AdminOrders';
import AdminOrderDetail from '@/pages/Admin/AdminOrderDetail/AdminOrderDetail';
import AdminReturns from '@/pages/Admin/AdminReturns/AdminReturns';
import AdminShipments from '@/pages/Admin/AdminShipments/AdminShipments';
import AdminSuppliers from '@/pages/Admin/AdminSuppliers/AdminSuppliers';
import AdminStockReceipts from '@/pages/Admin/AdminStockReceipts/AdminStockReceipts';
import AdminStockReceiptDetail from '@/pages/Admin/AdminStockReceiptDetail/AdminStockReceiptDetail';
import AdminStockReceiptEdit from '@/pages/Admin/AdminStockReceiptEdit/AdminStockReceiptEdit';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';

// Loaded on demand: it carries the chart library, which the shop pages never need.
const AdminDashboard = lazy(() => import('@/pages/Admin/AdminDashboard/AdminDashboard'));
// Likewise the reader carries pdf.js.
const Reader = lazy(() => import('@/pages/Reader/Reader'));

const readerFallback = <div className="h-72 animate-pulse rounded-lg bg-charcoal/10" />;

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="catalogue" element={<Catalogue />} />
        <Route path="books/:slug" element={<BookDetail />} />
        <Route path="cart" element={<Cart />} />
        <Route
          path="checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="checkout/pay/:code"
          element={
            <ProtectedRoute>
              <CheckoutPay />
            </ProtectedRoute>
          }
        />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route
          path="account"
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />
        <Route
          path="account/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="account/library"
          element={
            <ProtectedRoute>
              <Library />
            </ProtectedRoute>
          }
        />
        <Route
          path="read/:variantId"
          element={
            <ProtectedRoute>
              <Suspense fallback={readerFallback}>
                <Reader mode="library" />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="sample/:variantId"
          element={
            <Suspense fallback={readerFallback}>
              <Reader mode="sample" />
            </Suspense>
          }
        />
        <Route
          path="account/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />
        <Route
          path="account/orders/:code"
          element={
            <ProtectedRoute>
              <OrderDetail />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Back office (admins only): its own layout, full width. */}
      <Route
        path="admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route
          index
          element={
            <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-charcoal/10" />}>
              <AdminDashboard />
            </Suspense>
          }
        />
        <Route path="products" element={<AdminProducts />} />
        <Route path="products/new" element={<AdminProductEdit />} />
        <Route path="products/:id" element={<AdminProductEdit />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="accounts" element={<AdminAccounts />} />
        <Route path="accounts/:id" element={<AdminAccountDetail />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="orders/:code" element={<AdminOrderDetail />} />
        <Route path="shipments" element={<AdminShipments />} />
        <Route path="returns" element={<AdminReturns />} />
        <Route path="suppliers" element={<AdminSuppliers />} />
        <Route path="stock-receipts" element={<AdminStockReceipts />} />
        <Route path="stock-receipts/new" element={<AdminStockReceiptEdit />} />
        <Route path="stock-receipts/:id" element={<AdminStockReceiptDetail />} />
        <Route path="stock-receipts/:id/edit" element={<AdminStockReceiptEdit />} />
      </Route>
    </Routes>
  );
}
