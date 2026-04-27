import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { PrivateRoute } from './router/PrivateRoute';
import { RoleRoute } from './router/RoleRoute';
import { PortalLayout } from './components/layout/PortalLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/provider/DashboardPage';
import ProfilePage from './pages/provider/ProfilePage';
import ApplicationsPage from './pages/provider/ApplicationsPage';
import NewApplicationWizard from './pages/provider/applications/NewApplicationWizard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ApplicationQueue from './pages/admin/ApplicationQueue';
import ApplicationReviewPage from './pages/admin/ApplicationReviewPage';
import UserManagement from './pages/admin/UserManagement';
import AuditLogPage from './pages/admin/AuditLogPage';

function PlaceholderPage({ title }) {
  return (
    <div className="min-h-screen bg-surface-2 flex items-center justify-center">
      <div className="bg-surface border-[0.5px] border-border2 rounded-lg p-8 text-center">
        <div className="text-[20px] font-medium text-ink mb-2">{title}</div>
        <div className="text-[13px] text-ink3">This page is coming in the next phase.</div>
      </div>
    </div>
  );
}

const ADMIN_ROLES = ['credentialing_specialist', 'system_admin', 'read_only_auditor', 'clinic_admin'];

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <PortalLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/applications', element: <ApplicationsPage /> },
          { path: '/applications/new', element: <NewApplicationWizard /> },
          { path: '/documents', element: <PlaceholderPage title="Documents" /> },
          { path: '/messages', element: <PlaceholderPage title="Messages" /> },
          { path: '/profile', element: <ProfilePage /> },
        ]
      }
    ],
  },
  {
    element: <RoleRoute roles={ADMIN_ROLES} />,
    children: [
      {
        element: <PortalLayout />,
        children: [
          { path: '/admin', element: <AdminDashboard /> },
          { path: '/admin/queue', element: <ApplicationQueue /> },
          { path: '/admin/review/:id', element: <ApplicationReviewPage /> },
          { path: '/admin/users', element: <UserManagement /> },
          { path: '/admin/audit', element: <AuditLogPage /> },
        ]
      }
    ],
  },
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '*', element: <Navigate to="/login" replace /> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
