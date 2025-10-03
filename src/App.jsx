import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from './components/ui/toaster';
import { Toaster as Sonner } from './components/ui/sonner';
import { TooltipProvider } from './components/ui/tooltip';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login.jsx';
import SuperAdminDashboard from './pages/dashboard/SuperAdminDashboard.jsx';
import AdminDashboard from './pages/dashboard/AdminDashboard.jsx';
import CashierDashboard from './pages/dashboard/CashierDashboard.jsx';
import EmployeeDashboard from './pages/dashboard/EmployeeDashboard.jsx';
import VigileDashboard from './pages/dashboard/VigileDashboard.jsx';
import Unauthorized from './pages/Unauthorized.jsx';
import NotFound from './pages/NotFound.jsx';
import CompanyList from './pages/companies/CompanyList.jsx';
import CompanyForm from './pages/companies/CompanyForm.jsx';
import UserManagement from './pages/users/UserManagement.jsx';
import EmployeeManagement from './pages/employees/EmployeeManagement.jsx';
import PayrunManagement from './pages/payruns/PayrunManagement.jsx';
import PaymentProcessing from './pages/payments/PaymentProcessing.jsx';
import PrivateRoute from './components/layout/PrivateRoute.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import UserForm from './pages/users/UserForm.jsx';
import EmployeeForm from './pages/employees/EmployeeForm.jsx';
import PayrunForm from './pages/payruns/PayrunForm.jsx';
import PaymentForm from './pages/payments/PaymentForm.jsx';
import AttendanceManagement from './pages/attendance/AttendanceManagement.jsx';

const queryClient = new QueryClient();

const DashboardRedirect = () => {
  const { user } = useAuthStore();

  if (!user) return <Navigate to="/login" replace />;

  if (user.role === 'SUPER_ADMIN') return <Navigate to="/dashboard/super" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/dashboard/admin" replace />;
  if (user.role === 'VIGILE') return <Navigate to="/dashboard/vigile" replace />;

  // Check if user is an employee (has contractType) or just a cashier
  if (user.contractType) {
    return <Navigate to="/dashboard/employee" replace />;
  }

  return <Navigate to="/dashboard/cashier" replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route path="/" element={<Login />} />

          {/* All authenticated routes wrapped in DashboardLayout */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }
          >
            {/* Dashboard routes */}
            <Route path="dashboard" element={<DashboardRedirect />} />
            <Route
              path="dashboard/super"
              element={
                <PrivateRoute allowedRoles={['SUPER_ADMIN']}>
                  <SuperAdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="dashboard/admin"
              element={
                <PrivateRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="dashboard/employee"
              element={
                <PrivateRoute allowedRoles={['CASHIER']}>
                  <EmployeeDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="dashboard/cashier"
              element={
                <PrivateRoute allowedRoles={['CASHIER']}>
                  <CashierDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="dashboard/vigile"
              element={
                <PrivateRoute allowedRoles={['VIGILE']}>
                  <VigileDashboard />
                </PrivateRoute>
              }
            />

            {/* Super Admin Routes */}
            <Route
              path="companies"
              element={
                <PrivateRoute allowedRoles={['SUPER_ADMIN']}>
                  <CompanyList />
                </PrivateRoute>
              }
            />
            <Route
              path="companies/new"
              element={
                <PrivateRoute allowedRoles={['SUPER_ADMIN']}>
                  <CompanyForm />
                </PrivateRoute>
              }
            />
            <Route
              path="users"
              element={
                <PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
                  <UserManagement />
                </PrivateRoute>
              }
            />
            <Route
              path="users/new"
              element={
                <PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
                  <UserForm />
                </PrivateRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="employees"
              element={
                <PrivateRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                  <EmployeeManagement />
                </PrivateRoute>
              }
            />
            <Route
              path="employees/new"
              element={
                <PrivateRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                  <EmployeeForm />
                </PrivateRoute>
              }
            />
            <Route
              path="payruns"
              element={
                <PrivateRoute allowedRoles={['ADMIN', 'CASHIER', 'SUPER_ADMIN']}>
                  <PayrunManagement />
                </PrivateRoute>
              }
            />
            <Route
              path="payruns/new"
              element={
                <PrivateRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                  <PayrunForm />
                </PrivateRoute>
              }
            />
            <Route
              path="attendance"
              element={
                <PrivateRoute allowedRoles={['ADMIN', 'VIGILE', 'SUPER_ADMIN']}>
                  <AttendanceManagement />
                </PrivateRoute>
              }
            />

            {/* Cashier Routes */}
            <Route
              path="payments"
              element={
                <PrivateRoute allowedRoles={['ADMIN', 'CASHIER', 'SUPER_ADMIN']}>
                  <PaymentProcessing />
                </PrivateRoute>
              }
            />
            <Route
              path="payments/new"
              element={
                <PrivateRoute allowedRoles={['CASHIER']}>
                  <PaymentForm />
                </PrivateRoute>
              }
            />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;