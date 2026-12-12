// Çizim çağrısı azaltma: hareketsiz parçaları birleştirir.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _inv = new THREE.Matrix4();
const _m = new THREE.Matrix4();

/** Hareketli ya da gizli bir üst öğesi olan parçalar birleştirilmez */
function isDynamic(o: THREE.Object3D, root: THREE.Object3D): boolean {
  let p: THREE.Object3D | null = o;
  while (p && p !== root) {
    if (p.userData.dynamic || !p.visible) return true;
    p = p.parent;
  }
  return false;
}

function collect(root: THREE.Object3D, accept: (m: THREE.Mesh) => boolean): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh) return;
    if (Array.isArray(m.material)) return;
    if (isDynamic(m, root)) return;
    if (!m.visible) return;
    if (!accept(m)) return;
    out.push(m);
  });
  return out;
}

function prepGeo(m: THREE.Mesh, root: THREE.Object3D, keepColor = false): THREE.BufferGeometry {
  let g = m.geometry.clone();
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv' && k !== 'aWin' && !(keepColor && k === 'color')) g.deleteAttribute(k);
  if (!g.attributes.uv) {
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  }
  _m.multiplyMatrices(_inv, m.matrixWorld);
  g.applyMatrix4(_m);
  return g;
}

/** Aynı malzemeyi kullanan hareketsiz parçaları birleştirir (dokular korunur). */
export function mergeStatic(root: THREE.Object3D, shadow = true): number {
  root.updateMatrixWorld(true);
  _inv.copy(root.matrixWorld).invert();
  // Aynı malzemeyi paylaşan her şey birleştirilebilir (eklemeli ışık havuzları dahil)
  const meshes = collect(root, () => true);
  // Aynı malzeme içinde gölge düşürenlerle düşürmeyenler ayrı birleştirilir
  const byMat = new Map<string, THREE.Mesh[]>();
  for (const m of meshes) {
    const k = `${(m.material as THREE.Material).uuid}|${m.castShadow ? 1 : 0}`;
    if (!byMat.has(k)) byMat.set(k, []);
    byMat.get(k)!.push(m);
  }
  let saved = 0;
  for (const list of byMat.values()) {
    if (list.length < 2) continue;
    const mt = list[0].material as THREE.Material;
    const geos = list.map((m) => prepGeo(m, root));
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const anyShadow = list.some((m) => m.castShadow);
    for (const m of list) m.parent?.remove(m);
    const mm = new THREE.Mesh(merged, mt);
    mm.castShadow = shadow && anyShadow && !(mt as THREE.MeshBasicMaterial).isMeshBasicMaterial;
    mm.receiveShadow = true;
    root.add(mm);
    saved += list.length - 1;
  }
  return saved;
}

let coloredMat: THREE.MeshStandardMaterial | null = null;
export function vertexColorMaterial(): THREE.MeshStandardMaterial {
  if (!coloredMat) coloredMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: false, roughness: 0.78 });
  return coloredMat;
}

/** Tüm hareketsiz parçaları tek, köşe renkli bir modele çevirir (insanlar, kediler). */
export function mergeColored(root: THREE.Object3D, shadow = true, plainOnly = false): void {
  root.updateMatrixWorld(true);
  _inv.copy(root.matrixWorld).invert();
  const meshes = collect(root, (m) => {
    const mt = m.material as THREE.MeshStandardMaterial;
    if (!mt.isMeshStandardMaterial || mt.map || mt.transparent) return false;
    if (plainOnly && (mt.metalness > 0.05 || mt.emissive.getHex() !== 0) && !mt.vertexColors) return false;
    return true;
  });
  if (meshes.length < 2) return;
  const geos = meshes.map((m) => {
    const g = prepGeo(m, root, true);
    if (g.attributes.color) return g;
    const c = (m.material as THREE.MeshStandardMaterial).color;
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return g;
  });
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  if (!merged) return;
  for (const m of meshes) m.parent?.remove(m);
  const mm = new THREE.Mesh(merged, vertexColorMaterial());
  mm.castShadow = shadow;
  mm.receiveShadow = true;
  mm.userData.merged = true;
  root.add(mm);
}

/** Birleştirilmiş, artık kullanılmayan geometriyi bırak */
export function disposeMerged(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.userData.merged) m.geometry.dispose();
  });
}

/** Sahneden çıkarılan bir alt ağacın kendine ait geometri ve dokularını bırakır.
 *  Paylaşılan (önbellekli, dokusuz) malzemelere dokunmaz. */
export function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh && !(o as THREE.Sprite).isSprite && !(o as THREE.Points).isPoints) return;
    if (m.geometry && !(o as THREE.Sprite).isSprite && !m.geometry.userData.shared) m.geometry.dispose();
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mt of mats) {
      const sm = mt as THREE.MeshStandardMaterial;
      if (sm && sm.map && !sm.userData.shared) {
        sm.map.dispose();
        sm.dispose();
      }
    }
  });
}
