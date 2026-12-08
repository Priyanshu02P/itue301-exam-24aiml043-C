import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const KEY = 'swiftparcel.auth';
const EMPTY = { customer: null, token: null, role: null };

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || EMPTY;
  } catch {
    return EMPTY;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(load);

  const login = (customer, token) => {
    const next = { customer, token, role: customer.role };
    setAuth(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  const logout = () => {
    setAuth(EMPTY);
    try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  };

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
