import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import { LoadingSpinner } from './components/shared/LoadingSpinner';

// Lazy load pages
const Login = lazy(() => import('./pages/Login'));
const Wizard = lazy(() => import('./pages/Wizard'));
const QuoteResult = lazy(() => import('./pages/QuoteResult'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const EstimatesPage = lazy(() => import('./pages/EstimatesPage'));
const BuilderPage = lazy(() => import('./pages/BuilderPage'));
const UsersPage = lazy(() => import('./pages/UsersPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const ActivityLogPage = lazy(() => import('./pages/ActivityLogPage'));

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/admin" replace />;
  return <>{children}</>;
}

function PageLoader() {
  return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <LoadingSpinner size={40} />
    </div>
  );
}

export default function App() {
  const { init } = useAuthStore();

  useEffect(() => {
    init();
  }, [init]);

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#132040',
            color: '#fff',
            border: '1px solid #2E4060',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#00D46A', secondary: '#0B1628' } },
          error: { iconTheme: { primary: '#FF3D5A', secondary: '#fff' } },
        }}
      />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Wizard />} />
          <Route path="/wizard/:step" element={<Wizard />} />
          <Route path="/wizard/processing" element={<Wizard />} />
          <Route path="/quote/:token" element={<QuoteResult />} />
          <Route path="/login" element={<Login />} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/catalog" element={<ProtectedRoute roles={['ADMIN']}><CatalogPage /></ProtectedRoute>} />
          <Route path="/admin/estimates" element={<ProtectedRoute roles={['ADMIN', 'ESTIMATOR']}><EstimatesPage /></ProtectedRoute>} />
          <Route path="/admin/estimates/:id" element={<ProtectedRoute roles={['ADMIN', 'ESTIMATOR']}><BuilderPage /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['ADMIN']}><UsersPage /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute roles={['ADMIN']}><AnalyticsPage /></ProtectedRoute>} />
          <Route path="/admin/activity-log" element={<ProtectedRoute roles={['ADMIN']}><ActivityLogPage /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}
