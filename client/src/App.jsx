import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Sidebar from './components/layout/Sidebar';
import Badge from './components/ui/Badge';
import Card from './components/ui/Card';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

function DashboardPlaceholder() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
      <div className="flex flex-1">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 p-6">
          <div className="mx-auto max-w-4xl">
            <Card
              title={`Welcome, ${user?.name || 'User'}`}
              subtitle="Your session is active and authenticated."
              headerAction={
                <Badge
                  variant={user?.role === 'instructor' ? 'primary' : 'success'}
                  className="capitalize"
                >
                  {user?.role}
                </Badge>
              }
            >
              <p className="text-sm text-slate-600">
                You are signed in as a{' '}
                <span className="font-semibold text-slate-900 capitalize">
                  {user?.role}
                </span>
                . Role-based dashboards and course modules will appear here in Phase 2 and Phase 3.
              </p>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPlaceholder />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
