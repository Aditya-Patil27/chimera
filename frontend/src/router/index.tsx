import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import Login from '../pages/Login';
import AuthCallback from '../pages/AuthCallback';
import Inbox from '../pages/Inbox';
import ThreadView from '../pages/ThreadView';
import CommanderLayout from '../components/CommanderLayout';

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/auth/callback',
    element: <AuthCallback />,
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        element: <CommanderLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="/inbox" replace />,
          },
          {
            path: 'inbox',
            element: <Inbox />,
          },
          {
            path: 'thread/:threadId',
            element: <ThreadView />,
          },
          {
            path: 'morning-brief',
            element: <div className="h-full flex items-center justify-center text-cyber-text-muted">Morning Brief - Coming Soon</div>,
          },
          {
            path: 'analytics',
            element: <div className="h-full flex items-center justify-center text-cyber-text-muted">Analytics - Coming Soon</div>,
          },
          {
            path: 'settings',
            element: <div className="h-full flex items-center justify-center text-cyber-text-muted">Settings - Coming Soon</div>,
          },
        ],
      },
    ],
  },
]);

export const AppRouter = () => {
  return <RouterProvider router={router} />;
};

export default AppRouter;
