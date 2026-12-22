import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
// BUILD_TARGET=capacitor: ekspor statis ke out/ untuk dibundel ke aplikasi Android/iOS.
const app = process.env.BUILD_TARGET === 'capacitor';

/** @type {import('next').NextConfig} */
export default {
  // Ada pnpm-lock.yaml di folder user; kunci root ke folder proyek ini.
  outputFileTracingRoot: root,
  turbopack: { root },
  ...(app && {
    output: 'export',
    trailingSlash: true, // /harga/index.html, agar bisa dibuka dari file lokal di WebView
    distDir: 'out', // dengan output export, distDir = folder hasil HTML (file kerja tetap di .next)
    images: { unoptimized: true },
  }),
};
