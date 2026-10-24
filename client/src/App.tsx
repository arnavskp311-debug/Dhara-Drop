import React, { useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Components
import { Navbar } from './components/Navbar';
import { SafetyBanner } from './components/SafetyBanner';
import { DemoModeBanner } from './components/DemoModeBanner';
import { Footer } from './components/Footer';

// Views
import { LandingView } from './views/LandingView';
import { ReportSpringView } from './views/ReportSpringView';
import { SubmissionSuccessView } from './views/SubmissionSuccessView';
import { InteractiveMapView } from './views/InteractiveMapView';
import { SpringDetailView } from './views/SpringDetailView';
import { DashboardView } from './views/DashboardView';
import { ReviewerQueueView } from './views/ReviewerQueueView';
import { InspectionsView } from './views/InspectionsView';
import { RestorationsView } from './views/RestorationsView';
import { AdminAuditView } from './views/AdminAuditView';
import { IntegrationHealthView } from './views/IntegrationHealthView';
import { PrivacyHelpView } from './views/PrivacyHelpView';
import { LoginView } from './views/LoginView';
import { TrackReportView } from './views/TrackReportView';

export function AppContent() {
  const [currentView, setCurrentView] = useState<string>('landing');
  const [viewParam, setViewParam] = useState<any>(null);
  const [lastSubmissionResult, setLastSubmissionResult] = useState<any>(null);

  const handleNavigate = (view: string, param?: any) => {
    setCurrentView(view);
    setViewParam(param || null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReportSuccess = (reportData: any) => {
    setLastSubmissionResult(reportData);
    setCurrentView('success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-sky-600 selection:text-white">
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

      {/* Main Content Area */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 outline-none">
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
      </main>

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
