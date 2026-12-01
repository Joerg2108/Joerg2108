const UA = 'Mozilla/5.0 (compatible; MichaelFischerArt-Ausschreibungsagent/1.0; +kontakt per Website)';

export async function holeText(url, { timeoutMs = 20000, ...opts } = {}) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'user-agent': UA, accept: 'text/html,application/xml,application/json;q=0.9,*/*;q=0.8', ...(opts.headers || {}) },
    ...opts,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} bei ${url}`);
  return res.text();
}

export async function holeJson(url, opts = {}) {
  return JSON.parse(await holeText(url, { ...opts, headers: { 'content-type': 'application/json', ...(opts.headers || {}) } }));
}
