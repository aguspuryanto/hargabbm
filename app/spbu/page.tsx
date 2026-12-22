import type { Metadata } from 'next';
import SpbuView from './view';

export const metadata: Metadata = {
  title: 'Peta SPBU Terdekat',
  description: 'Temukan SPBU terdekat dari lokasi Anda dan buka rute di Google Maps.',
};

export default function Page() {
  return <SpbuView />;
}
