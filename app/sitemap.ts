import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';
const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/harga', '/kalkulator', '/anggaran', '/bandingkan', '/spbu'].map(p => ({ url: BASE + p, changeFrequency: 'weekly' }));
}
