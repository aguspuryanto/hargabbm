import type { Metadata } from 'next';
import PengaturanView from './view';

export const metadata: Metadata = { title: 'Pengaturan', robots: { index: false } };

export default function Page() {
  return <PengaturanView />;
}
