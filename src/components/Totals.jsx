import { money } from '../lib/format.js';

export default function Totals({ state, currency }) {
  if (state.loading) return <div className="totals muted">Working out VAT…</div>;
  if (state.error) {
    return (
      <div className="alert" role="alert">
        <strong>We couldn’t work out the totals for this invoice.</strong>
        <span>{state.error}. Try again in a minute, or contact support if it keeps happening.</span>
      </div>
    );
  }
  const t = state.data;
  return (
    <dl className="totals">
      <div><dt>Subtotal</dt><dd>{money(t.subtotal, currency)}</dd></div>
      <div><dt>{t.vatLabel}</dt><dd>{money(t.vat, currency)}</dd></div>
      <div className="grand"><dt>Total due</dt><dd>{money(t.total, currency)}</dd></div>
      {t.note && <p className="note">{t.note}</p>}
    </dl>
  );
}
