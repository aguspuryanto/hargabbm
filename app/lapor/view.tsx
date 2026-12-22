'use client';
import { useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { FuelSelect, IntroCard, Note, RegionSelect, TopBar } from '@/components/ui';
import { addReport } from '@/lib/store';

export default function LaporView() {
  const { region: home } = useApp();
  const [region, setRegion] = useState<string | null>(null);
  const [fuel, setFuel] = useState('Pertalite');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    setSending(true);
    try {
      const left = await addReport({
        id: crypto.randomUUID(), region: region ?? home, fuel, price: Number(f.get('price')),
        spbu: String(f.get('spbu')), note: String(f.get('note') ?? ''),
      });
      form.reset();
      setNote(left ? 'Laporan disimpan di perangkat dan akan dikirim saat online.' : 'Terima kasih! Laporan terkirim untuk diperiksa.');
    } catch {
      setNote('Laporan gagal disimpan. Coba lagi.');
    } finally { setSending(false); }
  }

  return (
    <>
      <TopBar title="Lapor Harga" back="/harga" />
      <main className="content">
        <IntroCard icon="flag">Melihat harga yang berbeda di SPBU? Laporkan di sini.</IntroCard>
        <form className="card" style={{ display: 'grid', gap: 14 }} onSubmit={submit}>
          <RegionSelect value={region ?? home} onChange={setRegion} label="Wilayah" />
          <FuelSelect value={fuel} onChange={setFuel} />
          <label className="field"><span className="field-label">Harga yang Anda lihat</span>
            <span className="unit-input"><input name="price" type="number" inputMode="numeric" min={1000} max={100000} required /><span>Rp/liter</span></span>
          </label>
          <label className="field"><span className="field-label">Nama atau lokasi SPBU</span>
            <input className="text-input" name="spbu" maxLength={200} required placeholder="cth. SPBU 54.601.12, Jl. Raya Darmo" />
          </label>
          <label className="field"><span className="field-label">Catatan (opsional)</span>
            <textarea name="note" maxLength={500} rows={3} />
          </label>
          <button className="btn" disabled={sending}><Icon name="flag" size={20} /> {sending ? 'Mengirim…' : 'Kirim Laporan'}</button>
          {note && <p className="status" role="status">{note}</p>}
        </form>
        <Note>Laporan diperiksa terlebih dahulu sebelum dipakai untuk memperbarui harga.</Note>
      </main>
    </>
  );
}
