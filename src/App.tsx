import { useCallback, useState, type ReactNode } from 'react';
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
import { StudyPage } from './pages/StudyPage';
import { TestPage } from './pages/TestPage';
import { ProgressPage } from './pages/ProgressPage';
import { ToolsPage } from './pages/ToolsPage';
import { NoticesPage } from './pages/NoticesPage';
import { AdminPage } from './pages/AdminPage';
import { ProfilePage } from './pages/ProfilePage';
import { DesignSystemPage } from './pages/DesignSystemPage';

function ProtectedShell({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas text-heading">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-brand-accent border-t-brand-primary" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  return <AppShell>{children}</AppShell>;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  return (
    <Routes>
      <Route
        path="/auth"
        element={!loading && user ? <Navigate to="/" replace /> : <AuthPage />}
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
