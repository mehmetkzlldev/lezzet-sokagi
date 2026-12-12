// Hazır 3D modeller (KayKit, CC0): scripts/pack-models.mjs ile üretilen ikili paketi yükler.
// Her model tek geometri, her paket tek malzeme paylaşır; böylece sahnede birleştirilip
// birkaç çizim çağrısıyla çizilebilirler.
import * as THREE from 'three';
import indexJson from '../assets/kit.json';
import binUrl from '../assets/kit.bin?url';
import cityTex from '../assets/kit-city.png?url';
import restaurantTex from '../assets/kit-restaurant.png?url';
import furnitureTex from '../assets/kit-furniture.png?url';
import medievalTex from '../assets/kit-medieval.png?url';
import halloweenTex from '../assets/kit-halloween.png?url';

interface ModelEntry { pack: string; v: [number, number]; i: [number, number]; min: number[]; max: number[] }
interface KitIndex { stride: number; vertexCount: number; models: Record<string, ModelEntry> }

const INDEX = indexJson as unknown as KitIndex;
const TEX_URL: Record<string, string> = { city: cityTex, restaurant: restaurantTex, furniture: furnitureTex, medieval: medievalTex, halloween: halloweenTex };

/** Gölge düşüren büyük parçalar */
const SHADOW_CASTERS = /^(building|kitchen|stove|oven|chair|table|bench|streetlight|bush|dumpster|firehydrant|lamp|cactus|box|tree|tent|barrel|post_|lantern_standing|wheelbarrow|pumpkin_orange$|pumpkin_yellow$)/;

const geometries = new Map<string, THREE.BufferGeometry>();
const materials = new Map<string, THREE.MeshStandardMaterial>();
let ready = false;

async function readBinary(url: string): Promise<ArrayBuffer> {
  if (url.startsWith('data:')) {
    // tek dosyalık derlemede paket satır içine gömülür; ağ isteği yapmadan çöz
    const b64 = url.slice(url.indexOf(',') + 1);
    const raw = atob(b64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out.buffer;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`model paketi yüklenemedi (${res.status})`);
  return res.arrayBuffer();
}

function loadTexture(url: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const t = new THREE.Texture(img);
      t.colorSpace = THREE.SRGBColorSpace;
      t.flipY = false; // glTF doku koordinatı düzeni
      // renk paleti dokusu: küçültme haritası komşu renkleri karıştırır, kapalı tutulur
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      resolve(t);
    };
    img.onerror = () => reject(new Error('model dokusu yüklenemedi'));
    img.src = url;
  });
}

/** Oyun başlamadan bir kez çağrılır. */
/** Gece pencere ışığı (0..1). World her karede günceller. */
export const windowGlow = { value: 0 };

/** Şehir dokusunda cam karosu: u < 0.25, v > 0.75. Bu karoyu kullanan üçgenler pencere camıdır.
 *  Birbirine bağlı cam üçgenleri tek pencere sayılır ve köşelerine aynı rastgele değer yazılır;
 *  böylece gölgelendirici her pencereyi ayrı ayrı yakıp söndürebilir. Cam olmayan köşeler 0 alır. */
function windowIds(uv: Float32Array, idx: Uint16Array, n: number, name: string): Float32Array {
  const out = new Float32Array(n);
  const parent = new Int32Array(n).fill(-1);
  const find = (a: number): number => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
  const glass = (v: number) => uv[v * 2] < 0.25 && uv[v * 2 + 1] > 0.75;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2];
    if (!glass(a) || !glass(b) || !glass(c)) continue;
    for (const v of [a, b, c]) if (parent[v] < 0) parent[v] = v;
    parent[find(b)] = find(a);
    parent[find(c)] = find(a);
  }
  let seed = 0;
  for (let k = 0; k < name.length; k++) seed = (seed * 31 + name.charCodeAt(k)) >>> 0;
  for (let v = 0; v < n; v++) {
    if (parent[v] < 0) continue;
    const r = Math.imul(find(v) + 1 + seed, 2654435761) >>> 0;
    out[v] = 0.05 + (r / 4294967296) * 0.95;
  }
  return out;
}

/** Şehir malzemesine gece yanan pencereleri ekler (tek malzeme, ek çizim yok) */
function litWindows(mt: THREE.MeshStandardMaterial) {
  mt.onBeforeCompile = (sh) => {
    sh.uniforms.uWinGlow = windowGlow;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aWin;\nvarying float vWin;\nvarying vec3 vWinPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWin = aWin;\nvWinPos = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uWinGlow;\nvarying float vWin;\nvarying vec3 vWinPos;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (vWin > 0.01 && uWinGlow > 0.001) {
          // bina başına farklı desen: ön sıra ve arka sıra yarım aralık kaydırılmış dizilir
          float bx = floor((vWinPos.x + (vWinPos.z < -7.0 ? 0.0 : 3.5)) / 7.0);
          float r = fract(vWin * 7.31 + bx * 0.618);
          float lit = step(r, 0.58);
          vec3 warm = mix(vec3(1.0, 0.72, 0.36), vec3(1.0, 0.9, 0.68), fract(r * 9.7));
          totalEmissiveRadiance += warm * lit * uWinGlow * (0.5 + 0.3 * fract(r * 5.3));
        }`);
  };
}

export async function loadKit(): Promise<void> {
  if (ready) return;
  const [buf, ...textures] = await Promise.all([readBinary(binUrl), ...Object.values(TEX_URL).map(loadTexture)]);
  Object.keys(TEX_URL).forEach((pack, k) => {
    const mt = new THREE.MeshStandardMaterial({ map: textures[k], roughness: 0.62, metalness: 0 });
    mt.userData.shared = true; // sahne temizliğinde bırakılmaz
    if (pack === 'city') litWindows(mt);
    materials.set(pack, mt);
  });
  const stride = INDEX.stride;
  const dv = new DataView(buf);
  const indexBase = INDEX.vertexCount * stride;
  for (const [name, m] of Object.entries(INDEX.models)) {
    const [v0, n] = m.v;
    const pos = new Float32Array(n * 3);
    const nor = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const o = (v0 + i) * stride;
      pos[i * 3] = dv.getFloat32(o, true);
      pos[i * 3 + 1] = dv.getFloat32(o + 4, true);
      pos[i * 3 + 2] = dv.getFloat32(o + 8, true);
      nor[i * 3] = dv.getInt8(o + 12) / 127;
      nor[i * 3 + 1] = dv.getInt8(o + 13) / 127;
      nor[i * 3 + 2] = dv.getInt8(o + 14) / 127;
      uv[i * 2] = dv.getUint16(o + 16, true) / 65535;
      uv[i * 2 + 1] = dv.getUint16(o + 18, true) / 65535;
    }
    const idx = new Uint16Array(m.i[1]);
    for (let i = 0; i < idx.length; i++) idx[i] = dv.getUint16(indexBase + (m.i[0] + i) * 2, true);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    if (m.pack === 'city') g.setAttribute('aWin', new THREE.BufferAttribute(windowIds(uv, idx, n, name), 1));
    g.userData.shared = true;
    geometries.set(name, g);
  }
  ready = true;
}

export function kitReady(): boolean {
  return ready;
}

export function kitMaterial(pack: 'city' | 'restaurant' | 'furniture' | 'medieval' | 'halloween'): THREE.MeshStandardMaterial {
  return materials.get(pack)!;
}

/** Modelin özgün ölçülerindeki boyutu (genişlik, yükseklik, derinlik) */
export function kitSize(name: string): [number, number, number] {
  const m = INDEX.models[name];
  return [m.max[0] - m.min[0], m.max[1] - m.min[1], m.max[2] - m.min[2]];
}

/** Hazır modelden bir örnek. Geometri ve malzeme paylaşılır; `scale` tek sayı ya da eksen başına olabilir. */
export function kit(name: string, scale: number | [number, number, number] = 1, x = 0, y = 0, z = 0, rotY = 0): THREE.Mesh {
  const g = geometries.get(name);
  const m = INDEX.models[name];
  if (!g || !m) throw new Error(`model yok: ${name}`);
  const mesh = new THREE.Mesh(g, materials.get(m.pack)!);
  if (typeof scale === 'number') mesh.scale.setScalar(scale);
  else mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  // küçük eşyalar (yiyecek, kap kacak, kasa) gölge düşürmez: gölge geçişinin yükü yarıya iner
  mesh.castShadow = SHADOW_CASTERS.test(name);
  mesh.receiveShadow = true;
  return mesh;
}
