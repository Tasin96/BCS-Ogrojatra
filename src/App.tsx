import { lazy, Suspense, useCallback, useState, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { ThemeProvider } from './theme/ThemeContext';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { PlatformProvider } from './data/platformStore';
import { ToastProvider } from './components/ui/Toast';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { SplashScreen } from './components/brand/SplashScreen';
import { AppShell } from './components/layout/AppShell';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';

// Lazy-load secondary routes for faster initial load & Android WebView performance
const StudyPage = lazy(() => import('./pages/StudyPage').then((m) => ({ default: m.StudyPage })));
const TestPage = lazy(() => import('./pages/TestPage').then((m) => ({ default: m.TestPage })));
const ProgressPage = lazy(() => import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage })));
const ToolsPage = lazy(() => import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage })));
const NoticesPage = lazy(() => import('./pages/NoticesPage').then((m) => ({ default: m.NoticesPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const DesignSystemPage = lazy(() =>
  import('./pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-9 w-9 animate-spin rounded-full border-3 border-brand-accent border-t-brand-primary" />
    </div>
  );
}

function ProtectedShell({ children }: { children: ReactNode }) {
  const { user, loading, isPasswordRecovery } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas text-heading">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-brand-accent border-t-brand-primary" />
      </div>
    );
  }
  if (!user || isPasswordRecovery) {
    return <Navigate to="/auth" replace />;
  }
  return (
    <AppShell>
      <Suspense fallback={<RouteFallback />}>{children}</Suspense>
    </AppShell>
  );
}

function AppRoutes() {
  const { user, loading, isPasswordRecovery, recoveryUrlError } = useAuth();

  return (
    <Routes>
      <Route
        path="/auth"
        element={
          !loading && user && !isPasswordRecovery && !recoveryUrlError ? (
            <Navigate to="/" replace />
          ) : (
            <AuthPage />
          )
        }
      />
      <Route
        path="/"
        element={
          <ProtectedShell>
            <DashboardPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/study"
        element={
          <ProtectedShell>
            <StudyPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/previous-years"
        element={
          <ProtectedShell>
            <StudyPage defaultTab="previous" />
          </ProtectedShell>
        }
      />
      <Route
        path="/resources"
        element={
          <ProtectedShell>
            <StudyPage defaultTab="resources" />
          </ProtectedShell>
        }
      />
      <Route
        path="/test"
        element={
          <ProtectedShell>
            <TestPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/progress"
        element={
          <ProtectedShell>
            <ProgressPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/tools"
        element={
          <ProtectedShell>
            <ToolsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/notices"
        element={
          <ProtectedShell>
            <NoticesPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedShell>
            <AdminPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedShell>
            <ProfilePage />
          </ProtectedShell>
        }
      />
      <Route
        path="/design-system"
        element={
          <ProtectedShell>
            <DesignSystemPage />
          </ProtectedShell>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const dismissSplash = useCallback(() => setShowSplash(false), []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <ToastProvider>
            <AuthProvider>
              <PlatformProvider>
                {showSplash ? <SplashScreen onComplete={dismissSplash} /> : null}
                <BrowserRouter>
                  <AppRoutes />
                </BrowserRouter>
              </PlatformProvider>
            </AuthProvider>
          </ToastProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
