export function buildUrl(base, path, query = {}) {
  const url = new URL(path, base.endsWith('/') ? base : base + '/');
  Object.entries(query).forEach(([k, v]) => { if (v != null) url.searchParams.set(k, v); });
  return url.toString();
}

/**
 * @param {string} url
 * @param {{ method?: string, headers?: Record<string,string>, body?: string }} opts
 * @returns {Promise<{ ok: boolean, status: number, data: unknown }>}
 */
export async function request(url, opts = {}) {
  const { method = 'GET', headers = {}, body } = opts;
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json', ...headers }, body });
  const text = await res.text();
  let data = text;
  try { data = JSON.parse(text); } catch (_) {}
  return { ok: res.ok, status: res.status, data };
}
