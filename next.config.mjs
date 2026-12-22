import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
export default {
  // Ada pnpm-lock.yaml di folder user; kunci root ke folder proyek ini.
  outputFileTracingRoot: root,
  turbopack: { root },
};
