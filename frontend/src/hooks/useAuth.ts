import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { authAPI } from '../utils/api';

export function useAuth() {
  const { user, token, loading, setUser, setToken, setLoading, logout } = useAuthStore();

  useEffect(() => {
    if (token && !user) {
      authAPI
        .getMe()
        .then((res) => {
          setUser(res.data.user);
          setLoading(false);
        })
        .catch(() => {
          logout();
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [token, user, setUser, setLoading, logout]);

  const loginWithGoogle = () => {
    window.location.href = '/auth/google';
  };

  const loginWithGithub = () => {
    window.location.href = '/auth/github';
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
