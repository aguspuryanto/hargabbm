'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { FUEL_COLOR, fmtDate, rp } from '@/lib/data';

const TILES = [
  { href: '/harga', label: 'Cek Harga BBM', sub: 'di seluruh Indonesia', icon: 'pump', tone: 'blue' },
  { href: '/kalkulator', label: 'Kalkulator Perjalanan', sub: 'Hitung biaya perjalanan', icon: 'calc', tone: 'green' },
  { href: '/anggaran', label: 'Anggaran BBM Bulanan', sub: 'Atur pengeluaran Anda', icon: 'wallet', tone: 'orange' },
  { href: '/bandingkan', label: 'Perbandingan Harga', sub: 'Temukan harga terbaik', icon: 'scale', tone: 'purple' },
];

export const TIPS = [
  ['Jaga kecepatan stabil', 'Kecepatan 60–80 km/jam dan gas yang halus membuat konsumsi BBM lebih irit.'],
  ['Cek tekanan ban', 'Ban kurang angin menambah gesekan dan membuat mesin bekerja lebih berat.'],
  ['Hindari gas dan rem mendadak', 'Antisipasi lalu lintas dari jauh supaya tidak sering mengerem.'],
  ['Matikan mesin saat menunggu lama', 'Mesin menyala diam tetap membakar BBM tanpa menempuh jarak.'],
  ['Kurangi beban tidak perlu', 'Barang berat di bagasi atau rak atap menambah konsumsi BBM.'],
  ['Servis rutin', 'Filter udara kotor dan oli lama menurunkan efisiensi mesin.'],
];

const QUICK = [['Pertalite', 'Pertalite'], ['Pertamax', 'Pertamax'], ['Biosolar', 'Bio Solar']];

export default function HomeView() {
  const { region, current, latestDate, changed, clearChanged } = useApp();
  const [allTips, setAllTips] = useState(false);
  const [slide, setSlide] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  const slides = [
    { href: '/harga', title: 'Harga BBM Terbaru Seluruh Indonesia', badge: latestDate ? `Update: ${fmtDate(latestDate)}` : 'Data resmi Pertamina', badgeIcon: 'calendar', art: <NozzleArt /> },
    { href: '/kalkulator', title: 'Hitung Biaya Perjalanan Anda', badge: 'Gratis & cepat', badgeIcon: 'calc', art: <BigIcon name="car" /> },
    { href: '/spbu', title: 'Cari SPBU Terdekat dari Lokasi Anda', badge: '5.700+ SPBU di peta', badgeIcon: 'pin', art: <BigIcon name="pin" /> },
  ];
  const go = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className="home-bg">
      <header className="home-head">
        <span className="home-logo"><Icon name="pump" size={34} /></span>
        <div>
          <h1>Harga BBM</h1>
          <p>Cek Harga • Hitung Biaya • Hemat Bensin</p>
        </div>
        <Link href="/harga" className="icon-btn bell" onClick={clearChanged}
          aria-label={changed.length ? `Ada ${changed.length} perubahan harga di ${region}` : 'Lihat harga BBM'}>
          <Icon name="bell" size={28} />
          {changed.length > 0 && <i />}
        </Link>
      </header>

      <div className="home">
        <section className="hero" aria-roledescription="carousel" aria-label="Sorotan">
          <div className="hero-track" ref={track}
            onScroll={e => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
            {slides.map((s, i) => (
              <Link key={s.href} href={s.href} className="hero-slide" aria-roledescription="slide" aria-label={`${i + 1} dari ${slides.length}`}>
                <div className="hero-text">
                  <h2>{s.title}</h2>
                  <span className="hero-badge"><Icon name={s.badgeIcon} size={18} /> {s.badge}</span>
                </div>
                <div className="hero-art" aria-hidden="true">{s.art}</div>
              </Link>
            ))}
          </div>
          <div className="hero-dots">
            {slides.map((s, i) => (
              <button key={s.href} aria-label={`Slide ${i + 1}`} aria-current={slide === i} onClick={() => go(i)} />
            ))}
          </div>
        </section>

        <section className="summary" aria-labelledby="ringkas">
          <div className="summary-head">
            <h2 id="ringkas"><Icon name="pinFill" size={24} /> Harga di {region}</h2>
            <Link href="/pengaturan" className="pill"><Icon name="refresh" size={16} /> Ganti wilayah</Link>
          </div>
          <div className="chips">
            {QUICK.map(([f, label]) => {
              const p = current(region, f);
              return (
                <Link key={f} href="/harga" className="chip">
                  <span className="chip-drop" style={{ color: FUEL_COLOR[f] }}><Icon name="dropFill" size={26} /></span>
                  <span className="chip-body"><span>{label}</span><b>{p ? rp(p.price) : '–'}</b></span>
                </Link>
              );
            })}
          </div>
        </section>

        <nav className="tiles" aria-label="Fitur">
          {TILES.map(t => (
            <Link key={t.href} href={t.href} className={`tile tone-${t.tone}`}>
              <span className="tile-icon"><Icon name={t.icon} size={30} /></span>
              <b>{t.label}</b>
              <span className="tile-sub">{t.sub}</span>
              <span className="tile-go"><Icon name="arrow" size={18} /></span>
            </Link>
          ))}
        </nav>

        <div className="tip-hero">
          <BulbArt />
          <div>
            <b>Tips Hemat: {TIPS[0][0]}</b>
            <span>{TIPS[0][1]}</span>
          </div>
          <CarArt />
        </div>

        <section className="tips" aria-labelledby="info">
          <div className="section-head">
            <h2 id="info">Info Menarik</h2>
            <button className="linkbtn" onClick={() => setAllTips(!allTips)} aria-expanded={allTips}>
              {allTips ? 'Tutup' : 'Lihat Semua'} <Icon name={allTips ? 'down' : 'next'} size={18} />
            </button>
          </div>
          {allTips && TIPS.slice(1).map(([t, d]) => (
            <div key={t} className="tip">
              <Icon name="bulb" size={26} />
              <div><b>{t}</b><span>{d}</span></div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

function BigIcon({ name }: { name: string }) {
  return <span className="hero-bigicon"><Icon name={name} size={64} /></span>;
}

/** Ilustrasi nozzle pompa bensin dengan tetesan (digambar sendiri). */
function NozzleArt() {
  return (
    <svg viewBox="0 0 170 150" width="170" height="150">
      <defs>
        <linearGradient id="nzBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4F8BFF" /><stop offset="1" stopColor="#1D3FAE" /></linearGradient>
        <linearGradient id="nzPipe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F1F5F9" /><stop offset="1" stopColor="#94A3B8" /></linearGradient>
        <linearGradient id="nzDrop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E0F2FE" /><stop offset="1" stopColor="#38BDF8" /></linearGradient>
      </defs>
      <path d="M18 58c2-8 10-12 22-14l44-8 6 18-46 8c-8 1-14 4-16 9z" fill="url(#nzPipe)" />
      <path d="M78 30c18-12 44-14 70-4l22 10v82c-18-2-32-10-44-24l-18-22c-14-4-26-12-30-22z" fill="url(#nzBody)" />
      <path d="M104 70c4 30 22 54 50 66l16 4v-24c-22-6-38-22-46-46z" fill="#1E293B" />
      <path d="M100 78c8 0 14 6 18 16" stroke="#0F172A" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M96 34c14-6 34-6 52 0" stroke="#93C5FD" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".6" />
      <path d="M24 76s-13 17-13 26a13 13 0 0 0 26 0c0-9-13-26-13-26z" fill="url(#nzDrop)" />
      <ellipse cx="19" cy="100" rx="3" ry="5" fill="#fff" opacity=".7" />
    </svg>
  );
}

function BulbArt() {
  return (
    <svg className="tip-bulb" viewBox="0 0 48 56" width="44" height="52" aria-hidden="true">
      <path d="M24 3a17 17 0 0 0-10 30.8c2 1.5 3 3.6 3 6V42h14v-2.2c0-2.4 1-4.5 3-6A17 17 0 0 0 24 3z" fill="#FFC531" />
      <path d="M17 44h14v4a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="#64748B" />
      <path d="M17 47h14" stroke="#94A3B8" strokeWidth="2" />
      <path d="M17 14a10 10 0 0 1 7-4" stroke="#FFF6D6" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function CarArt() {
  return (
    <svg className="tip-car" viewBox="0 0 120 70" width="120" height="70" aria-hidden="true">
      <path d="M0 70c30-22 70-30 120-30v30z" fill="#C7D7F5" />
      <path d="M20 70c26-14 60-20 100-20" stroke="#fff" strokeWidth="3" strokeDasharray="8 7" fill="none" opacity=".8" />
      <circle cx="104" cy="22" r="9" fill="#7BC47F" /><rect x="103" y="28" width="2" height="12" fill="#5B7F5E" />
      <circle cx="10" cy="38" r="7" fill="#8ACB8E" /><rect x="9" y="43" width="2" height="10" fill="#5B7F5E" />
      <g transform="translate(36 22)">
        <path d="M6 18l6-11c2-3 4-4 8-4h20c4 0 6 1 8 4l6 11h3c3 0 5 2 5 5v7H2v-7c0-3 2-5 4-5z" fill="#2F6BFF" />
        <path d="M15 17l4-8c1-2 2-2 4-2h8v10zM35 7h6c2 0 3 0 4 2l4 8H35z" fill="#DBEAFE" />
        <circle cx="16" cy="30" r="6" fill="#1E293B" /><circle cx="16" cy="30" r="2.5" fill="#CBD5E1" />
        <circle cx="48" cy="30" r="6" fill="#1E293B" /><circle cx="48" cy="30" r="2.5" fill="#CBD5E1" />
        <rect x="56" y="20" width="5" height="3" rx="1.5" fill="#FDE68A" />
      </g>
    </svg>
  );
}
