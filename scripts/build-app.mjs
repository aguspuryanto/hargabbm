// Build web statis untuk aplikasi Android/iOS lalu salin ke proyek native.
//   node scripts/build-app.mjs            -> build + cap sync (android & ios)
//   node scripts/build-app.mjs android    -> build + cap sync android
//
// Build dijalankan di salinan terpisah (.cap-build/) karena `next build` selalu menulis
// file kerjanya ke .next, dan itu merusak `next dev` yang sedang berjalan.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdirSync, rmSync, symlinkSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = join(root, '.cap-build');
const COPY = ['app', 'components', 'lib', 'public', 'next.config.mjs', 'tsconfig.json', 'package.json', 'next-env.d.ts',
  '.env', '.env.local', '.env.production', '.env.production.local'];

function run(cmd, args, cwd, env = {}) {
  const r = spawnSync(cmd, args, { cwd, stdio: 'inherit', shell: true, env: { ...process.env, ...env } });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
function cleanTmp() {
  const nm = join(tmp, 'node_modules');
  // Lepas tautan node_modules dulu supaya rmSync tidak pernah menyentuh node_modules asli.
  if (existsSync(nm) && lstatSync(nm).isSymbolicLink()) unlinkSync(nm);
  rmSync(tmp, { recursive: true, force: true });
}

cleanTmp();
mkdirSync(tmp);
for (const f of COPY) if (existsSync(join(root, f))) cpSync(join(root, f), join(tmp, f), { recursive: true });
symlinkSync(join(root, 'node_modules'), join(tmp, 'node_modules'), 'junction');

try {
  run('npx', ['next', 'build'], tmp, { BUILD_TARGET: 'capacitor' });
  rmSync(join(root, 'out'), { recursive: true, force: true });
  cpSync(join(tmp, 'out'), join(root, 'out'), { recursive: true });
} finally {
  cleanTmp();
}
run('npx', ['cap', 'sync', ...process.argv.slice(2)], root);
