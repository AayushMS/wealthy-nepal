import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';

// Protected Route component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Layout>{children}</Layout>;
};

// Public Route component (redirect to dashboard if authenticated)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function App() {
  const { isDarkMode, setTheme } = useStore();

  useEffect(() => {
    // Set initial theme
    setTheme(isDarkMode);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Placeholder routes - to be implemented */}
        <Route
          path="/transactions"
          element={
            <ProtectedRoute>
              <div className="p-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Transactions
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Manage your transactions here. (Implementation in progress)
                </p>
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/budgets"
          element={
            <ProtectedRoute>
              <div className="p-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Budgets</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Manage your budgets here. (Implementation in progress)
                </p>
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/goals"
          element={
            <ProtectedRoute>
              <div className="p-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Goals</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Track your savings goals here. (Implementation in progress)
                </p>
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <div className="p-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  View your financial reports here. (Implementation in progress)
                </p>
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <div className="p-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Manage your settings here. (Implementation in progress)
                </p>
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <div className="p-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Welcome to Wealthy!
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Complete your onboarding. (Implementation in progress)
                </p>
              </div>
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
