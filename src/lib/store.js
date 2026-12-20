// Workspace data, kept in localStorage so changes survive a reload. Seeded from src/data/seed.js.
import { useCallback, useEffect, useState } from 'react';
import { workspaces as seed } from '../data/seed.js';

const key = (id) => `tillvane.ws.${id}.v2`;

export function loadWorkspace(id) {
  try {
    const raw = localStorage.getItem(key(id));
    if (raw) return JSON.parse(raw);
  } catch { /* fall through */ }
  return structuredClone(seed[id]);
}

export function saveWorkspace(ws) {
  localStorage.setItem(key(ws.id), JSON.stringify(ws));
  window.dispatchEvent(new CustomEvent('tillvane:ws', { detail: ws.id }));
}

export function useWorkspace(id) {
  const [ws, setWs] = useState(() => loadWorkspace(id));
  useEffect(() => {
    setWs(loadWorkspace(id));
    const on = (e) => { if (e.detail === id) setWs(loadWorkspace(id)); };
    window.addEventListener('tillvane:ws', on);
    return () => window.removeEventListener('tillvane:ws', on);
  }, [id]);
  const update = useCallback((fn) => {
    const next = fn(structuredClone(loadWorkspace(id)));
    saveWorkspace(next);
  }, [id]);
  return [ws, update];
}

export function canAddClient(ws) {
  if (!ws.clientLimit) return true;
  return ws.clients.length <= ws.clientLimit;
}
