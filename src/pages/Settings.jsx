import { useState } from 'react';
import { useAuth } from '../lib/auth.jsx';
import { saveWorkspace, useWorkspace } from '../lib/store.js';

export default function Settings() {
  const { user } = useAuth();
  const [ws] = useWorkspace(user.workspace);
  const [confirm, setConfirm] = useState(false);
  const [typed, setTyped] = useState('');
  const del = () => {
    saveWorkspace({ ...ws, clients: [], invoices: [], recurring: [], deleted: true });
    setConfirm(false);
  };
  return (
    <div className="page">
      <header className="page-head"><h1>Settings</h1></header>
      <section className="card">
        <h2>Workspace</h2>
        <dl className="kv">
          <div><dt>Name</dt><dd>{ws.name}</dd></div>
          <div><dt>Address</dt><dd>{ws.address}</dd></div>
          <div><dt>Country</dt><dd>United Kingdom · invoices in GBP</dd></div>
          <div><dt>VAT number</dt><dd>{ws.vatNumber || 'Not VAT registered'}</dd></div>
        </dl>
      </section>
      <section className="card">
        <h2>Plan</h2>
        <div className="plans">
          <div className={'plan' + (ws.plan === 'Free' ? ' on' : '')}><strong>Free</strong><span>Up to 3 clients</span><span className="muted small">£0</span></div>
          <div className={'plan' + (ws.plan === 'Studio' ? ' on' : '')}><strong>Studio</strong><span>Unlimited clients, VAT returns</span><span className="muted small">£18 / month</span></div>
          <div className="plan"><strong>Agency</strong><span>Teams, approvals, API</span><span className="muted small">£49 / month</span></div>
        </div>
      </section>
      <section className="card danger">
        <h2>Danger zone</h2>
        <p className="muted">Deleting the workspace removes every client, invoice and recurring schedule. It can’t be undone.</p>
        <button className="btn danger" onClick={() => setConfirm(true)}>Delete workspace</button>
      </section>
      {confirm && (
        <div className="modal-back" onClick={() => setConfirm(false)}>
          <div className="modal" role="dialog" aria-label="Delete workspace" onClick={(e) => e.stopPropagation()}>
            <h2>Delete {ws.name}?</h2>
            <p>Type the workspace name to confirm.</p>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} />
            <div className="actions end"><button className="btn" onClick={() => setConfirm(false)}>Cancel</button><button className="btn danger" disabled={typed !== ws.name} onClick={del}>Delete forever</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
