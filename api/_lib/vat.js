// VAT rules for invoices issued by a UK workspace.
// - Same country as the workspace: standard rate (20% in the UK).
// - EU business customer with a VAT number: reverse charge, 0%, with the legal note.
// - Anyone else abroad: outside the scope of UK VAT, 0%.
export const EU = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'];
const STANDARD = { GB: 0.2 };

export const REVERSE_CHARGE_NOTE = 'Reverse charge: the customer accounts for VAT (Article 196, Council Directive 2006/112/EC).';

export function normaliseVatNumber(vatNumber) {
  if (!vatNumber) return null; // UK sole traders and small clients often have no VAT number
  return vatNumber.replace(/\s+/g, '').toUpperCase();
}

export function vatRule(client, seller) {
  const vatNumber = normaliseVatNumber(client.vatNumber);
  if (client.country === seller.country) {
    const rate = STANDARD[seller.country] ?? 0;
    return { rate, label: `VAT ${Math.round(rate * 100)}%`, vatNumber, note: null };
  }
  if (EU.includes(client.country) && vatNumber) {
    return { rate: 0, label: 'Reverse charge', vatNumber, note: REVERSE_CHARGE_NOTE };
  }
  return { rate: 0, label: 'Outside the scope of UK VAT', vatNumber, note: null };
}

export function totals(lines, client, seller) {
  const subtotal = lines.reduce((s, l) => s + Math.round(l.qty * l.unit), 0);
  const rule = vatRule(client, seller);
  const vat = Math.round(subtotal * rule.rate);
  return { subtotal, vat, total: subtotal + vat, vatRate: rule.rate, vatLabel: rule.label, customerVatNumber: rule.vatNumber, note: rule.note };
}
