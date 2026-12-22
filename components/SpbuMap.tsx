'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import type { LayerGroup, Map as LMap, Marker } from 'leaflet';
import { Icon } from './Icon';

type Spbu = { id: string; name: string; addr: string; lat: number; lon: number; km: number };
type Leaflet = typeof import('leaflet');

const PIN = (sel: boolean) =>
  `<svg class="spbu-pin${sel ? ' sel' : ''}" width="34" height="34" viewBox="0 0 24 24"><path fill="currentColor" d="M12 22s-7.5-6.6-7.5-12.5a7.5 7.5 0 0 1 15 0C19.5 15.4 12 22 12 22z"/><path fill="#fff" d="M9 6.5h4.5v7H9zM13.5 9h1.2v3.2a.6.6 0 0 0 1.2 0V8l-1-1"/></svg>`;

function distKm(a: [number, number], b: [number, number]) {
  const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
type Row = [number, number, string, string]; // [lat, lon, nama, alamat]
const tileCache = new Map<string, Promise<Row[]>>();
/** Data SPBU statis per kotak 1x1 derajat (dibuat oleh scripts/fetch-spbu.mjs). Kotak kosong = 404. */
function tile(lat: number, lon: number) {
  const key = `${lat}_${lon}`;
  if (!tileCache.has(key)) tileCache.set(key, fetch(`/spbu/${key}.json`).then(r => (r.ok ? r.json() : []), () => []));
  return tileCache.get(key)!;
}
const RADIUS = 5;
/** SPBU dalam radius 5 km; jika tidak ada, 10 SPBU terdekat di sekitarnya. */
async function nearby(me: [number, number]) {
  const [la, lo] = [Math.floor(me[0]), Math.floor(me[1])];
  const rows = (await Promise.all([-1, 0, 1].flatMap(dy => [-1, 0, 1].map(dx => tile(la + dy, lo + dx))))).flat();
  const all: Spbu[] = rows.map(([lat, lon, name, addr]) => ({ id: `${lat},${lon}`, lat, lon, name, addr, km: distKm(me, [lat, lon]) }))
    .sort((a, b) => a.km - b.km);
  const near = all.filter(s => s.km <= RADIUS);
  return { list: near.length ? near : all.slice(0, 10), inRadius: near.length > 0 };
}

const fmtKm = (k: number) => (k < 1 ? `${Math.round(k * 1000)} m` : `${k.toLocaleString('id-ID', { maximumFractionDigits: 1 })} km`);

export default function SpbuMap() {
  const box = useRef<HTMLDivElement>(null);
  const lf = useRef<{ L: Leaflet; map: LMap; layer: LayerGroup; markers: Map<string, Marker> } | null>(null);
  const [msg, setMsg] = useState('Memuat peta…');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<Spbu[]>([]);
  const [sel, setSel] = useState<string | null>(null);

  const locate = useCallback(() => {
    const m = lf.current;
    if (!m) return;
    if (!navigator.geolocation) { setMsg('Browser ini tidak mendukung lokasi. Geser peta secara manual.'); return; }
    setBusy(true);
    setMsg('Meminta izin lokasi…');
    navigator.geolocation.getCurrentPosition(async ({ coords: c }) => {
      const me: [number, number] = [c.latitude, c.longitude];
      const { L, map, layer, markers } = m;
      layer.clearLayers(); markers.clear();
      map.setView(me, 14);
      L.marker(me, { icon: L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [18, 18] }), keyboard: false })
        .addTo(layer);
      setMsg('Mencari SPBU terdekat…');
      try {
        const { list: found, inRadius } = await nearby(me);
        for (const s of found) {
          // Ikon tetap (tanpa teks OSM) agar data luar tidak masuk ke HTML.
          const mk = L.marker([s.lat, s.lon], { icon: L.divIcon({ className: '', html: PIN(false), iconSize: [34, 34], iconAnchor: [17, 32] }), title: s.name })
            .on('click', () => setSel(s.id)).addTo(layer);
          markers.set(s.id, mk);
        }
        if (!inRadius && found.length) map.fitBounds(L.latLngBounds([me, ...found.slice(0, 3).map(s => [s.lat, s.lon] as [number, number])]), { padding: [30, 30] });
        setList(found);
        setSel(found[0]?.id ?? null);
        setMsg(!found.length ? 'Belum ada SPBU tercatat di sekitar lokasi Anda.'
          : inRadius ? `${found.length} SPBU dalam radius ${RADIUS} km (semua merek, data OpenStreetMap).`
          : `Tidak ada SPBU dalam ${RADIUS} km. SPBU terdekat berjarak ${fmtKm(found[0].km)}.`);
      } catch {
        setMsg('Gagal memuat daftar SPBU. Periksa koneksi lalu coba lagi.');
      } finally { setBusy(false); }
    }, () => { setBusy(false); setMsg('Izin lokasi ditolak. Aktifkan lokasi di browser, atau geser peta secara manual.'); },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }, []);

  useEffect(() => {
    let dead = false;
    (async () => {
      const L = (await import('leaflet')).default;
      if (dead || !box.current) return;
      const map = L.map(box.current, { zoomControl: false }).setView([-2.5, 118], 5);
      L.control.zoom({ position: 'bottomright' }).addTo(map);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 19 }).addTo(map);
      lf.current = { L, map, layer: L.layerGroup().addTo(map), markers: new Map() };
      locate();
    })();
    return () => { dead = true; lf.current?.map.remove(); lf.current = null; };
  }, [locate]);

  // Sorot penanda terpilih
  useEffect(() => {
    const m = lf.current;
    if (!m) return;
    m.markers.forEach((mk, id) => mk.setIcon(m.L.divIcon({ className: '', html: PIN(id === sel), iconSize: [34, 34], iconAnchor: [17, 32] })));
    const s = list.find(x => x.id === sel);
    if (s) m.map.panTo([s.lat, s.lon]);
  }, [sel, list]);

  const s = list.find(x => x.id === sel);
  return (
    <>
      <div ref={box} className="map" role="application" aria-label="Peta SPBU terdekat" />
      <p className="muted" role="status">{msg}</p>

      {s && (
        <>
          <div className="card spbu-card">
            <Icon name="pump" size={28} className="select-lead" />
            <div>
              <b>{s.name}</b>
              {s.addr && <span>{s.addr}</span>}
              <span>± {fmtKm(s.km)} (garis lurus)</span>
            </div>
          </div>
          <a className="btn" target="_blank" rel="noopener"
            href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}`}>
            <Icon name="route" size={20} /> Lihat Rute di Google Maps
          </a>
        </>
      )}

      <button className="btn btn-ghost" onClick={locate} disabled={busy}>
        <Icon name="locate" size={20} className={busy ? 'spin' : undefined} /> {busy ? 'Mencari…' : 'Cari dari lokasi saya'}
      </button>

      {list.length > 1 && (
        <section className="card">
          <h3 className="card-title">SPBU terdekat</h3>
          <ul className="spbu-list">
            {list.slice(0, 15).map(x => (
              <li key={x.id}>
                <button aria-pressed={x.id === sel} onClick={() => { setSel(x.id); box.current?.scrollIntoView({ behavior: 'smooth' }); }}>
                  <Icon name="pin" size={18} />
                  <span>{x.name}{x.addr ? ` · ${x.addr}` : ''}</span>
                  <small>{fmtKm(x.km)}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
