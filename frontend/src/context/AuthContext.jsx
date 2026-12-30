import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);
const TOKEN_KEY = 'mindbody_access_token';

export function extractApiError(err, fallback = 'An unexpected error occurred.') {
  if (err?.code === 'ERR_NETWORK' || !err?.response) {
    return 'Cannot reach the backend API server. Make sure both servers are running with "npm run dev".';
  }
  const detail = err?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((d) => d.msg || String(d)).join(' ');
  }
  return err?.message || fallback;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }
    try {
      const [me, prof] = await Promise.all([authService.getMe(), authService.getProfile()]);
      setUser(me);
      setProfile(prof);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const register = async ({ email, password, firstName, lastName, consentGranted }) => {
    const res = await authService.register({
      email,
      password,
      first_name: firstName,
      last_name: lastName,
      consent_granted: consentGranted,
    });
    localStorage.setItem(TOKEN_KEY, res.access_token);
    await loadSession();
    return res.user;
  };

  const login = async ({ email, password }) => {
    const res = await authService.login({ email, password });
    localStorage.setItem(TOKEN_KEY, res.access_token);
    await loadSession();
    return res.user;
  };

  const logout = async () => {
    await authService.logout();
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    const prof = await authService.getProfile();
    setProfile(prof);
    return prof;
  };

  const updateProfile = async (payload) => {
    const updated = await authService.updateProfile(payload);
    setProfile(updated);
    return updated;
  };

  const deleteAccount = async () => {
    await authService.deleteAccount();
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
        refreshProfile,
        updateProfile,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
