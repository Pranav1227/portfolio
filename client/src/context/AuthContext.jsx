import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginAdmin, getMe, changePassword as changePasswordApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('pranav_admin_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('pranav_admin_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('pranav_admin_token');
      if (savedToken) {
        try {
          const res = await getMe();
          if (res.data?.success && res.data.admin) {
            setAdmin(res.data.admin);
            localStorage.setItem('pranav_admin_user', JSON.stringify(res.data.admin));
          }
        } catch (err) {
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (username, password) => {
    const res = await loginAdmin({ username, password });
    if (res.data?.success && res.data.token) {
      localStorage.setItem('pranav_admin_token', res.data.token);
      localStorage.setItem('pranav_admin_user', JSON.stringify(res.data.admin));
      setToken(res.data.token);
      setAdmin(res.data.admin);
      return res.data;
    }
    throw new Error(res.data?.message || 'Login failed');
  };

  const logout = () => {
    localStorage.removeItem('pranav_admin_token');
    localStorage.removeItem('pranav_admin_user');
    setToken(null);
    setAdmin(null);
  };

  const updatePassword = async (currentPassword, newPassword) => {
    return await changePasswordApi({ currentPassword, newPassword });
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: !!token,
        loading,
        login,
        logout,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
