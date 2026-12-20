const symbols = { GBP: '£', EUR: '€', USD: '$' };

export function money(minor, currency = 'GBP') {
  const n = (minor || 0) / 100;
  return (symbols[currency] || '') + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function date(iso) {
  if (!iso) return '—';
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function subtotal(lines) {
  return lines.reduce((s, l) => s + l.qty * l.unit, 0);
}

export const countryNames = { GB: 'United Kingdom', FR: 'France', ES: 'Spain', DE: 'Germany', IE: 'Ireland', NL: 'Netherlands', US: 'United States' };
