// Koddan üretilen dokular (hazır görsel yok).
import * as THREE from 'three';

export const FONT = '"Baloo 2", "Trebuchet MS", system-ui, sans-serif';

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function tex(c: HTMLCanvasElement, repeat?: [number, number]): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

/** Arnavut kaldırımı */
export function cobbleTexture(base = '#8f857c'): THREE.CanvasTexture {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#6d645c';
  g.fillRect(0, 0, 256, 256);
  const rows = 8;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 16;
    for (let x = -32; x < 256; x += 32) {
      const shade = 0.85 + Math.random() * 0.3;
      const col = new THREE.Color(base).multiplyScalar(shade);
      g.fillStyle = `#${col.getHexString()}`;
      const w = 28 + Math.random() * 2;
      roundRect(g, x + off + 2, r * rh + 2, w, rh - 4, 7);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(g, x + off + 5, r * rh + 4, w - 8, 6, 3);
      g.fill();
    }
  }
  return tex(c, [6, 2]);
}

export function sidewalkTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#c9bfb2';
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(80,60,40,0.25)';
  g.lineWidth = 3;
  for (let i = 0; i <= 128; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke();
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
  return tex(c, [40, 2]);
}

/** Çizgili tente */
export function awningTexture(a: string, b: string): THREE.CanvasTexture {
  // Şerit kenarları büyütülünce bulanmasın diye yatayda yüksek çözünürlük
  const [c, g] = canvas(1024, 64);
  const n = 8;
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? b : a;
    g.fillRect((i * 1024) / n, 0, 1024 / n + 1, 64);
  }
  // kumaş dokusu ve ön kenar gölgesi
  for (let x = 0; x < 1024; x += 4) {
    g.fillStyle = 'rgba(0,0,0,0.035)';
    g.fillRect(x, 0, 1, 64);
  }
  g.fillStyle = 'rgba(0,0,0,0.12)';
  g.fillRect(0, 56, 1024, 8);
  return tex(c);
}

/** Tabela: metin + çerçeve */
export function signTexture(text: string, bg: string, fg = '#fff8e7', w = 768, h = 192): THREE.CanvasTexture {
  const [c, g] = canvas(w, h);
  g.fillStyle = bg;
  const u = h / 128; // çerçeve ölçüleri doku boyutuyla birlikte büyür
  roundRect(g, 0, 0, w, h, 22 * u);
  g.fill();
  g.strokeStyle = 'rgba(255,240,200,0.9)';
  g.lineWidth = 8 * u;
  roundRect(g, 8 * u, 8 * u, w - 16 * u, h - 16 * u, 16 * u);
  g.stroke();
  let size = h * 0.62;
  g.font = `800 ${size}px ${FONT}`;
  while (g.measureText(text).width > w * 0.86 && size > 10) {
    size -= 2;
    g.font = `800 ${size}px ${FONT}`;
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.fillText(text, w / 2 + 3, h / 2 + 6);
  g.fillStyle = fg;
  g.fillText(text, w / 2, h / 2 + 3);
  return tex(c);
}

/** Yumuşak ışık halkası (sahte ışık havuzu) */
export function glowTexture(color = '#ffcf7a'): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, color);
  gr.addColorStop(0.4, color + '88');
  gr.addColorStop(1, color + '00');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return tex(c);
}

export function shadowBlobTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(64, 64);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(0,0,0,0.45)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return tex(c);
}

export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
