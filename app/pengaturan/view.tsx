'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { Note, RegionSelect, TopBar } from '@/components/ui';
import { fmtDate } from '@/lib/data';

const NOTIF_TEXT = {
  granted: 'Aktif. Harga diperiksa setiap aplikasi dibuka.',
  denied: 'Diblokir. Izinkan notifikasi di pengaturan browser.',
  default: 'Belum aktif.',
  unsupported: 'Browser ini belum mendukung notifikasi.',
};

export default function PengaturanView() {
  const { region, setRegion, notif, enableNotif, online, syncing, refresh, latestDate } = useApp();
  const [msg, setMsg] = useState('');

  async function share() {
    const data = { title: 'BBM Pintar Indonesia', text: 'Cek harga BBM dan hitung biaya bensin, gratis:', url: location.origin };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); setMsg('Tautan disalin.'); }
    } catch { /* dibatalkan pengguna */ }
  }

  return (
    <>
      <TopBar title="Pengaturan" />
      <main className="content">
        <div className="card">
          <RegionSelect value={region} onChange={setRegion} label="Wilayah utama" />
          <p className="muted" style={{ marginTop: 8 }}>Dipakai di Beranda, harga, dan kalkulator.</p>
        </div>

        <ul className="settings card" style={{ padding: '0 16px' }}>
          <li>
            <Icon name="bell" className="lead" />
            <div><b>Notifikasi perubahan harga</b><span>{NOTIF_TEXT[notif]}</span></div>
            {notif === 'default' && <button className="small-btn" onClick={enableNotif}>Aktifkan</button>}
          </li>
          <li>
            <Icon name="refresh" className={'lead' + (syncing ? ' spin' : '')} />
            <div>
              <b>Data harga</b>
              <span>{online ? 'Tersinkron dengan server' : 'Memakai data tersimpan'}{latestDate ? ` · per ${fmtDate(latestDate)}` : ''}</span>
            </div>
            <button className="small-btn" onClick={refresh} disabled={syncing}>Perbarui</button>
          </li>
          <li>
            <Icon name="flag" className="lead" />
            <div><b>Lapor harga berbeda</b><span>Bantu kami menjaga data tetap akurat.</span></div>
            <Link className="small-btn" href="/lapor">Lapor</Link>
          </li>
          <li>
            <Icon name="share" className="lead" />
            <div><b>Bagikan aplikasi</b><span>Gratis, tanpa perlu instal.</span></div>
            <button className="small-btn" onClick={share}>Bagikan</button>
          </li>
        </ul>
        {msg && <p className="status" role="status">{msg}</p>}

        <Note>
          <p><b>Tentang BBM Pintar Indonesia</b></p>
          <p>Layanan informasi gratis dari EzyTekno. Bukan aplikasi resmi Pertamina. Harga bersumber dari pengumuman harga BBM Pertamina dan dapat berbeda di SPBU. Data lokasi SPBU dari OpenStreetMap.</p>
        </Note>
        <Note icon="pump" tone="gray">
          Tambahkan ke layar utama lewat menu browser (“Tambahkan ke Layar Utama”) agar bisa dibuka seperti aplikasi, juga saat offline.
        </Note>
      </main>
    </>
  );
}
