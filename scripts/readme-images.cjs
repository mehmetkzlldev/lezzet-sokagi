// README için küçük ekran görüntüleri üretir: mağaza görüntülerinden (iPhone 6,9", Türkçe) 400 px genişlikte WebP.
// Kullanım: npm run store:shots (önce)  sonra  node scripts/readme-images.cjs
// Çıktı:    docs/images/NN-ad.webp
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, '..', 'production', 'store', 'screenshots', 'iphone-6.9', 'tr');
const OUT = path.join(__dirname, '..', 'docs', 'images');
const WIDTH = 400;
const QUALITY = 0.88;

(async () => {
  const files = fs.readdirSync(SRC).filter((f) => f.endsWith('.png')).sort();
  if (!files.length) throw new Error(`${SRC} boş: önce npm run store:shots`);
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const f of files) {
    const src = `data:image/png;base64,${fs.readFileSync(path.join(SRC, f)).toString('base64')}`;
    const dataUrl = await page.evaluate(async ([s, w, q]) => {
      const img = new Image();
      img.src = s;
      await img.decode();
      // büyük oranlı küçültmede tek adım kenarları pürüzlendirir: yarıya yarıya in, son adımda hedef genişlik
      let cur = img;
      let cw = img.width;
      let ch = img.height;
      while (cw / 2 >= w) {
        const c = document.createElement('canvas');
        c.width = Math.round(cw / 2);
        c.height = Math.round(ch / 2);
        const x = c.getContext('2d');
        x.imageSmoothingQuality = 'high';
        x.drawImage(cur, 0, 0, c.width, c.height);
        cur = c; cw = c.width; ch = c.height;
      }
      const c = document.createElement('canvas');
      c.width = w;
      c.height = Math.round((ch * w) / cw);
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(cur, 0, 0, c.width, c.height);
      return c.toDataURL('image/webp', q);
    }, [src, WIDTH, QUALITY]);
    const out = path.join(OUT, f.replace(/\.png$/, '.webp'));
    fs.writeFileSync(out, Buffer.from(dataUrl.split(',')[1], 'base64'));
    console.log(`${path.relative(process.cwd(), out)}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
