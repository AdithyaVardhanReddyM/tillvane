import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Logo from './Logo.jsx';
import { Chevron } from './Icons.jsx';
import { navItems } from './nav.js';
import { useAuth } from '../lib/auth.jsx';
import { loadWorkspace } from '../lib/store.js';

export default function Layout() {
  const { user, signOut, switchWorkspace } = useAuth();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const ws = loadWorkspace(user.workspace);
  return (
    <div className="shell">
      <aside className="side">
        <div className="side-top"><Logo /></div>
        <div className="ws">
          <button className="ws-btn" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}>
            <span className="ws-badge">{ws.name.slice(0, 1)}</span>
            <span className="ws-text"><span className="ws-name">{ws.name}</span><span className="ws-plan">{ws.plan} plan</span></span>
            <Chevron />
          </button>
          {open && (
            <ul className="ws-menu" role="listbox" aria-label="Workspaces">
              {user.workspaces.map((id) => {
                const w = loadWorkspace(id);
                return (
                  <li key={id}>
                    <button role="option" aria-selected={id === user.workspace} onClick={() => { switchWorkspace(id); setOpen(false); nav('/'); }}>
                      <span className="ws-badge sm">{w.name.slice(0, 1)}</span>{w.name}<span className="muted small">{w.plan}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <nav className="nav">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => 'nav-item' + (isActive ? ' on' : '')}>
              <Icon /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <span className="avatar">{user.firstName[0]}{user.lastName[0]}</span>
          <span className="who"><span>{user.firstName} {user.lastName}</span><button className="link small" onClick={signOut}>Sign out</button></span>
        </div>
      </aside>
      <main className="main"><Outlet key={user.workspace} /></main>
    </div>
  );
}
