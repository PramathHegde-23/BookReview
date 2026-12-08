import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { setAuthToken } from '../utils/axiosConfig';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

  const logout = () => {
    localStorage.removeItem('token');
    setAuthToken(null);
    setUser(null);
  };

  const startSession = ({ token, user: signedIn }) => {
    localStorage.setItem('token', token);
    setAuthToken(token);
    setUser(signedIn);
  };

  // Restore the session after a page reload
  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    axios
      .get('/api/users/me')
      .then((res) => setUser(res.data.user))
      .catch((err) => {
        if (err.response?.status === 401) logout();
      })
      .finally(() => setLoading(false));
  }, []);

  const register = async (formData) => {
    const res = await axios.post('/api/users/register', formData);
    startSession(res.data);
  };

  const login = async (identifier, password) => {
    const res = await axios.post('/api/users/login', { identifier, password });
    startSession(res.data);
  };

  const updateProfile = async (userData) => {
    const res = await axios.put(`/api/users/${user._id}`, userData);
    setUser(res.data.user);
  };

  const updatePassword = (passwordData) =>
    axios.put(`/api/users/${user._id}/password`, passwordData);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        register,
        login,
        logout,
        updateProfile,
        updatePassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
