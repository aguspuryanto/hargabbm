import type { Metadata } from 'next';
import BandingkanView from './view';

export const metadata: Metadata = {
  title: 'Perbandingan Harga BBM Antarprovinsi',
  description: 'Bandingkan harga Pertalite, Pertamax, Dexlite, dan BBM lainnya antarprovinsi di Indonesia. Temukan wilayah dengan harga termurah.',
};

export default function Page() {
  return <BandingkanView />;
}
