import React, { useState, Suspense, lazy } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Components
import { Navbar } from './components/Navbar';
import { SafetyBanner } from './components/SafetyBanner';
import { DemoModeBanner } from './components/DemoModeBanner';
import { Footer } from './components/Footer';
import { BottomNavBar } from './components/BottomNavBar';
import { BottomSheetDrawer } from './components/BottomSheetDrawer';

// Views - Eagerly loaded
import { LandingView } from './views/LandingView';

// Views - Code-split & Lazy-loaded for rapid low-bandwidth mountain load
const ReportSpringView = lazy(() => import('./views/ReportSpringView').then(m => ({ default: m.ReportSpringView })));
const SubmissionSuccessView = lazy(() => import('./views/SubmissionSuccessView').then(m => ({ default: m.SubmissionSuccessView })));
const InteractiveMapView = lazy(() => import('./views/InteractiveMapView').then(m => ({ default: m.InteractiveMapView })));
const SpringDetailView = lazy(() => import('./views/SpringDetailView').then(m => ({ default: m.SpringDetailView })));
const DashboardView = lazy(() => import('./views/DashboardView').then(m => ({ default: m.DashboardView })));
const ReviewerQueueView = lazy(() => import('./views/ReviewerQueueView').then(m => ({ default: m.ReviewerQueueView })));
const InspectionsView = lazy(() => import('./views/InspectionsView').then(m => ({ default: m.InspectionsView })));
const RestorationsView = lazy(() => import('./views/RestorationsView').then(m => ({ default: m.RestorationsView })));
const AdminAuditView = lazy(() => import('./views/AdminAuditView').then(m => ({ default: m.AdminAuditView })));
const IntegrationHealthView = lazy(() => import('./views/IntegrationHealthView').then(m => ({ default: m.IntegrationHealthView })));
const PrivacyHelpView = lazy(() => import('./views/PrivacyHelpView').then(m => ({ default: m.PrivacyHelpView })));
const LoginView = lazy(() => import('./views/LoginView').then(m => ({ default: m.LoginView })));
const TrackReportView = lazy(() => import('./views/TrackReportView').then(m => ({ default: m.TrackReportView })));

function ViewFallback() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[350px] py-16 text-slate-500">
      <div className="w-9 h-9 border-3 border-sky-600 border-t-transparent rounded-full animate-spin mb-3" />
      <p className="text-xs font-semibold text-slate-600">Loading Dhara-Drop Module...</p>
    </div>
  );
}

export function AppContent() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<string>('landing');
  const [viewParam, setViewParam] = useState<any>(null);
  const [lastSubmissionResult, setLastSubmissionResult] = useState<any>(null);
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const handleNavigate = (view: string, param?: any) => {
    setCurrentView(view);
    setViewParam(param || null);
    setIsMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReportSuccess = (reportData: any) => {
    setLastSubmissionResult(reportData);
    setCurrentView('success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Mandatory Authentication Gate: require user sign up or sign in before using the application
  if (!user) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-[#FAF8F5] text-[#14222B] font-sans selection:bg-[#166534] selection:text-white">
        <SafetyBanner />
        <Navbar currentView="login" onNavigate={handleNavigate} />
        <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 outline-none">
          <Suspense fallback={<ViewFallback />}>
            <LoginView onSuccess={() => handleNavigate('landing')} />
          </Suspense>
        </main>
        <Footer onNavigate={handleNavigate} />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#FAF8F5] text-[#14222B] font-sans selection:bg-[#166534] selection:text-white">
      {/* Keyboard Accessibility Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-slate-900 focus:text-white focus:rounded-lg focus:shadow-xl focus:ring-2 focus:ring-sky-500 text-xs font-semibold"
      >
        Skip to main content
      </a>

      {/* Mountain Safety Checklist Alert */}
      <SafetyBanner />

      {/* Demo Mode Notice */}
      <DemoModeBanner />

      {/* Main Responsive Navigation Bar */}
      <Navbar currentView={currentView} onNavigate={handleNavigate} />

      {/* Main Content Area - with bottom-nav-safe spacing on mobile */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-12 outline-none">
        <Suspense fallback={<ViewFallback />}>
          {currentView === 'landing' && (
            <LandingView onNavigate={handleNavigate} />
          )}

          {currentView === 'report' && (
            <ReportSpringView
              onSuccess={handleReportSuccess}
              onCancel={() => handleNavigate('landing')}
            />
          )}

          {currentView === 'success' && (
            <SubmissionSuccessView
              reportData={lastSubmissionResult}
              onNavigate={handleNavigate}
              onNewReport={() => handleNavigate('report')}
            />
          )}

          {currentView === 'map' && (
            <InteractiveMapView onNavigate={handleNavigate} />
          )}

          {currentView === 'track' && (
            <TrackReportView
              initialReportId={viewParam}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'spring_detail' && (
            <SpringDetailView
              springId={viewParam || 'SPR-ALM-001'}
              onBack={() => handleNavigate('map')}
              onReportSpring={() => handleNavigate('report')}
            />
          )}

          {currentView === 'dashboard' && (
            <DashboardView onNavigate={handleNavigate} />
          )}

          {currentView === 'review_queue' && (
            <ReviewerQueueView onNavigate={handleNavigate} />
          )}

          {currentView === 'inspections' && (
            <InspectionsView
              initialSpringId={viewParam}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'restorations' && (
            <RestorationsView onNavigate={handleNavigate} />
          )}

          {currentView === 'integrations' && (
            <IntegrationHealthView />
          )}

          {currentView === 'audit' && (
            <AdminAuditView />
          )}

          {currentView === 'privacy_help' && (
            <PrivacyHelpView />
          )}

          {currentView === 'login' && (
            <LoginView onSuccess={() => handleNavigate('dashboard')} />
          )}
        </Suspense>
      </main>

      {/* Mobile-First Thumb Navigation Bar */}
      <BottomNavBar
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenMore={() => setIsMoreOpen(true)}
        isMoreOpen={isMoreOpen}
      />

      {/* Mobile Bottom Sheet Drawer for More/Settings/Roles */}
      <BottomSheetDrawer
        isOpen={isMoreOpen}
        onClose={() => setIsMoreOpen(false)}
        currentView={currentView}
        onNavigate={handleNavigate}
      />

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
