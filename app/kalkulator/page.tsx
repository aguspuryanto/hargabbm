import type { Metadata } from 'next';
import KalkulatorView from './view';

export const metadata: Metadata = {
  title: 'Kalkulator Biaya BBM Perjalanan',
  description: 'Hitung kebutuhan liter dan estimasi biaya bensin atau solar untuk perjalanan Anda berdasarkan jarak, konsumsi kendaraan, dan harga BBM di provinsi Anda.',
};

export default function Page() {
  return <KalkulatorView />;
}
