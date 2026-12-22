import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'BBM Pintar Indonesia', short_name: 'BBM Pintar', lang: 'id', start_url: '/', display: 'standalone',
    description: 'Cek harga BBM dan hitung biaya bensin seluruh Indonesia.',
    background_color: '#F4F6FA', theme_color: '#155EEF',
    icons: [192, 512].map(s => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })),
  };
}
