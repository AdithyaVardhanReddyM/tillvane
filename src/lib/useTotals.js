import { useEffect, useState } from 'react';
import { previewInvoice } from './api.js';

export function useTotals(ws, client, lines, extra) {
  const [state, setState] = useState({ loading: true });
  const k = JSON.stringify([client, lines, extra]);
  useEffect(() => {
    if (!client) return;
    let live = true;
    setState({ loading: true });
    previewInvoice(ws, client, lines, extra)
      .then((data) => live && setState({ data }))
      .catch((e) => live && setState({ error: e.message }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  return state;
}
