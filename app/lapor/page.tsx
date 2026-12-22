import type { Metadata } from 'next';
import LaporView from './view';

export const metadata: Metadata = { title: 'Lapor Harga BBM', robots: { index: false } };

export default function Page() {
  return <LaporView />;
}
