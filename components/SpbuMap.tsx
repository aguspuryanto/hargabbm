'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import type { LayerGroup, Map as LMap, Marker } from 'leaflet';
import { Icon } from './Icon';
import { addSpbuReport, closedSpbu, mySpbuReports, SpbuReason } from '@/lib/store';

/** flag: 'sementara' = tutup sementara (dikonfirmasi admin), 'dilaporkan' = dilaporkan tutup dari perangkat ini */
type Spbu = { id: string; name: string; addr: string; lat: number; lon: number; km: number; flag?: 'sementara' | 'dilaporkan' };
type Leaflet = typeof import('leaflet');

const PIN = (sel: boolean, dim = false) =>
  `<svg class="spbu-pin${sel ? ' sel' : ''}${dim ? ' dim' : ''}" width="34" height="34" viewBox="0 0 24 24"><path fill="currentColor" d="M12 22s-7.5-6.6-7.5-12.5a7.5 7.5 0 0 1 15 0C19.5 15.4 12 22 12 22z"/><path fill="#fff" d="M9 6.5h4.5v7H9zM13.5 9h1.2v3.2a.6.6 0 0 0 1.2 0V8l-1-1"/></svg>`;

function distKm(a: [number, number], b: [number, number]) {
  const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
type Row = [number, number, string, string, string?]; // [lat, lon, nama, alamat, idOsm]
const tileCache = new Map<string, Promise<Row[]>>();
/** Data SPBU statis per kotak 1x1 derajat (dibuat oleh scripts/fetch-spbu.mjs). Kotak kosong = 404. */
function tile(lat: number, lon: number) {
  const key = `${lat}_${lon}`;
  if (!tileCache.has(key)) tileCache.set(key, fetch(`/spbu/${key}.json`).then(r => (r.ok ? r.json() : []), () => []));
  return tileCache.get(key)!;
}
const RADIUS = 5;
/** SPBU dalam radius 5 km; jika tidak ada, 10 SPBU terdekat di sekitarnya. SPBU tutup permanen disaring. */
async function nearby(me: [number, number]) {
  const [la, lo] = [Math.floor(me[0]), Math.floor(me[1])];
  const [rows, closed, mine] = await Promise.all([
    Promise.all([-1, 0, 1].flatMap(dy => [-1, 0, 1].map(dx => tile(la + dy, lo + dx)))).then(t => t.flat()),
    closedSpbu(), mySpbuReports(),
  ]);
  const today = new Date().toLocaleDateString('en-CA');
  const conf = new Map(closed.map(c => [c.spbu_id, c]));
  const all: Spbu[] = rows.flatMap(([lat, lon, name, addr, osm]) => {
    const id = osm ?? `${lat},${lon}`, c = conf.get(id);
    if (c && c.reason !== 'tutup_sementara') return []; // dikonfirmasi tutup permanen / data salah
    const flag = c && (!c.until || c.until >= today) ? 'sementara' as const : mine[id] ? 'dilaporkan' as const : undefined;
    return [{ id, lat, lon, name, addr, flag, km: distKm(me, [lat, lon]) }];
  }).sort((a, b) => a.km - b.km);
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
  const [reporting, setReporting] = useState(false);
  const [done, setDone] = useState('');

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
          const mk = L.marker([s.lat, s.lon], { icon: L.divIcon({ className: '', html: PIN(false, !!s.flag), iconSize: [34, 34], iconAnchor: [17, 32] }), title: s.name })
            .on('click', () => setSel(s.id)).addTo(layer);
          markers.set(s.id, mk);
        }
        if (!inRadius && found.length) map.fitBounds(L.latLngBounds([me, ...found.slice(0, 3).map(s => [s.lat, s.lon] as [number, number])]), { padding: [30, 30] });
        setList(found);
        setSel((found.find(x => !x.flag) ?? found[0])?.id ?? null);
        setReporting(false);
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
    const flags = new Map(list.map(x => [x.id, !!x.flag]));
    m.markers.forEach((mk, id) => mk.setIcon(m.L.divIcon({ className: '', html: PIN(id === sel, flags.get(id)), iconSize: [34, 34], iconAnchor: [17, 32] })));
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
              {s.flag && <span className={`spbu-flag flag-${s.flag}`}>{FLAG_TEXT[s.flag]}</span>}
            </div>
          </div>
          <a className="btn" target="_blank" rel="noopener"
            href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}`}>
            <Icon name="route" size={20} /> Lihat Rute di Google Maps
          </a>
          {done && <p className="status" role="status">{done}</p>}
          {s.flag !== 'dilaporkan' && !reporting && (
            <button className="linkbtn report-link" onClick={() => { setReporting(true); setDone(''); }}>
              <Icon name="flag" size={18} /> SPBU ini tutup atau datanya salah? Laporkan
            </button>
          )}
          {reporting && (
            <ReportForm spbu={s} onCancel={() => setReporting(false)} onSent={(_reason, left) => {
              setList(l => l.map(x => (x.id === s.id ? { ...x, flag: x.flag ?? 'dilaporkan' } : x)));
              setReporting(false);
              setDone(left ? 'Laporan disimpan di perangkat dan akan dikirim saat online. Terima kasih!'
                : 'Terima kasih! Laporan terkirim dan akan diperiksa sebelum peta diperbarui.');
            }} />
          )}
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
                <button aria-pressed={x.id === sel} className={x.flag ? 'dim' : undefined} onClick={() => { setSel(x.id); setReporting(false); setDone(''); box.current?.scrollIntoView({ behavior: 'smooth' }); }}>
                  <Icon name="pin" size={18} />
                  <span>{x.name}{x.addr ? ` · ${x.addr}` : ''}{x.flag ? ` · ${FLAG_TEXT[x.flag]}` : ''}</span>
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

const FLAG_TEXT = { sementara: 'Tutup sementara', dilaporkan: 'Anda laporkan tutup' };

const REASONS: [SpbuReason, string, string][] = [
  ['tutup_permanen', 'Tutup permanen', 'SPBU sudah tidak beroperasi'],
  ['tutup_sementara', 'Tutup sementara', 'Renovasi, BBM habis, atau tutup sementara waktu'],
  ['data_salah', 'Nama atau lokasi salah', 'SPBU tidak ada di titik ini, atau namanya keliru'],
];

function ReportForm({ spbu, onCancel, onSent }: { spbu: Spbu; onCancel: () => void; onSent: (r: SpbuReason, left: number) => void }) {
  const [reason, setReason] = useState<SpbuReason | null>(null);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!reason) { setErr('Pilih salah satu alasan.'); return; }
    setSending(true);
    try {
      const left = await addSpbuReport({
        id: crypto.randomUUID(), spbu_id: spbu.id, name: spbu.name.slice(0, 80),
        lat: spbu.lat, lon: spbu.lon, reason, note: note.trim().slice(0, 500),
      });
      onSent(reason, left);
    } catch {
      setErr('Laporan gagal disimpan. Coba lagi.');
      setSending(false);
    }
  }

  return (
    <form className="card report-form" onSubmit={submit}>
      <h3 className="card-title">Laporkan {spbu.name}</h3>
      <fieldset>
        <legend className="sr-only">Alasan</legend>
        {REASONS.map(([v, label, hint]) => (
          <label key={v} className={'choice' + (reason === v ? ' on' : '')}>
            <input type="radio" name="reason" value={v} checked={reason === v} onChange={() => { setReason(v); setErr(''); }} />
            <span><b>{label}</b><small>{hint}</small></span>
          </label>
        ))}
      </fieldset>
      <label className="field"><span className="field-label">Keterangan (opsional)</span>
        <textarea value={note} onChange={e => setNote(e.target.value)} maxLength={500} rows={2}
          placeholder="cth. tutup sejak Oktober, sekarang jadi minimarket" />
      </label>
      {err && <p className="form-error" role="alert">{err}</p>}
      <div className="btn-row">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Batal</button>
        <button className="btn" disabled={sending}>{sending ? 'Mengirim…' : 'Kirim'}</button>
      </div>
      <p className="muted">Laporan diperiksa dulu sebelum SPBU disembunyikan dari peta semua pengguna.</p>
    </form>
  );
}
