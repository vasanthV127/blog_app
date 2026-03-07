import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getSavedUsername, logout as apiLogout } from '../api/auth';

interface AuthContextType {
  user: string | null;
  loading: boolean;
  loginUser: (username: string) => void;
  logoutUser: () => Promise<void>;
}

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// ─── Provider – wrap your whole app with this ────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]       = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // On app start, check if user was previously logged in
  useEffect(() => {
    getSavedUsername().then(savedUser => {
      if (savedUser) setUser(savedUser);
      setLoading(false);
    });
  }, []);

  function loginUser(username: string) {
    setUser(username);
  }

  async function logoutUser() {
    await apiLogout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook – use this in any screen ───────────────────────────────────────────
export function useAuth() {
  return useContext(AuthContext);
}
