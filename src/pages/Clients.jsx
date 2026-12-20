import { useState } from 'react';
import { useAuth } from '../lib/auth.jsx';
import { canAddClient, useWorkspace } from '../lib/store.js';
import { countryNames } from '../lib/format.js';

export default function Clients() {
  const { user } = useAuth();
  const [ws, update] = useWorkspace(user.workspace);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', country: 'GB', vatNumber: '' });
  const [q, setQ] = useState('');
  const allowed = canAddClient(ws);
  const rows = ws.clients.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  const save = (e) => {
    e.preventDefault();
    update((w) => { w.clients.push({ id: 'c-' + Date.now(), ...form, vatNumber: form.vatNumber || null }); return w; });
    setAdding(false); setForm({ name: '', email: '', country: 'GB', vatNumber: '' });
  };
  return (
    <div className="page">
      <header className="page-head">
        <div><h1>Clients</h1><p className="muted">{ws.clientLimit ? `${ws.clients.length} of ${ws.clientLimit} clients on the ${ws.plan} plan` : `${ws.clients.length} clients`}</p></div>
        <button className="btn primary" onClick={() => setAdding(true)} disabled={!allowed}>Add client</button>
      </header>
      {!allowed && <div className="banner">You’ve reached the {ws.plan} plan’s limit of {ws.clientLimit} clients. <a className="link" href="/settings">Upgrade to Studio</a> to add more.</div>}
      <input className="search" placeholder="Search clients" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search clients" />
      <section className="card flush">
        <table className="table">
          <thead><tr><th>Client</th><th>Billing email</th><th>Country</th><th>VAT number</th></tr></thead>
          <tbody>{rows.map((c) => <tr key={c.id}><td className="strong">{c.name}</td><td>{c.email}</td><td>{countryNames[c.country] || c.country}</td><td>{c.vatNumber || <span className="muted">—</span>}</td></tr>)}</tbody>
        </table>
      </section>
      {adding && (
        <div className="modal-back" onClick={() => setAdding(false)}>
          <form className="modal" role="dialog" aria-label="Add client" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h2>Add client</h2>
            <label>Company name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label>Billing email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label>Country<select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}>{Object.entries(countryNames).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label>VAT number (optional)<input value={form.vatNumber} onChange={(e) => setForm({ ...form, vatNumber: e.target.value })} /></label>
            <div className="actions end"><button type="button" className="btn" onClick={() => setAdding(false)}>Cancel</button><button className="btn primary" type="submit">Add client</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
