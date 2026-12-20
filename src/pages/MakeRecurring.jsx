import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useWorkspace } from '../lib/store.js';
import { date, money } from '../lib/format.js';
import { useTotals } from '../lib/useTotals.js';

const firstOfNextMonth = () => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth() + 1, 1)).toISOString().slice(0, 10); };

export default function MakeRecurring() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ws, update] = useWorkspace(user.workspace);
  const nav = useNavigate();
  const inv = ws.invoices.find((i) => i.id === id);
  const client = inv && ws.clients.find((c) => c.id === inv.clientId);
  const [frequency, setFrequency] = useState('monthly');
  const [start, setStart] = useState(firstOfNextMonth());
  const recurring = useMemo(() => ({ recurring: { frequency, start } }), [frequency, start]);
  const preview = useTotals(ws, client, inv?.lines || [], recurring);
  if (!inv) return <div className="page"><p>No invoice {id}.</p></div>;
  const schedule = preview.data?.schedule || [];
  const save = () => {
    update((w) => {
      const n = w.recurring.length + 1;
      w.recurring.unshift({ id: `R-${String(n).padStart(3, '0')}`, invoiceId: inv.id, clientId: client.id, frequency, start, next: schedule[0]?.date, total: schedule[0]?.total, status: 'Active' });
      return w;
    });
    nav('/recurring');
  };
  return (
    <div className="page">
      <nav className="crumbs"><Link to="/invoices" className="link">Invoices</Link> / <Link to={`/invoices/${inv.id}`} className="link">{inv.id}</Link> / Make recurring</nav>
      <header className="page-head"><div><h1>Make {inv.id} recurring</h1><p className="muted">{client.name} · {inv.lines.map((l) => l.text).join(', ')}</p></div></header>
      <div className="grid-2">
        <section className="card form">
          <div className="field-row">
            <label>Repeat
              <select value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                <option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option>
              </select>
            </label>
            <label>First invoice on<input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></label>
          </div>
          <h2>Next 3 invoices</h2>
          {preview.loading && <p className="muted">Working out dates and VAT…</p>}
          {preview.error && (
            <div className="alert" role="alert"><strong>We couldn’t preview this schedule.</strong><span>{preview.error}. Try again in a minute.</span></div>
          )}
          {!!schedule.length && (
            <ul className="schedule">
              {schedule.map((s) => <li key={s.date}><span>{date(s.date)}</span><span className="muted">{s.vatLabel}</span><strong>{money(s.total, ws.currency)}</strong></li>)}
            </ul>
          )}
          <div className="actions end"><Link className="btn" to={`/invoices/${inv.id}`}>Cancel</Link><button className="btn primary" disabled={!schedule.length} onClick={save}>Save schedule</button></div>
        </section>
        <aside className="card">
          <h2>How it works</h2>
          <p className="small muted">On each date Tillvane creates a copy of {inv.id} with that date, applies the client’s VAT rule, and emails it to {client.email} with the PDF attached.</p>
          <p className="small muted">Pause a schedule at any time from the Recurring page.</p>
        </aside>
      </div>
    </div>
  );
}
