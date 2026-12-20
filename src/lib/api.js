export async function previewInvoice(ws, client, lines, extra = {}) {
  const res = await fetch('/api/invoices/preview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seller: { country: ws.country, currency: ws.currency }, client, lines, ...extra }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body.error || `The totals service answered ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}
