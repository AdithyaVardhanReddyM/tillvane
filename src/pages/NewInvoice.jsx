import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useWorkspace } from '../lib/store.js';
import { money } from '../lib/format.js';
import { useTotals } from '../lib/useTotals.js';
import Totals from '../components/Totals.jsx';

const today = () => new Date().toISOString().slice(0, 10);
const plus30 = () => new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);

export default function NewInvoice() {
  const { user } = useAuth();
  const [ws, update] = useWorkspace(user.workspace);
  const nav = useNavigate();
  const [clientId, setClientId] = useState(ws.clients[0]?.id);
  const [lines, setLines] = useState([{ text: '', qty: 1, unit: 0 }]);
  const client = ws.clients.find((c) => c.id === clientId);
  const totals = useTotals(ws, client, lines);
  const setLine = (n, k, v) => setLines((ls) => ls.map((l, i) => (i === n ? { ...l, [k]: v } : l)));
  const save = (status) => {
    const prefix = ws.id === 'harbor' ? 'HP-' : 'INV-';
    const nums = ws.invoices.map((i) => Number(i.id.replace(/\D/g, '')));
    const id = prefix + String(Math.max(0, ...nums) + 1).padStart(prefix === 'HP-' ? 4 : 4, '0');
    update((w) => { w.invoices.unshift({ id, clientId, issued: today(), due: plus30(), status, lines: lines.filter((l) => l.text) }); return w; });
    nav(`/invoices/${id}`);
  };
  return (
    <div className="page">
      <nav className="crumbs"><Link to="/invoices" className="link">Invoices</Link> / New</nav>
      <header className="page-head"><h1>New invoice</h1></header>
      <section className="card form">
        <label>Client
          <select value={clientId} onChange={(e) => setClientId(e.target.value)}>
            {ws.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <table className="table lines edit">
          <thead><tr><th>Description</th><th className="num">Qty</th><th className="num">Unit price (£)</th><th className="num">Amount</th></tr></thead>
          <tbody>
            {lines.map((l, n) => (
              <tr key={n}>
                <td><input aria-label="Description" value={l.text} onChange={(e) => setLine(n, 'text', e.target.value)} placeholder="What did you do?" /></td>
                <td className="num"><input aria-label="Quantity" type="number" min="1" value={l.qty} onChange={(e) => setLine(n, 'qty', Number(e.target.value))} /></td>
                <td className="num"><input aria-label="Unit price" type="number" min="0" step="0.01" value={l.unit / 100} onChange={(e) => setLine(n, 'unit', Math.round(Number(e.target.value) * 100))} /></td>
                <td className="num">{money(l.qty * l.unit, ws.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="link" onClick={() => setLines((ls) => [...ls, { text: '', qty: 1, unit: 0 }])}>+ Add a line</button>
        <Totals state={totals} currency={ws.currency} />
        <div className="actions end"><button className="btn" onClick={() => save('Draft')}>Save draft</button><button className="btn primary" onClick={() => save('Sent')}>Create and send</button></div>
      </section>
    </div>
  );
}
