import type { Metadata } from 'next';
import AnggaranView from './view';

export const metadata: Metadata = {
  title: 'Kalkulator Anggaran BBM Bulanan',
  description: 'Hitung estimasi pengeluaran bensin harian, bulanan, dan tahunan dari jarak tempuh harian dan konsumsi BBM kendaraan Anda.',
};

export default function Page() {
  return <AnggaranView />;
}
