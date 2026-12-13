import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Restore the session if a token is already stored.
  useEffect(() => {
    if (!localStorage.getItem('pp_token')) return setReady(true);
    api('/auth/me').then(setUser).catch(() => localStorage.removeItem('pp_token')).finally(() => setReady(true));
  }, []);

  const enter = (d) => { localStorage.setItem('pp_token', d.token); setUser(d.user); return d.user; };
  const login = async (email, password, expectedRole) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    if (data.user.role !== expectedRole) {
      const roleName = { admin: 'HR Admin', recruiter: 'Recruiter', employee: 'Employee' }[data.user.role];
      throw new Error(`This account is registered as ${roleName}. Choose that role and try again.`);
    }
    return enter(data);
  };
  const signup = async (body) => enter(await api('/auth/signup', { method: 'POST', body }));
  const logout = () => { localStorage.removeItem('pp_token'); setUser(null); };

  return <Ctx.Provider value={{ user, ready, login, signup, logout }}>{children}</Ctx.Provider>;
}
