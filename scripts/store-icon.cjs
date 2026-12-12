// Google Play mağaza simgesi (512×512, 32 bit PNG) üretir: iOS'un 1024×1024 uygulama simgesinden yüksek kaliteli küçültme.
// Kullanım: node scripts/store-icon.cjs      Çıktı: production/store/play-icon-512.png
// Kaynak hikâye: production/epics/magaza-hazirligi/story-008-yas-derecelendirme.md (başvuru listesi)
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, '..', 'ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset', 'AppIcon-512@2x.png');
const OUT = path.join(__dirname, '..', 'production', 'store', 'play-icon-512.png');

(async () => {
  const b64 = fs.readFileSync(SRC).toString('base64');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const dataUrl = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    // 1024 → 512 tam yarıya küçültme: tarayıcının yüksek kaliteli süzgeci yeterli, kenarlar yumuşak kalır
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, 0, 0, 512, 512);
    return c.toDataURL('image/png');
  }, `data:image/png;base64,${b64}`);
  await browser.close();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, Buffer.from(dataUrl.split(',')[1], 'base64'));
  const b = fs.readFileSync(OUT);
  console.log(`${path.relative(process.cwd(), OUT)}: ${b.readUInt32BE(16)}×${b.readUInt32BE(20)}, renk türü ${b[25]} (6 = RGBA), ${(b.length / 1024).toFixed(0)} KB`);
})().catch((e) => { console.error(e); process.exit(1); });
