import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useWorkspace } from '../lib/store.js';
import { date, money, subtotal } from '../lib/format.js';
import Status from '../components/Status.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [ws] = useWorkspace(user.workspace);
  const client = (id) => ws.clients.find((c) => c.id === id);
  const sum = (st) => ws.invoices.filter((i) => st.includes(i.status)).reduce((s, i) => s + subtotal(i.lines), 0);
  const overdue = ws.invoices.filter((i) => i.status === 'Overdue');
  return (
    <div className="page">
      <header className="page-head">
        <div><h1>Good morning, {user.firstName}</h1><p className="muted">{ws.name} · {ws.address}</p></div>
        <Link className="btn primary" to="/invoices/new">New invoice</Link>
      </header>
      <section className="stats">
        <div className="card stat"><span className="muted">Outstanding</span><strong>{money(sum(['Sent', 'Overdue']), ws.currency)}</strong><span className="small muted">{ws.invoices.filter((i) => ['Sent', 'Overdue'].includes(i.status)).length} invoices, before VAT</span></div>
        <div className="card stat"><span className="muted">Overdue</span><strong className={overdue.length ? 'warn' : ''}>{money(sum(['Overdue']), ws.currency)}</strong><span className="small muted">{overdue.length ? `${overdue.length} invoice past its due date` : 'Nothing overdue'}</span></div>
        <div className="card stat"><span className="muted">Paid in the last 60 days</span><strong>{money(sum(['Paid']), ws.currency)}</strong><span className="small muted">{ws.invoices.filter((i) => i.status === 'Paid').length} invoices</span></div>
      </section>
      <section className="card">
        <div className="card-head"><h2>Recent invoices</h2><Link to="/invoices" className="link">All invoices</Link></div>
        <table className="table">
          <thead><tr><th>Invoice</th><th>Client</th><th>Issued</th><th>Due</th><th className="num">Amount</th><th>Status</th></tr></thead>
          <tbody>
            {ws.invoices.slice(0, 5).map((i) => (
              <tr key={i.id}>
                <td><Link to={`/invoices/${i.id}`} className="link strong">{i.id}</Link></td>
                <td>{client(i.clientId)?.name}</td><td>{date(i.issued)}</td><td>{date(i.due)}</td>
                <td className="num">{money(subtotal(i.lines), ws.currency)}</td><td><Status value={i.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
