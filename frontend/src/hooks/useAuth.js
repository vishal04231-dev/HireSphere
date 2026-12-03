import { useSelector } from 'react-redux';

export default function useAuth() {
  const { user, profile, company, token, loading, initialized } = useSelector((state) => state.auth);
  return {
    user,
    profile,
    company,
    token,
    loading,
    initialized,
    isAuthenticated: Boolean(user && token),
    role: user?.role || null,
  };
}
