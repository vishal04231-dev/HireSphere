import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export default function RoleRoute({ allowedRoles = [] }) {
  const { role } = useAuth();

  if (!role || !allowedRoles.includes(role)) {
    const fallback =
      role === 'admin'
        ? '/admin/overview'
        : role === 'recruiter'
          ? '/recruiter/overview'
          : role === 'candidate'
            ? '/candidate/overview'
            : '/';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
