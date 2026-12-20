import { Cog, Doc, Home, Users } from './Icons.jsx';

export const navItems = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/invoices', label: 'Invoices', icon: Doc },
  { to: '/clients', label: 'Clients', icon: Users },
  { to: '/settings', label: 'Settings', icon: Cog },
];
