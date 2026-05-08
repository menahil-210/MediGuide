import { createBrowserRouter } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import AiAssistantPage from '../pages/AiAssistantPage';
import AdminDashboardPage from '../pages/AdminDashboardPage';
import DashboardPage from '../pages/DashboardPage';
import DrugDetailPage from '../pages/DrugDetailPage';
import DrugInteractionPage from '../pages/DrugInteractionPage';
import DrugSearchPage from '../pages/DrugSearchPage';
import HealthProfilePage from '../pages/HealthProfilePage';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import ReportsFinancePage from '../pages/ReportsFinancePage';
import SignupPage from '../pages/SignupPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'signup', element: <SignupPage /> },
      {
        element: <ProtectedRoute allowedRoles={['patient', 'caregiver', 'admin']} />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'profile', element: <HealthProfilePage /> },
          { path: 'drugs', element: <DrugSearchPage /> },
          { path: 'drugs/:drugName', element: <DrugDetailPage /> },
          { path: 'interactions', element: <DrugInteractionPage /> },
          { path: 'ai', element: <AiAssistantPage /> },
          { path: 'reports', element: <ReportsFinancePage /> },
          {
            element: <ProtectedRoute allowedRoles={['admin']} />,
            children: [{ path: 'admin', element: <AdminDashboardPage /> }],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
