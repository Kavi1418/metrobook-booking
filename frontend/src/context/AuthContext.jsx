import { createContext, useContext, useEffect, useState } from "react";
import { api, clearStoredTokens, getStoredTokens, setStoredTokens } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("reservehub_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { access } = getStoredTokens();
    if (!access) {
      setLoading(false);
      return;
    }

    api
      .me()
      .then((profile) => {
        setUser(profile);
        localStorage.setItem("reservehub_user", JSON.stringify(profile));
      })
      .catch(() => {
        clearStoredTokens();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = (payload) => {
    setStoredTokens(payload.access, payload.refresh);
    localStorage.setItem("reservehub_user", JSON.stringify(payload.user));
    setUser(payload.user);
    return payload.user;
  };

  const login = async (credentials) => {
    const data = await api.login(credentials);
    return persistSession(data);
  };

  const register = async (formData) => {
    const data = await api.register(formData);
    return persistSession(data);
  };

  const logout = () => {
    clearStoredTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
