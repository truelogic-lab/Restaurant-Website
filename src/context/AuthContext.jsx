import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { setApiToken } from '../lib/api';

const AuthContext = createContext(null);
const TOKEN_KEY = 'botanico_auth_token';

async function readApiResponse(res, fallbackMessage) {
  const contentType = res.headers.get('content-type') || '';
  const raw = await res.text();

  let data = {};

  if (raw) {
    if (contentType.includes('application/json')) {
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(`Server returned an invalid response (HTTP ${res.status}).`);
      }
    } else {
      const message = raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

      if (!res.ok) {
        throw new Error(
          message
            ? `Request failed (HTTP ${res.status}): ${message.slice(0, 180)}`
            : `Request failed (HTTP ${res.status}). Check the API deployment.`
        );
      }

      throw new Error('The server returned a non-JSON response. Check the API deployment.');
    }
  }

  if (!res.ok) {
    throw new Error(data.error || data.message || `${fallbackMessage} (HTTP ${res.status})`);
  }

  return data;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    setApiToken(token);
  }, [token]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => readApiResponse(res, 'Could not verify session'))
      .then((data) => {
        if (!cancelled) setUser(data.user || null);
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY);
          setToken('');
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const persist = (nextToken, nextUser) => {
    if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken);
    else localStorage.removeItem(TOKEN_KEY);

    setToken(nextToken || '');
    setUser(nextUser || null);
  };

  const login = async (email, password) => {
    let res;

    try {
      res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          email: String(email || '').trim(),
          password
        })
      });
    } catch {
      throw new Error('Cannot reach the login service. Check the website deployment and connection.');
    }

    const data = await readApiResponse(res, 'Login failed');

    if (!data.token || !data.user) {
      throw new Error('Login service returned an incomplete session. Please try again.');
    }

    persist(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await readApiResponse(res, 'Registration failed');

    if (!data.token || !data.user) {
      throw new Error('Registration service returned an incomplete session. Please try again.');
    }

    persist(data.token, data.user);
    return data.user;
  };

  const logout = () => persist('', null);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin' || user?.role === 'manager',
      isStaff: user?.role === 'staff' || user?.role === 'admin' || user?.role === 'manager',
      login,
      register,
      logout
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return ctx;
}
