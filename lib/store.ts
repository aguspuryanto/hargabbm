import { SEED, Price } from './data';

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
const headers = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };
export type Report = { id: string; region: string; fuel: string; price: number; spbu: string; note: string };

// IndexedDB: key-value sederhana
function kv<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return new Promise((ok, fail) => {
    const open = indexedDB.open('bbm', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => fail(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('kv', mode);
      const req = run(tx.objectStore('kv'));
      tx.oncomplete = () => { open.result.close(); ok(req.result as T); };
      tx.onerror = () => fail(tx.error);
    };
  });
}
const get = <T,>(k: string) => kv<T | undefined>('readonly', s => s.get(k));
const set = (k: string, v: unknown) => kv('readwrite', s => s.put(v, k));

const id = (p: Price) => `${p.region}|${p.fuel}|${p.effective_date}`;
const merge = (...lists: Price[][]) => [...new Map(lists.flat().map(p => [id(p), p])).values()];

export async function loadLocal() { return merge(SEED, (await get<Price[]>('prices')) ?? []); }

/** Ambil data Supabase. Jika gagal atau kosong, data lokal tetap dipakai. */
export async function sync() {
  const local = await loadLocal();
  if (!URL_ || !navigator.onLine) return { prices: local, changed: [] as Price[], online: false };
  try {
    const remote: Price[] = [];
    for (let from = 0; ; ) {
      const res = await fetch(`${URL_}/rest/v1/prices?select=region,fuel,price,effective_date&order=effective_date,region,fuel&limit=1000&offset=${from}`, { headers });
      if (!res.ok) throw new Error(String(res.status));
      const page: Price[] = await res.json();
      if (!page.length) break;
      remote.push(...page); from += page.length;
    }
    const old = new Map(local.map(p => [id(p), p.price]));
    const changed = remote.filter(p => old.get(id(p)) !== p.price);
    const prices = merge(local, remote);
    await set('prices', prices);
    return { prices, changed, online: true };
  } catch { return { prices: local, changed: [] as Price[], online: false }; }
}

/** Kirim antrean laporan; yang gagal disimpan untuk dicoba lagi. */
export async function flushReports() {
  const queue = (await get<Report[]>('reports')) ?? [];
  if (!URL_ || !navigator.onLine) return queue.length;
  const left: Report[] = [];
  for (const r of queue) {
    try {
      const res = await fetch(`${URL_}/rest/v1/reports`, { method: 'POST', headers, body: JSON.stringify(r) });
      if (!res.ok && res.status !== 409) left.push(r);
    } catch { left.push(r); }
  }
  await set('reports', left);
  return left.length;
}
export async function addReport(r: Report) {
  await set('reports', [...((await get<Report[]>('reports')) ?? []), r]);
  return flushReports();
}
