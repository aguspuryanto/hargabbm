'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { FuelBadge, Note, RegionSelect, TopBar } from '@/components/ui';
import { fmtDate, rp } from '@/lib/data';

const ORDER = ['Pertamax', 'Pertamax Turbo', 'Pertamax Green', 'Pertamina Dex', 'Dexlite', 'Pertalite', 'Biosolar'];

export default function HargaView() {
  const { region, setRegion, current, history, syncing, refresh, online } = useApp();
  const [open, setOpen] = useState<string | null>(null);

  const rows = ORDER.flatMap(f => { const p = current(region, f); return p ? [p] : []; });
  const dates = [...new Set(rows.map(r => r.effective_date))].sort();
  const mainDate = dates[0];
  const share = () => {
    const text = `Harga BBM ${region} (per ${fmtDate(dates.at(-1) ?? mainDate)})\n`
      + rows.map(r => `${r.fuel}: ${rp(r.price)}/liter`).join('\n')
      + `\n\nCek wilayah lain di BBM Pintar Indonesia: ${location.origin}`;
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  };

  return (
    <>
      <TopBar title="Harga BBM" right={
        <button className="icon-btn" onClick={refresh} disabled={syncing} aria-label="Perbarui data harga">
          <Icon name="refresh" size={24} className={syncing ? 'spin' : undefined} />
        </button>
      } />
      <main className="content">
        <RegionSelect value={region} onChange={setRegion} label="Wilayah" />

        {mainDate && (
          <Note icon="calendar">
            <p><b>Berlaku mulai: {fmtDate(mainDate)}</b></p>
            <p>di {region}{online ? '' : ' · data tersimpan di perangkat'}</p>
          </Note>
        )}

        <ul className="prices card" aria-label={`Harga BBM di ${region}`}>
          {rows.map(p => {
            const h = history(region, p.fuel);
            const expandable = h.length > 1;
            const isOpen = open === p.fuel;
            return (
              <li key={p.fuel}>
                <button className="price-row" disabled={!expandable} aria-expanded={expandable ? isOpen : undefined}
                  onClick={() => setOpen(isOpen ? null : p.fuel)}>
                  <FuelBadge fuel={p.fuel} />
                  <span className="name">
                    {p.fuel}
                    {(p.effective_date !== mainDate || expandable) && (
                      <small>{p.effective_date !== mainDate ? `Sejak ${fmtDate(p.effective_date)}` : ''}
                        {expandable ? (p.effective_date !== mainDate ? ' · ' : '') + 'lihat riwayat' : ''}</small>
                    )}
                  </span>
                  <span className="price"><b>{rp(p.price)}</b><small>/Liter</small></span>
                </button>
                {isOpen && (
                  <div className="hist">
                    {h.map(x => <div key={x.effective_date}><span>{fmtDate(x.effective_date)}</span><span>{rp(x.price)}</span></div>)}
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <Note>Harga dapat berbeda di setiap wilayah sesuai kebijakan Pertamina. Pastikan kembali harga di SPBU.</Note>

        <div className="btn-row">
          <button className="btn" onClick={share}><Icon name="share" size={20} /> Bagikan ke WA</button>
          <Link className="btn btn-ghost" href="/lapor"><Icon name="flag" size={20} /> Lapor Harga</Link>
        </div>
      </main>
    </>
  );
}
