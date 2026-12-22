'use client';
import { useEffect, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { FuelSelect, IntroCard, Note, RegionSelect, TopBar } from '@/components/ui';
import { REGIONS, rp } from '@/lib/data';

export default function BandingkanView() {
  const { region: home, current } = useApp();
  const [region, setRegion] = useState(home);
  const [fuel, setFuel] = useState('Pertamax');
  useEffect(() => setRegion(home), [home]);

  const rows = REGIONS.flatMap(r => { const p = current(r, fuel)?.price; return p ? [{ r, p }] : []; })
    .sort((a, b) => a.p - b.p || a.r.localeCompare(b.r));
  const mine = rows.find(x => x.r === region)?.p;
  const min = rows[0]?.p, max = rows.at(-1)?.p;
  const same = rows.filter(x => x.p === mine && x.r !== region).length;

  let summary: React.ReactNode = null;
  if (mine === undefined) summary = <Note tone="orange">{fuel} tidak tercantum di {region}.</Note>;
  else if (min !== undefined && max !== undefined) {
    const parts = [
      same ? `sama dengan ${same} wilayah lain` : 'berbeda dari wilayah lain',
      mine === min ? 'dan termasuk yang termurah' : `${rp(mine - min)} lebih mahal dari yang termurah`,
    ];
    summary = <Note icon="check" tone="green">Harga {fuel} di {region} ({rp(mine)}) {parts.join(', ')}. Selisih termurah dan termahal: {rp(max - min)}.</Note>;
  }

  return (
    <>
      <TopBar title="Perbandingan Harga" />
      <main className="content">
        <IntroCard icon="scale" tone="purple">Bandingkan harga BBM antarwilayah</IntroCard>

        <div className="card" style={{ display: 'grid', gap: 10 }}>
          <RegionSelect inline value={region} onChange={setRegion} />
          <FuelSelect inline value={fuel} onChange={setFuel} />
        </div>

        {summary}

        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Wilayah ({rows.length})</th><th>Harga/Liter</th></tr></thead>
            <tbody>
              {rows.map(x => (
                <tr key={x.r} className={x.r === region ? 'me' : undefined}>
                  <td>{x.r === region && <Icon name="pin" size={16} className="star" />}{x.r}</td>
                  <td>{rp(x.p)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
