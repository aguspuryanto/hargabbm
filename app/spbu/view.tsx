'use client';
import dynamic from 'next/dynamic';
import { IntroCard, TopBar } from '@/components/ui';

const SpbuMap = dynamic(() => import('@/components/SpbuMap'), {
  ssr: false,
  loading: () => <div className="map" style={{ background: '#E4E7EC' }} />,
});

export default function SpbuView() {
  return (
    <>
      <TopBar title="Peta SPBU" />
      <main className="content">
        <IntroCard icon="pin">Temukan SPBU terdekat di lokasi Anda</IntroCard>
        <SpbuMap />
      </main>
    </>
  );
}
