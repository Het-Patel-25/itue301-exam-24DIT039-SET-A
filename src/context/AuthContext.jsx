import { createContext, useContext, useState } from 'react';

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

/**
 * Local Task 1 authentication stub.
 * Task 2 can replace this helper with an API request without changing consumers.
 */
async function authenticateLocally({ email, password }) {
  await new Promise((resolve) => setTimeout(resolve, 450));

  const normalizedEmail = email.trim().toLowerCase();

  if (
    normalizedEmail === 'error@swiftparcel.com' ||
    password === 'wrongpassword'
  ) {
    throw new Error('Invalid email or password. Please check your credentials.');
  }

  const localName = normalizedEmail
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

  const role = normalizedEmail.startsWith('agent@') ? 'agent' : 'customer';

  return {
    customer: {
      id: 'CUST-1024',
      name: localName || 'SwiftParcel User',
      email: normalizedEmail,
    },
    token: `sp_demo_token_${Date.now()}`,
    role,
  };
}

export function AuthProvider({ children }) {
  const initialAuth = loadSavedAuth();

  const [customer, setCustomer] = useState(initialAuth.customer);
  const [token, setToken] = useState(initialAuth.token);
  const [role, setRole] = useState(initialAuth.role);

  const login = async ({ email, password, rememberMe = false }) => {
    const authPayload = await authenticateLocally({ email, password });

    setCustomer(authPayload.customer);
    setToken(authPayload.token);
    setRole(authPayload.role);

    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);

    const serialized = JSON.stringify(authPayload);
    if (rememberMe) {
      localStorage.setItem(STORAGE_KEY, serialized);
    } else {
      sessionStorage.setItem(STORAGE_KEY, serialized);
    }

    return authPayload;
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
  };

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
