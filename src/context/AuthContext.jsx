import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authAPI,
  extractAuthData,
  getErrorMessage,
  isTokenExpired,
  setUnauthorizedHandler,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type, message) => {
      if (!message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const notifySuccess = useCallback((msg) => addToast('success', msg), [addToast]);
  const notifyError = useCallback((msg) => addToast('error', msg), [addToast]);
  const notifyInfo = useCallback((msg) => addToast('info', msg), [addToast]);

  const clearAuth = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Restore auth session on initial page load
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      const savedUser = localStorage.getItem(USER_STORAGE_KEY);

      if (savedToken && !isTokenExpired(savedToken)) {
        setToken(savedToken);
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } else if (savedToken) {
        clearAuth();
      }
    } catch {
      clearAuth();
    } finally {
      setLoading(false);
    }
  }, [clearAuth]);

  // Register global 401 handler for expired/invalid tokens
  useEffect(() => {
    setUnauthorizedHandler((msg) => {
      clearAuth();
      notifyError(msg);
    });
    return () => setUnauthorizedHandler(null);
  }, [clearAuth, notifyError]);

  const login = async (email, password) => {
    try {
      const data = await authAPI.login({ email, password });
      const { token: receivedToken, user: receivedUser } = extractAuthData(data);

      if (!receivedToken) {
        throw new Error('Authentication token missing in server response.');
      }

      localStorage.setItem(TOKEN_STORAGE_KEY, receivedToken);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(receivedUser));
      setToken(receivedToken);
      setUser(receivedUser);

      notifySuccess(`Welcome back, ${receivedUser.name}!`);
      return { success: true, user: receivedUser };
    } catch (error) {
      const message = getErrorMessage(error, 'Invalid email or password.');
      notifyError(message);
      return { success: false, message };
    }
  };

  const register = async ({ name, email, password }) => {
    try {
      const data = await authAPI.register({
        name,
        email,
        password,
        role: 'student',
      });
      notifySuccess(
        data?.message || 'Registration successful! You can now sign in.'
      );
      return { success: true, data };
    } catch (error) {
      const message = getErrorMessage(error, 'Registration failed.');
      notifyError(message);
      return { success: false, message };
    }
  };

  const logout = () => {
    clearAuth();
    notifyInfo('You have been logged out.');
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'admin',
    isStudent: user?.role === 'student',
    login,
    register,
    logout,
    toasts,
    dismissToast,
    notifySuccess,
    notifyError,
    notifyInfo,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
