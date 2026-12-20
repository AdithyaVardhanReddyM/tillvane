// POST /api/invoices/preview
// Body: { seller: { country, currency }, client: { country, vatNumber }, lines: [{ text, qty, unit }] }
// Optional: recurring: { frequency: 'weekly' | 'monthly' | 'quarterly', start: 'YYYY-MM-DD' } adds the
// schedule's next three invoices. Returns the totals with the VAT rule applied, in minor units.
import { totals } from '../_lib/vat.js';
import { previewSchedule } from '../_lib/recurring.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { seller, client, lines, recurring } = req.body || {};
  if (!seller || !client || !Array.isArray(lines)) {
    return res.status(400).json({ error: 'seller, client and lines are required' });
  }
  try {
    const result = totals(lines, client, seller);
    const schedule = recurring ? previewSchedule(recurring, lines, client, seller) : undefined;
    return res.status(200).json({ currency: seller.currency, ...result, schedule });
  } catch (err) {
    console.error('invoice preview failed', err);
    return res.status(500).json({ error: 'Could not calculate the invoice totals', detail: `${err.name}: ${err.message}` });
  }
}
