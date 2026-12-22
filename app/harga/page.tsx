import type { Metadata } from 'next';
import HargaView from './view';

export const metadata: Metadata = {
  title: 'Harga BBM Terbaru per Provinsi',
  description: 'Daftar harga Pertalite, Pertamax, Pertamax Turbo, Pertamax Green, Dexlite, Pertamina Dex, dan Biosolar di 40 wilayah Indonesia.',
};

export default function Page() {
  return <HargaView />;
}
