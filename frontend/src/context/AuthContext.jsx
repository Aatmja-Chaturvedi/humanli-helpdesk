import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('humanli_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem('humanli_token');
    localStorage.removeItem('humanli_user');
    setUser(null);
  }, []);

  const verifySession = useCallback(async () => {
    const token = localStorage.getItem('humanli_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      const verifiedUser = data.data.user;
      localStorage.setItem('humanli_user', JSON.stringify(verifiedUser));
      setUser(verifiedUser);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener('humanli:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('humanli:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { token, user: loggedInUser } = data.data;
    localStorage.setItem('humanli_token', token);
    localStorage.setItem('humanli_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    const { token, user: registeredUser } = data.data;
    localStorage.setItem('humanli_token', token);
    localStorage.setItem('humanli_user', JSON.stringify(registeredUser));
    setUser(registeredUser);
    return registeredUser;
  };

  const logout = async () => {
    try {
      if (localStorage.getItem('humanli_token')) {
        await api.post('/auth/logout');
      }
    } catch {
      // Ignore network errors during logout; clear client session regardless
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};
