import { createContext, useCallback, useContext, useState } from 'react';

const STORAGE_KEY = 'swiftparcel_auth';

export const AuthContext = createContext(null);

function loadSavedAuth() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { customer: null, token: null, role: null };
    }
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer ?? null,
      token: parsed.token ?? null,
      role: parsed.role ?? null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const initialAuth = loadSavedAuth();

  const [customer, setCustomer] = useState(initialAuth.customer);
  const [token, setToken] = useState(initialAuth.token);
  const [role, setRole] = useState(initialAuth.role);

  const login = useCallback((authPayload, rememberMe = false) => {
    const auth = {
      customer: authPayload.customer,
      token: authPayload.token,
      role: authPayload.customer.role,
    };

    setCustomer(auth.customer);
    setToken(auth.token);
    setRole(auth.role);

    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);

    const serialized = JSON.stringify(auth);
    if (rememberMe) {
      localStorage.setItem(STORAGE_KEY, serialized);
    } else {
      sessionStorage.setItem(STORAGE_KEY, serialized);
    }

    return auth;
  }, []);

  const logout = useCallback(() => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
