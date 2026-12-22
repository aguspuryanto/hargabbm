'use client';
import { useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { FuelBadge, FuelSelect, IntroCard, Note, NumField, TopBar } from '@/components/ui';
import { FUELS, FUEL_GROUP, num, rp } from '@/lib/data';

const liters = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 2 });

export default function KalkulatorView() {
  const { region, current } = useApp();
  const [km, setKm] = useState('100');
  const [kpl, setKpl] = useState('15');
  const [fuel, setFuel] = useState('Pertamax');
  const [shown, setShown] = useState(false);

  const price = current(region, fuel)?.price;
  const l = num(kpl) > 0 ? num(km) / num(kpl) : 0;
  const others = FUELS.filter(f => FUEL_GROUP[f] === FUEL_GROUP[fuel])
    .flatMap(f => { const p = current(region, f)?.price; return p ? [{ f, cost: l * p }] : []; })
    .sort((a, b) => a.cost - b.cost);
  const myCost = price ? l * price : 0;

  return (
    <>
      <TopBar title="Kalkulator Perjalanan" />
      <main className="content">
        <IntroCard icon="car">Hitung estimasi biaya BBM untuk perjalanan Anda</IntroCard>

        <form className="card" style={{ display: 'grid', gap: 14 }} onSubmit={e => { e.preventDefault(); setShown(true); setTimeout(() => document.getElementById('hasil')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }}>
          <NumField label="Jarak Perjalanan" value={km} onChange={setKm} unit="km" />
          <NumField label="Konsumsi BBM" value={kpl} onChange={setKpl} unit="km/liter"
            hint="Jarak yang bisa ditempuh dengan 1 liter. Umumnya motor 35–50, mobil 10–15 km/liter." />
          <FuelSelect value={fuel} onChange={setFuel} />
          <p className="muted">Harga mengikuti wilayah <b>{region}</b>.</p>
          <button className="btn"><Icon name="calc" size={20} /> Hitung</button>
        </form>

        <div id="hasil" style={{ display: 'grid', gap: 14, scrollMarginTop: 80 }}>
        {shown && (!price ? (
          <Note tone="orange">{fuel} tidak tercantum di {region}. Pilih jenis BBM lain atau ganti wilayah.</Note>
        ) : l === 0 ? (
          <Note tone="orange">Isi jarak dan konsumsi BBM lebih dari 0.</Note>
        ) : <>
          <section className="result tone-green" aria-live="polite">
            <div className="result-row">
              <Icon name="pump" size={40} />
              <div><span>Kebutuhan BBM</span><b>± {liters(l)} Liter</b></div>
            </div>
            <div className="result-row">
              <Icon name="wallet" size={40} />
              <div><span>Estimasi Biaya ({rp(price)}/liter)</span><b className="money">{rp(myCost)}</b></div>
            </div>
          </section>

          {others.length > 1 && (
            <section className="card">
              <h3 className="card-title">Biaya dengan BBM lain</h3>
              <ul className="compare">
                {others.map(o => (
                  <li key={o.f}>
                    <FuelBadge fuel={o.f} size={28} />
                    <span>{o.f}</span>
                    <b>{rp(o.cost)}</b>
                    <small className={'diff' + (o.cost < myCost ? ' cheaper' : '')}>
                      {o.f === fuel ? 'pilihan Anda' : (o.cost < myCost ? '−' : '+') + rp(Math.abs(o.cost - myCost))}
                    </small>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Note icon="bulb" tone="yellow">
            <b>Tips:</b> gunakan BBM dengan oktan atau cetane sesuai anjuran pabrikan kendaraan. BBM yang lebih murah belum tentu lebih hemat bila tidak cocok dengan mesin.
          </Note>
        </>)}
        </div>
      </main>
    </>
  );
}
