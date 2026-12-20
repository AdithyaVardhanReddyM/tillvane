import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useWorkspace } from '../lib/store.js';
import { date, money } from '../lib/format.js';
import Status from '../components/Status.jsx';

const LABEL = { weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Quarterly' };
const today = () => new Date().toISOString().slice(0, 10);

function nextFrom(start, frequency, from) {
  let d = new Date(start + 'T00:00:00Z');
  const limit = new Date(from + 'T00:00:00Z');
  while (d < limit) {
    if (frequency === 'weekly') d.setUTCDate(d.getUTCDate() + 7);
    else d.setUTCMonth(d.getUTCMonth() + (frequency === 'monthly' ? 1 : 3));
  }
  return d.toISOString().slice(0, 10);
}

export default function Recurring() {
  const { user } = useAuth();
  const [ws, update] = useWorkspace(user.workspace);
  const client = (id) => ws.clients.find((c) => c.id === id);
  const toggle = (id) => update((w) => {
    const r = w.recurring.find((x) => x.id === id);
    if (r.status === 'Active') { r.status = 'Paused'; r.next = null; } else { r.status = 'Active'; r.next = nextFrom(r.start, r.frequency, today()); }
    return w;
  });
  return (
    <div className="page">
      <header className="page-head">
        <div><h1>Recurring invoices</h1><p className="muted">Schedules that create and send invoices on their own.</p></div>
        <Link className="btn" to="/invoices">Make an invoice recurring</Link>
      </header>
      <section className="card flush">
        <table className="table">
          <thead><tr><th>Schedule</th><th>Client</th><th>Based on</th><th>Repeats</th><th>Next invoice</th><th className="num">Amount</th><th>Status</th><th /></tr></thead>
          <tbody>
            {ws.recurring.map((r) => (
              <tr key={r.id}>
                <td className="strong">{r.id}</td><td>{client(r.clientId)?.name}</td>
                <td><Link className="link" to={`/invoices/${r.invoiceId}`}>{r.invoiceId}</Link></td>
                <td>{LABEL[r.frequency]}</td><td>{r.next ? date(r.next) : <span className="muted">—</span>}</td>
                <td className="num">{money(r.total, ws.currency)}</td><td><Status value={r.status} /></td>
                <td className="num"><button className="btn small-btn" onClick={() => toggle(r.id)}>{r.status === 'Active' ? 'Pause' : 'Resume'}</button></td>
              </tr>
            ))}
            {!ws.recurring.length && <tr><td colSpan={8} className="empty">No recurring invoices yet. Open an invoice and choose Make recurring.</td></tr>}
          </tbody>
        </table>
      </section>
    </div>
  );
}
