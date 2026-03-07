import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { validateSession, logout as apiLogout } from '../api/auth';
import { setOnAuthFailure } from '../api/authEvents';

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

  // Register the global auth-failure handler so the 401 interceptor in client.ts
  // can clear user state and redirect the app back to the login screen.
  useEffect(() => {
    setOnAuthFailure(() => setUser(null));
  }, []);

  // On app start: validate existing tokens (silently refresh if access token gone)
  useEffect(() => {
    validateSession()
      .then(savedUser => { if (savedUser) setUser(savedUser); })
      .catch(() => {})
      .finally(() => setLoading(false));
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
