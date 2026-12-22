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

/** Kirim antrean (key IndexedDB = nama tabel Supabase); yang gagal disimpan untuk dicoba lagi. */
async function flush<T>(table: string) {
  const queue = (await get<T[]>(table)) ?? [];
  if (!URL_ || !navigator.onLine) return queue.length;
  const left: T[] = [];
  for (const r of queue) {
    try {
      const res = await fetch(`${URL_}/rest/v1/${table}`, { method: 'POST', headers, body: JSON.stringify(r) });
      if (!res.ok && res.status !== 409) left.push(r);
    } catch { left.push(r); }
  }
  await set(table, left);
  return left.length;
}
async function enqueue<T>(table: string, r: T) {
  await set(table, [...((await get<T[]>(table)) ?? []), r]);
  return flush<T>(table);
}

export const flushReports = async () => (await flush<Report>('reports')) + (await flush<SpbuReport>('spbu_reports'));
export const addReport = (r: Report) => enqueue('reports', r);

// ---------- SPBU tutup ----------
export type SpbuReason = 'tutup_permanen' | 'tutup_sementara' | 'data_salah';
export type SpbuReport = { id: string; spbu_id: string; name: string; lat: number; lon: number; reason: SpbuReason; note: string };
export type SpbuClosed = { spbu_id: string; reason: SpbuReason; until: string | null };

/** Simpan laporan (antrean offline) dan ingat bahwa perangkat ini sudah melaporkan SPBU tsb. */
export async function addSpbuReport(r: SpbuReport) {
  const mine = (await get<Record<string, SpbuReason>>('my_spbu_reports')) ?? {};
  await set('my_spbu_reports', { ...mine, [r.spbu_id]: r.reason });
  return enqueue('spbu_reports', r);
}
export const mySpbuReports = async () => (await get<Record<string, SpbuReason>>('my_spbu_reports')) ?? {};

/** Daftar SPBU tutup yang sudah dikonfirmasi admin; offline = salinan terakhir. */
export async function closedSpbu(): Promise<SpbuClosed[]> {
  const cached = (await get<SpbuClosed[]>('spbu_closed')) ?? [];
  if (!URL_ || !navigator.onLine) return cached;
  try {
    const res = await fetch(`${URL_}/rest/v1/spbu_closed?select=spbu_id,reason,until`, { headers });
    if (!res.ok) return cached;
    const list: SpbuClosed[] = await res.json();
    await set('spbu_closed', list);
    return list;
  } catch { return cached; }
}
