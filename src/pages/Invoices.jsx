import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useWorkspace } from '../lib/store.js';
import { date, money, subtotal } from '../lib/format.js';
import Status from '../components/Status.jsx';

const FILTERS = ['All', 'Draft', 'Sent', 'Overdue', 'Paid'];

export default function Invoices() {
  const { user } = useAuth();
  const [ws] = useWorkspace(user.workspace);
  const [f, setF] = useState('All');
  const client = (id) => ws.clients.find((c) => c.id === id);
  const rows = ws.invoices.filter((i) => f === 'All' || i.status === f);
  return (
    <div className="page">
      <header className="page-head">
        <div><h1>Invoices</h1><p className="muted">{ws.invoices.length} invoices in {ws.name}</p></div>
        <Link className="btn primary" to="/invoices/new">New invoice</Link>
      </header>
      <div className="tabs" role="tablist">
        {FILTERS.map((x) => <button key={x} role="tab" aria-selected={f === x} className={'tab' + (f === x ? ' on' : '')} onClick={() => setF(x)}>{x}</button>)}
      </div>
      <section className="card flush">
        <table className="table">
          <thead><tr><th>Invoice</th><th>Client</th><th>Issued</th><th>Due</th><th className="num">Amount</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id}>
                <td><Link to={`/invoices/${i.id}`} className="link strong">{i.id}</Link></td>
                <td>{client(i.clientId)?.name}</td><td>{date(i.issued)}</td><td>{date(i.due)}</td>
                <td className="num">{money(subtotal(i.lines), ws.currency)}</td><td><Status value={i.status} /></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="empty">No {f.toLowerCase()} invoices.</td></tr>}
          </tbody>
        </table>
      </section>
    </div>
  );
}
