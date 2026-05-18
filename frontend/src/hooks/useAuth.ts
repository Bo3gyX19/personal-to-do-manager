import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { authAPI } from '../utils/api';

export function useAuth() {
  const { user, token, loading, setUser, setToken, setLoading, logout } = useAuthStore();

  useEffect(() => {
    const restoreSession = async () => {
      if (token && !user) {
        try {
          const res = await authAPI.getMe();
          setUser(res.data.user);
          setToken(res.data.token);
        } catch (error) {
          console.error('Session restore failed:', error);
          logout();
        }
      }
      setLoading(false);
    };

    restoreSession();
  }, [token, user, setUser, setToken, setLoading, logout]);

  const loginWithGoogle = () => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    window.location.href = `${apiUrl}/auth/google`;
  };

  const loginWithGithub = () => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    window.location.href = `${apiUrl}/auth/github`;
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      logout();
    }
  };

  return {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    loginWithGoogle,
    loginWithGithub,
    logout: handleLogout,
    setToken,
  };
}
