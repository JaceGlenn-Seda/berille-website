import { lazy, Suspense } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import SmoothScroll from './components/SmoothScroll';
import ComingSoon from '@/pages/ComingSoon';
import Account from '@/pages/Account';
import Welcome from '@/pages/Welcome';
const Admin = lazy(() => import('@/pages/admin/Admin'));
import About from '@/pages/About';
import Services from '@/pages/Services';
import Faq from '@/pages/Faq';
import Events from '@/pages/Events';
import CheckoutComplete from '@/pages/CheckoutComplete';
import { AccountPromptProvider } from '@/components/account/AccountPrompt';
import Merch from '@/pages/Merch';
import MerchProduct from '@/pages/MerchProduct';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/layout/Layout';
import Home from '@/pages/Home';
import Pillar from '@/pages/Pillar';
import Privacy from '@/pages/Privacy';
import Bookstore from '@/pages/Bookstore';
import BookPage from '@/pages/BookPage';
import Pricing from '@/pages/Pricing';
import Publish from '@/pages/Publish';
import Cart from '@/pages/Cart';
import IsbnRegistration from '@/pages/IsbnRegistration';
import Contact from '@/pages/Contact';
import Reader from '@/pages/Reader';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError && authError.type === 'user_not_registered') {
    return <UserNotRegisteredError />;
  }

  // Render the main app (the bookstore is public; only the dashboard requires login)
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/read/:slug" element={<Reader />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        {["reading", "publishing", "printing"].map((id) => <Route key={id} path={`/${id}`} element={<Pillar key={id} id={id} />} />)}
        <Route path="/bookstore" element={<Bookstore />} />
        <Route path="/book/:slug" element={<BookPage />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/publish" element={<Publish />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/print-prices" element={<Navigate to="/pricing" replace />} />
        <Route path="/isbn-registration" element={<IsbnRegistration />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/merch" element={<Merch />} />
        <Route path="/merch/:id" element={<MerchProduct />} />
        <Route path="/account" element={<Account />} />
        <Route path="/checkout/complete" element={<CheckoutComplete />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/events" element={<Events />} />
        <Route path="/read-online" element={<Navigate to="/read/salt-and-sunrise" replace />} />
        <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
          <Route path="/dashboard" element={<Navigate to="/account" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <SmoothScroll />
          <AccountPromptProvider>
            <AuthenticatedApp />
          </AccountPromptProvider>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
