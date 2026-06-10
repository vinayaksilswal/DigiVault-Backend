import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Layouts
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/guards/ProtectedRoute';

// Landing
import LandingPage from './pages/landing/LandingPage';
import MarketplacePage from './pages/landing/MarketplacePage';
import ProductDetailPage from './pages/landing/ProductDetailPage';
import CheckoutPage from './pages/landing/CheckoutPage';

// Auth
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Admin
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProductManager from './pages/admin/ProductManager';
import OrdersPage from './pages/admin/OrdersPage';
import WebhookConfig from './pages/admin/WebhookConfig';

// Customer
import CustomerLayout from './pages/customer/CustomerLayout';
import MyLibrary from './pages/customer/MyLibrary';
import MyOrders from './pages/customer/MyOrders';
import ProfilePage from './pages/customer/ProfilePage';

// Components
import ToastContainer from './components/ToastContainer';

export default function App() {
  return (
    <>
      <Navbar />
      <ToastContainer />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/checkout/:id" element={<CheckoutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Admin Routes — requires admin role */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<ProductManager />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="webhooks" element={<WebhookConfig />} />
        </Route>

        {/* Customer Dashboard — requires authentication */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <CustomerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<MyLibrary />} />
          <Route path="orders" element={<MyOrders />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </>
  );
}
