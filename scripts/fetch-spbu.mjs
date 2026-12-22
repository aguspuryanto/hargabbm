// Unduh semua SPBU (amenity=fuel) di Indonesia dari OpenStreetMap lalu pecah per kotak 1°x1°
// ke public/spbu/<lat>_<lon>.json. Jalankan berkala: node scripts/fetch-spbu.mjs
// Format tiap file: [[lat, lon, nama, alamat, idOsm], ...]  (idOsm cth. "node/123")
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'spbu');
const MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];
const QUERY = '[out:json][timeout:600];area["ISO3166-1"="ID"][admin_level=2]->.id;nwr[amenity=fuel](area.id);out center tags;';

async function download() {
  for (const url of MIRRORS) {
    try {
      console.log('Mencoba', url);
      const res = await fetch(url, {
        method: 'POST', body: new URLSearchParams({ data: QUERY }), signal: AbortSignal.timeout(660_000),
        headers: { 'User-Agent': 'HargaBBM/1.0 (fetch-spbu script)', Accept: 'application/json' },
      });
      if (!res.ok) { console.log('  gagal: HTTP', res.status); continue; }
      const json = JSON.parse(await res.text());
      if (!Array.isArray(json.elements) || !json.elements.length) { console.log('  gagal: data kosong', json.remark ?? ''); continue; }
      return json.elements;
    } catch (e) { console.log('  gagal:', e.message.slice(0, 120)); }
  }
  throw new Error('Semua server Overpass gagal. Coba lagi nanti.');
}

const els = await download();
const tiles = new Map();
for (const e of els) {
  const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
  if (lat == null || lon == null) continue;
  const t = e.tags ?? {};
  const street = [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' ');
  const addr = [street, t['addr:city'] ?? t['addr:district']].filter(Boolean).join(', ');
  const name = String(t.name ?? t.brand ?? 'SPBU').slice(0, 80);
  const key = `${Math.floor(lat)}_${Math.floor(lon)}`;
  if (!tiles.has(key)) tiles.set(key, []);
  tiles.get(key).push([+lat.toFixed(6), +lon.toFixed(6), name, addr.slice(0, 120), `${e.type}/${e.id}`]);
}
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const [k, list] of tiles) writeFileSync(join(OUT, k + '.json'), JSON.stringify(list));
writeFileSync(join(OUT, 'meta.json'), JSON.stringify({ updated: new Date().toISOString().slice(0, 10), count: els.length, tiles: [...tiles.keys()] }));
console.log(`Selesai: ${els.length} SPBU di ${tiles.size} kotak -> public/spbu/`);
