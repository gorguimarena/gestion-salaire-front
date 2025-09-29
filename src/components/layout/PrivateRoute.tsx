import { Navigate } from 'react-router-dom';
import { useAuthStore, UserRole } from '@/store/authStore';
import { useCompanyStore } from '@/store/companyStore';
import { useCompanyColors } from '@/hooks/useCompanyColors';

interface PrivateRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const PrivateRoute = ({ children, allowedRoles }: PrivateRouteProps) => {
  const { isAuthenticated, user } = useAuthStore();
  const { selectedCompany } = useCompanyStore();
  
  // Apply company colors dynamically
  useCompanyColors(selectedCompany);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};
