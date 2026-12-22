'use client';
import { useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { FuelSelect, IntroCard, Note, NumField, TopBar } from '@/components/ui';
import { num, rp } from '@/lib/data';

export default function AnggaranView() {
  const { region, current } = useApp();
  const [km, setKm] = useState('50');
  const [kpl, setKpl] = useState('15');
  const [hari, setHari] = useState('30');
  const [fuel, setFuel] = useState('Pertamax');
  const [shown, setShown] = useState(false);

  const price = current(region, fuel)?.price;
  const perDay = price && num(kpl) > 0 ? (num(km) / num(kpl)) * price : 0;
  const days = Math.min(num(hari), 31);
  const literMonth = num(kpl) > 0 ? (num(km) / num(kpl)) * days : 0;

  return (
    <>
      <TopBar title="Anggaran BBM Bulanan" />
      <main className="content">
        <IntroCard icon="wallet" tone="orange">Estimasi pengeluaran BBM setiap bulan</IntroCard>

        <form className="card" style={{ display: 'grid', gap: 12 }} onSubmit={e => { e.preventDefault(); setShown(true); setTimeout(() => document.getElementById('hasil')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }}>
          <NumField inline label="Jarak per hari" value={km} onChange={setKm} unit="km" />
          <NumField inline label="Konsumsi BBM" value={kpl} onChange={setKpl} unit="km/liter" />
          <NumField inline label="Hari berkendara" value={hari} onChange={setHari} unit="hari/bulan" />
          <FuelSelect inline value={fuel} onChange={setFuel} />
          <p className="muted">Harga mengikuti wilayah <b>{region}</b>.</p>
          <button className="btn"><Icon name="calc" size={20} /> Hitung</button>
        </form>

        <div id="hasil" style={{ display: 'grid', gap: 14, scrollMarginTop: 80 }}>
        {shown && (!price ? (
          <Note tone="orange">{fuel} tidak tercantum di {region}. Pilih jenis BBM lain atau ganti wilayah.</Note>
        ) : perDay === 0 || days === 0 ? (
          <Note tone="orange">Isi jarak, konsumsi, dan jumlah hari lebih dari 0.</Note>
        ) : (
          <section className="result tone-blue" aria-live="polite">
            <div className="result-row">
              <Icon name="calendar" size={30} />
              <div><span>Pengeluaran per Hari</span><b>± {rp(perDay)}</b></div>
            </div>
            <div className="result-row">
              <Icon name="calendar" size={30} />
              <div><span>Pengeluaran per Bulan ({days} hari, ± {Math.round(literMonth).toLocaleString('id-ID')} liter)</span><b>± {rp(perDay * days)}</b></div>
            </div>
            <div className="result-row">
              <Icon name="wallet" size={30} />
              <div><span>Pengeluaran per Tahun</span><b>± {rp(perDay * days * 12)}</b></div>
            </div>
          </section>
        ))}
        </div>

        <Note>Sesuaikan angka dengan kebiasaan berkendara Anda. Kemacetan dan beban kendaraan bisa membuat konsumsi lebih boros.</Note>
      </main>
    </>
  );
}
