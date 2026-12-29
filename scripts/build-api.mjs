import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

async function buildApi() {
  const outDir = path.join(rootDir, 'api');
  const outFile = path.join(outDir, 'index.js');

  await mkdir(outDir, { recursive: true });

  await build({
    entryPoints: [path.join(rootDir, 'src/server/vercelApp.ts')],
    outfile: outFile,
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'esm',
    packages: 'external',
    sourcemap: false,
    logLevel: 'info',
  });

  console.log('Bundled Vercel API handler -> api/index.js');
}

buildApi().catch((err) => {
  console.error('Failed to bundle Vercel API handler:', err);
  process.exit(1);
});
