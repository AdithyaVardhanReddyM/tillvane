// VAT rules for invoices issued by a UK workspace.
// For now every UK customer pays the standard rate and customers abroad pay none.
const STANDARD = { GB: 0.2 };

export function vatRule(client, seller) {
  if (client.country === seller.country) {
    const rate = STANDARD[seller.country] ?? 0;
    return { rate, label: `VAT ${Math.round(rate * 100)}%`, vatNumber: client.vatNumber || null, note: null };
  }
  return { rate: 0, label: 'No VAT', vatNumber: client.vatNumber || null, note: null };
}

export function totals(lines, client, seller) {
  const subtotal = lines.reduce((s, l) => s + Math.round(l.qty * l.unit), 0);
  const rule = vatRule(client, seller);
  const vat = Math.round(subtotal * rule.rate);
  return { subtotal, vat, total: subtotal + vat, vatRate: rule.rate, vatLabel: rule.label, customerVatNumber: rule.vatNumber, note: rule.note };
}
