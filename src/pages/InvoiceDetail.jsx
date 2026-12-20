import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useWorkspace } from '../lib/store.js';
import { countryNames, date, money } from '../lib/format.js';
import { useTotals } from '../lib/useTotals.js';
import Status from '../components/Status.jsx';
import Totals from '../components/Totals.jsx';
import { Download, Mail, Repeat } from '../components/Icons.jsx';

export default function InvoiceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ws, update] = useWorkspace(user.workspace);
  const inv = ws.invoices.find((i) => i.id === id);
  const client = inv && ws.clients.find((c) => c.id === inv.clientId);
  const totals = useTotals(ws, client, inv?.lines || []);
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState('');
  if (!inv) return <div className="page"><p>No invoice {id} in {ws.name}. <Link className="link" to="/invoices">Back to invoices</Link></p></div>;

  const flash = (t) => { setToast(t); setTimeout(() => setToast(''), 4000); };
  const markPaid = () => update((w) => { w.invoices.find((i) => i.id === id).status = 'Paid'; return w; });
  const send = () => {
    update((w) => { const i = w.invoices.find((x) => x.id === id); if (i.status === 'Draft') i.status = 'Sent'; return w; });
    setSending(false);
    flash(`Sent to ${client.email} with ${inv.id}.pdf attached`);
  };

  return (
    <div className="page">
      <nav className="crumbs"><Link to="/invoices" className="link">Invoices</Link> / {inv.id}</nav>
      <header className="page-head">
        <div><h1>{inv.id} <Status value={inv.status} /></h1><p className="muted">{client.name} · issued {date(inv.issued)} · due {date(inv.due)}</p></div>
        <div className="actions">
          <button className="btn" onClick={() => flash(`${inv.id}.pdf downloaded`)}><Download />PDF</button>
          <Link className="btn" to={`/invoices/${inv.id}/recurring`}><Repeat />Make recurring</Link>
          {inv.status !== 'Paid' && <button className="btn" onClick={markPaid}>Mark as paid</button>}
          <button className="btn primary" onClick={() => setSending(true)}><Mail />Send invoice</button>
        </div>
      </header>
      <div className="grid-2">
        <section className="card paper">
          <div className="paper-head">
            <div><strong>{ws.name}</strong><span className="muted small">{ws.address}</span>{ws.vatNumber && <span className="muted small">VAT {ws.vatNumber}</span>}</div>
            <div className="right"><span className="muted small">Bill to</span><strong>{client.name}</strong><span className="muted small">{countryNames[client.country]}</span>{client.vatNumber && <span className="muted small">VAT {client.vatNumber}</span>}</div>
          </div>
          <table className="table lines">
            <thead><tr><th>Description</th><th className="num">Qty</th><th className="num">Unit</th><th className="num">Amount</th></tr></thead>
            <tbody>{inv.lines.map((l, n) => <tr key={n}><td>{l.text}</td><td className="num">{l.qty}</td><td className="num">{money(l.unit, ws.currency)}</td><td className="num">{money(l.qty * l.unit, ws.currency)}</td></tr>)}</tbody>
          </table>
          <Totals state={totals} currency={ws.currency} />
        </section>
        <aside className="stack">
          <section className="card">
            <h2>Client</h2>
            <p className="strong">{client.name}</p>
            <p className="muted small">{client.email}</p>
            <p className="muted small">{countryNames[client.country]}{client.vatNumber ? ` · VAT ${client.vatNumber}` : ' · no VAT number'}</p>
          </section>
          <section className="card">
            <h2>Activity</h2>
            <ul className="timeline small">
              <li>Created by Morgan Ellis · {date(inv.issued)}</li>
              {inv.status !== 'Draft' && <li>Emailed to {client.email} · {date(inv.issued)}</li>}
              {inv.status === 'Paid' && <li>Payment received by bank transfer</li>}
            </ul>
          </section>
        </aside>
      </div>
      {sending && (
        <div className="modal-back" onClick={() => setSending(false)}>
          <div className="modal" role="dialog" aria-label="Send invoice" onClick={(e) => e.stopPropagation()}>
            <h2>Send {inv.id}</h2>
            <label>To<input defaultValue={client.email} /></label>
            <label>Message<textarea rows={4} defaultValue={`Hi ${client.name.split(' ')[0]} team,\n\nPlease find invoice ${inv.id} attached. Thank you!\n\nMorgan`} /></label>
            <p className="attach"><Download /> {inv.id}.pdf attached</p>
            <div className="actions end"><button className="btn" onClick={() => setSending(false)}>Cancel</button><button className="btn primary" onClick={send}>Send</button></div>
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
