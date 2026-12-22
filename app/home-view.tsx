'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { fmtDate, rp } from '@/lib/data';

const TILES = [
  { href: '/harga', label: 'Cek Harga BBM', icon: 'pump', tone: 'blue' },
  { href: '/kalkulator', label: 'Kalkulator Perjalanan', icon: 'calc', tone: 'green' },
  { href: '/anggaran', label: 'Anggaran BBM Bulanan', icon: 'wallet', tone: 'orange' },
  { href: '/bandingkan', label: 'Perbandingan Harga', icon: 'scale', tone: 'purple' },
];

export const TIPS = [
  ['Jaga kecepatan stabil', 'Kecepatan 60–80 km/jam dan gas yang halus membuat konsumsi BBM lebih irit.'],
  ['Cek tekanan ban', 'Ban kurang angin menambah gesekan dan membuat mesin bekerja lebih berat.'],
  ['Hindari gas dan rem mendadak', 'Antisipasi lalu lintas dari jauh supaya tidak sering mengerem.'],
  ['Matikan mesin saat menunggu lama', 'Mesin menyala diam tetap membakar BBM tanpa menempuh jarak.'],
  ['Kurangi beban tidak perlu', 'Barang berat di bagasi atau rak atap menambah konsumsi BBM.'],
  ['Servis rutin', 'Filter udara kotor dan oli lama menurunkan efisiensi mesin.'],
];

const QUICK = ['Pertalite', 'Pertamax', 'Biosolar'];

export default function HomeView() {
  const { region, current, latestDate, changed, clearChanged } = useApp();
  const [allTips, setAllTips] = useState(false);

  return (
    <>
      <header className="home-head">
        <span className="home-logo"><Icon name="pump" size={32} /></span>
        <div>
          <h1>BBM Pintar<br />Indonesia</h1>
          <p>Cek Harga • Hitung Biaya • Hemat Bensin</p>
        </div>
        <Link href="/harga" className="icon-btn bell" onClick={clearChanged}
          aria-label={changed.length ? `Ada ${changed.length} perubahan harga di ${region}` : 'Lihat harga BBM'}>
          <Icon name="bell" size={26} />
          {changed.length > 0 && <i />}
        </Link>
      </header>

      <div className="home">
        <section className="hero">
          <svg className="hero-art" width="150" height="150" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M7 7h5v4H7z" />
            <path d="M15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3" />
          </svg>
          <h2>Harga BBM Terbaru Seluruh Indonesia</h2>
          {latestDate && <span className="hero-badge">Update: {fmtDate(latestDate)}</span>}
        </section>

        <section className="summary" aria-labelledby="ringkas">
          <div className="summary-head">
            <h2 id="ringkas">Harga di {region}</h2>
            <Link href="/pengaturan">Ganti wilayah</Link>
          </div>
          <div className="chips">
            {QUICK.map(f => {
              const p = current(region, f);
              return (
                <Link key={f} href="/harga" className="chip">
                  <span>{f}</span>
                  <b>{p ? rp(p.price) : '–'}</b>
                </Link>
              );
            })}
          </div>
        </section>

        <nav className="tiles" aria-label="Fitur">
          {TILES.map(t => (
            <Link key={t.href} href={t.href} className={`tile tone-${t.tone}`}>
              <span className="tile-icon"><Icon name={t.icon} size={30} /></span>
              {t.label}
            </Link>
          ))}
        </nav>

        <section className="tips" aria-labelledby="info">
          <div className="section-head">
            <h2 id="info">Info Menarik</h2>
            <button className="linkbtn" onClick={() => setAllTips(!allTips)} aria-expanded={allTips}>
              {allTips ? 'Tutup' : 'Lihat Semua'} <Icon name={allTips ? 'down' : 'next'} size={16} />
            </button>
          </div>
          {(allTips ? TIPS : TIPS.slice(0, 1)).map(([t, d]) => (
            <div key={t} className="tip tone-blue">
              <Icon name="bulb" size={30} />
              <div><b>Tips Hemat: {t}</b><span>{d}</span></div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
