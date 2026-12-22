import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { AppProvider } from '@/components/AppProvider';
import { BottomNav } from '@/components/ui';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Harga BBM', template: '%s · Harga BBM' },
  description: 'Cek harga BBM terbaru di 40 wilayah Indonesia, hitung biaya perjalanan dan anggaran bensin bulanan, bandingkan harga antarprovinsi, dan cari SPBU terdekat. Gratis, tanpa instal aplikasi.',
  applicationName: 'Harga BBM',
  appleWebApp: { capable: true, title: 'Harga BBM', statusBarStyle: 'default' },
};
export const viewport: Viewport = { themeColor: '#155EEF', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={inter.className}>
      <body>
        <AppProvider>
          <div className="app">{children}</div>
          <BottomNav />
        </AppProvider>
      </body>
    </html>
  );
}
