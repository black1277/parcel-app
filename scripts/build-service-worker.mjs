/**
 * Создаёт service worker для готовой сборки — запускается автоматически после `npm run build`
 * (хук postbuild в package.json). Можно запустить вручную:
 *   node scripts/build-service-worker.mjs [папка-сборки]
 * По умолчанию берётся distDir из package.json (targets.default.distDir).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SERVICE_WORKER_FILE, buildServiceWorker } from './service-worker-builder.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE_PATH = join(ROOT, 'scripts/service-worker.template.js');

function defaultDistDir() {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  return resolve(ROOT, pkg.targets?.default?.distDir ?? 'public');
}

const distDir = process.argv[2] ? resolve(process.argv[2]) : defaultDistDir();

if (!existsSync(distDir)) {
  console.error(`Папки сборки ${distDir} нет — сначала выполните npm run build`);
  process.exit(1);
}

try {
  const { source, config } = buildServiceWorker({
    distDir,
    template: readFileSync(TEMPLATE_PATH, 'utf8'),
  });
  writeFileSync(join(distDir, SERVICE_WORKER_FILE), source);
  const target = join(distDir, SERVICE_WORKER_FILE);
  console.log(
    `Service worker: ${target} — файлов в кэше: ${config.precache.length}, версия ${config.version}`,
  );
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
