import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ToastContainer from './components/common/Toast';
import DashboardLayout from './components/layout/DashboardLayout';

import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import OnboardingPage from './pages/OnboardingPage';
import OverviewPage from './pages/OverviewPage';
import BusinessProfilePage from './pages/BusinessProfilePage';
import ProductsPage from './pages/ProductsPage';
import ContentStudioPage from './pages/ContentStudioPage';
import CampaignPlannerPage from './pages/CampaignPlannerPage';
import CustomerInsightsPage from './pages/CustomerInsightsPage';
import OffersPage from './pages/OffersPage';
import AnalyticsPage from './pages/AnalyticsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import SettingsPage from './pages/SettingsPage';

function ProtectedRoute({ children, requireBusiness = true }) {
  const { user, business, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (requireBusiness && !business) return <Navigate to="/onboarding" replace />;
  return children;
}

function AppRoutes() {
  const { toasts, dismissToast } = useAuth();

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute requireBusiness={false}>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute requireBusiness={true}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/overview" element={<OverviewPage />} />
          <Route path="/business-profile" element={<BusinessProfilePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/content-studio" element={<ContentStudioPage />} />
          <Route path="/campaigns" element={<CampaignPlannerPage />} />
          <Route path="/customer-insights" element={<CustomerInsightsPage />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/recommendations" element={<RecommendationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
