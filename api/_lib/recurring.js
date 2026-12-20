// Recurring invoices: the dates a schedule issues on, and the invoices it will create.
import { normaliseVatNumber, totals } from './vat.js';

export const FREQUENCIES = ['weekly', 'monthly', 'quarterly'];

const iso = (d) => d.toISOString().slice(0, 10);

function step(date, frequency) {
  const d = new Date(date);
  if (frequency === 'weekly') d.setUTCDate(d.getUTCDate() + 7);
  if (frequency === 'monthly') d.setUTCMonth(d.getUTCMonth() + 1);
  if (frequency === 'quarterly') d.setUTCMonth(d.getUTCMonth() + 3);
  return d;
}

// The next `count` issue dates of a schedule, starting on `start` (YYYY-MM-DD).
export function issueDates(start, frequency, count = 3) {
  const dates = [];
  let d = new Date(start + 'T00:00:00Z');
  for (let i = 0; i < count; i += 1) {
    dates.push(iso(d));
    d = step(d, frequency);
  }
  return dates;
}

// The first issue date on or after `from`.
export function nextIssueDate(start, frequency, from) {
  let d = new Date(start + 'T00:00:00Z');
  const limit = new Date(from + 'T00:00:00Z');
  while (d < limit) d = step(d, frequency);
  return iso(d);
}

// The customer's VAT id as printed on every invoice the schedule creates.
function customerVatId(client) {
  return normaliseVatNumber(client.vatNumber);
}

export function previewSchedule({ start, frequency }, lines, client, seller) {
  if (!FREQUENCIES.includes(frequency)) throw new RangeError(`frequency must be one of ${FREQUENCIES.join(', ')}`);
  const vatId = customerVatId(client);
  const t = totals(lines, client, seller);
  return issueDates(start, frequency).map((date) => ({ date, ...t, customerVatNumber: vatId }));
}
