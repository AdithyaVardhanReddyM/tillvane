import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { accounts } from '../data/accounts.js';

const KEY = 'tillvane.session';
const Ctx = createContext(null);

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(read);
  const signIn = useCallback((email, password) => {
    const a = accounts.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!a || a.password !== password) return { ok: false, error: 'That email and password don’t match a Tillvane account.' };
    const s = { email: a.email, firstName: a.firstName, lastName: a.lastName, workspaces: a.workspaces, workspace: a.workspaces[0] };
    localStorage.setItem(KEY, JSON.stringify(s));
    setUser(s);
    return { ok: true };
  }, []);
  const signOut = useCallback(() => { localStorage.removeItem(KEY); setUser(null); }, []);
  const switchWorkspace = useCallback((id) => {
    setUser((u) => { const s = { ...u, workspace: id }; localStorage.setItem(KEY, JSON.stringify(s)); return s; });
  }, []);
  const value = useMemo(() => ({ user, signIn, signOut, switchWorkspace }), [user, signIn, signOut, switchWorkspace]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
