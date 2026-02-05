import { createContext, useContext, useMemo, useState } from 'react';
import { api, setToken } from '../api/api';

type User = { id: string; email: string; role: 'ADMIN' | 'RECEPTIONIST' | 'CLINICIAN'; fullName: string };

type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });

  const value = useMemo(() => ({
    user,
    login: async (email: string, password: string) => {
      const res = await api.login(email, password);
      setToken(res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      setUser(res.user);
    },
    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken('');
      setUser(null);
    },
  }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used in AuthProvider');
  return ctx;
}
