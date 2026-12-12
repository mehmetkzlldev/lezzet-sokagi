// Oyunun tek dosyalık yapısını (../dist-single/index.html) Expo kabuğuna kopyalar.
// Önce kök klasörde `npm run build:single` çalışmış olmalı (`npm run game` ikisini birden yapar).
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', '..', 'dist-single', 'index.html');
const dst = join(here, '..', 'assets', 'game.html');

if (!existsSync(src)) {
  console.error(`Oyun yapısı bulunamadı: ${src}\nKök klasörde önce "npm install" ve "npm run build:single" çalıştırın.`);
  process.exit(1);
}
mkdirSync(dirname(dst), { recursive: true });
copyFileSync(src, dst);
console.log(`Oyun kopyalandı: assets/game.html (${(statSync(dst).size / 1024 / 1024).toFixed(1)} MB)`);
