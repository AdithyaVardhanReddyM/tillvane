import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../lib/auth.jsx';

export default function SignIn() {
  const { user, signIn } = useAuth();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const next = params.get('next') || '/';
  if (user) return <Navigate to={next} replace />;
  const submit = (e) => {
    e.preventDefault();
    const r = signIn(email, password);
    if (!r.ok) setError(r.error); else nav(next, { replace: true });
  };
  return (
    <div className="signin">
      <form className="signin-card" onSubmit={submit}>
        <Logo size={34} />
        <h1>Sign in to Tillvane</h1>
        <p className="muted">Invoices, clients and VAT for your agency.</p>
        <label>Work email<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary wide" type="submit">Sign in</button>
        <p className="muted small center">No account? Ask your workspace owner for an invite.</p>
      </form>
    </div>
  );
}
