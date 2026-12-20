import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, UNAUTH_EVENT } from "../services/api";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
const KEY = "admin_token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(KEY));
  const [user, setUser] = useState(null);
  // "ready" stays false until a stored token has been verified against /auth/me,
  // so protected pages never flash content or redirect while the session is being checked.
  const [ready, setReady] = useState(() => !localStorage.getItem(KEY));

  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    setToken(null);
    setUser(null);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!token) { setUser(null); setReady(true); return; }
    let on = true;
    api("/auth/me", { token })
      .then((u) => { if (on) setUser(u); })
      .catch((e) => { if (on && e.status === 401) logout(); else if (on) setUser(null); })
      .finally(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, [token, logout]);

  // Any authenticated API call that comes back 401 (expired / invalid token) ends the session.
  useEffect(() => {
    window.addEventListener(UNAUTH_EVENT, logout);
    return () => window.removeEventListener(UNAUTH_EVENT, logout);
  }, [logout]);

  const login = async (email, password) => {
    const r = await api("/auth/login", { method: "POST", body: { email, password } });
    // Verify the new token and load the profile BEFORE navigating to the dashboard.
    const me = await api("/auth/me", { token: r.access_token });
    localStorage.setItem(KEY, r.access_token);
    setUser(me);
    setToken(r.access_token);
    setReady(true);
    return me;
  };

  const can = (code) => !!user && (user.permissions.includes("*") || user.permissions.includes(code));
  return <Ctx.Provider value={{ token, user, ready, login, logout, can }}>{children}</Ctx.Provider>;
}
