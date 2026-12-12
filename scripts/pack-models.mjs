// assets/kaykit altındaki glTF modellerini oyunun okuduğu tek ikili pakete dönüştürür.
//   node scripts/pack-models.mjs
// Çıktı: src/assets/kit.bin (köşe verisi) + src/assets/kit.json (dizin) + src/assets/kit-<paket>.png (renk dokusu)
// Biçim (köşe başına 20 bayt): konum Float32×3 · normal Int8×3 + 1 boş bayt · doku koordinatı Uint16×2 (0..1 → 0..65535)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'assets/kaykit');
const OUT = path.join(ROOT, 'src/assets');
const TYPES = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const COMPS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

function accessor(j, bufs, idx) {
  const a = j.accessors[idx];
  const bv = j.bufferViews[a.bufferView];
  const T = TYPES[a.componentType];
  const n = COMPS[a.type];
  const buf = bufs[bv.buffer];
  const off = (bv.byteOffset || 0) + (a.byteOffset || 0);
  const stride = bv.byteStride || T.BYTES_PER_ELEMENT * n;
  const out = new (a.componentType === 5126 ? Float32Array : Float64Array)(a.count * n);
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const read = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType];
  for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = dv[read](off + i * stride + k * T.BYTES_PER_ELEMENT, true);
  return { data: out, count: a.count, n };
}

// 4×4 matris yardımcıları (düğüm dönüşümleri için)
function mul(a, b) { const o = new Array(16).fill(0); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }
function trs(node) {
  if (node.matrix) return node.matrix;
  const [x, y, z, w] = node.rotation || [0, 0, 0, 1];
  const [sx, sy, sz] = node.scale || [1, 1, 1];
  const [tx, ty, tz] = node.translation || [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1,
  ];
}
const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

const index = { version: 1, stride: 20, packs: {}, models: {} };
const vChunks = [];
const iChunks = [];
let vOff = 0;
let iOff = 0;
let totalTris = 0;

for (const pack of fs.readdirSync(SRC).sort()) {
  const dir = path.join(SRC, pack);
  if (!fs.statSync(dir).isDirectory()) continue;
  const png = fs.readdirSync(dir).find((f) => f.endsWith('.png'));
  fs.copyFileSync(path.join(dir, png), path.join(OUT, `kit-${pack}.png`));
  index.packs[pack] = { texture: `kit-${pack}.png` };
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.gltf')).sort()) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const bufs = j.buffers.map((b) => fs.readFileSync(path.join(dir, b.uri)));
    const pos = [], nor = [], uv = [], idx = [];
    const visit = (ni, parent) => {
      const node = j.nodes[ni];
      const m = mul(parent, trs(node));
      if (node.mesh !== undefined) {
        for (const p of j.meshes[node.mesh].primitives) {
          const P = accessor(j, bufs, p.attributes.POSITION);
          const N = accessor(j, bufs, p.attributes.NORMAL);
          const U = p.attributes.TEXCOORD_0 !== undefined ? accessor(j, bufs, p.attributes.TEXCOORD_0) : null;
          const base = pos.length / 3;
          for (let i = 0; i < P.count; i++) {
            const x = P.data[i * 3], y = P.data[i * 3 + 1], z = P.data[i * 3 + 2];
            pos.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
            const nx = N.data[i * 3], ny = N.data[i * 3 + 1], nz = N.data[i * 3 + 2];
            let ax = m[0] * nx + m[4] * ny + m[8] * nz, ay = m[1] * nx + m[5] * ny + m[9] * nz, az = m[2] * nx + m[6] * ny + m[10] * nz;
            const l = Math.hypot(ax, ay, az) || 1;
            nor.push(ax / l, ay / l, az / l);
            uv.push(U ? U.data[i * 2] : 0, U ? U.data[i * 2 + 1] : 0);
          }
          if (p.indices !== undefined) { const X = accessor(j, bufs, p.indices); for (let i = 0; i < X.count; i++) idx.push(base + X.data[i]); }
          else for (let i = 0; i < P.count; i++) idx.push(base + i);
        }
      }
      for (const c of node.children || []) visit(c, m);
    };
    for (const r of j.scenes[j.scene || 0].nodes) visit(r, I);
    const n = pos.length / 3;
    if (n > 65535) throw new Error(`${f}: 65535'ten fazla köşe`);
    const vb = Buffer.alloc(n * 20);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) {
        const v = pos[i * 3 + k];
        vb.writeFloatLE(v, i * 20 + k * 4);
        min[k] = Math.min(min[k], v); max[k] = Math.max(max[k], v);
        vb.writeInt8(Math.max(-127, Math.min(127, Math.round(nor[i * 3 + k] * 127))), i * 20 + 12 + k);
      }
      // renk paleti dokusu: 0..1 dışına taşan UV sarılır
      const u = uv[i * 2] - Math.floor(uv[i * 2]), v = uv[i * 2 + 1] - Math.floor(uv[i * 2 + 1]);
      vb.writeUInt16LE(Math.round(u * 65535), i * 20 + 16);
      vb.writeUInt16LE(Math.round(v * 65535), i * 20 + 18);
    }
    const ib = Buffer.alloc(idx.length * 2);
    idx.forEach((v, k) => ib.writeUInt16LE(v, k * 2));
    const name = f.replace('.gltf', '').replace('_withoutBase', '');
    index.models[name] = { pack, v: [vOff, n], i: [iOff, idx.length], min: min.map((x) => +x.toFixed(4)), max: max.map((x) => +x.toFixed(4)) };
    vChunks.push(vb); iChunks.push(ib);
    vOff += n; iOff += idx.length; totalTris += idx.length / 3;
  }
}
index.vertexCount = vOff;
index.indexCount = iOff;
const bin = Buffer.concat([...vChunks, ...iChunks]);
fs.writeFileSync(path.join(OUT, 'kit.bin'), bin);
fs.writeFileSync(path.join(OUT, 'kit.json'), JSON.stringify(index));
console.log(`${Object.keys(index.models).length} model, ${vOff} köşe, ${totalTris} üçgen, kit.bin ${(bin.length / 1024).toFixed(0)} KB`);
