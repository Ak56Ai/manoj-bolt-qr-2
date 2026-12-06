import { BrowserRouter, Navigate, useRoutes } from 'react-router-dom';
import { AuthProvider } from '@/core/auth/AuthProvider';
import { useAuth } from '@/core/auth/useAuth';
import { moduleRegistry, templateRegistry } from './moduleRegistry';
import { TemplateRegistryProvider } from '@/core/utils/templateRegistry';import DashboardShell from './DashboardShell';

function ProtectedDashboard() {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-bq-bg"><div className="h-10 w-10 animate-spin rounded-full border-4 border-black/10 border-t-black" /></div>;
  }
  if (!user) return <Navigate to="/login" replace />;

  const tabs = moduleRegistry
    .flatMap((module) => module.dashboardTabs ?? [])
    .sort((a, b) => a.order - b.order);

  return <DashboardShell tabs={tabs} />;
}

function AppRoutes() {
  const routes = [
    ...moduleRegistry.flatMap((module) => module.routes),
    { path: '/dashboard', element: <ProtectedDashboard /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ];
  return useRoutes(routes);
}

export default function App() {
  return (
    <AuthProvider>
      <TemplateRegistryProvider registry={templateRegistry}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TemplateRegistryProvider>
    </AuthProvider>
  );
}
