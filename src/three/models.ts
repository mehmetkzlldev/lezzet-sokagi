// Düşük poligonlu, tamamen koddan üretilen 3D modeller.
import * as THREE from 'three';
import { SHOPS, type Lang } from '../game/data.ts';
import { awningTexture, glowTexture, signTexture, FONT } from './textures.ts';
import { mergeStatic, mergeColored } from './merge.ts';
import { shopIcon } from '../ui/icons.ts';
import { kit, kitMaterial } from './kit.ts';
import { MENU } from '../game/data.ts';

const matCache = new Map<string, THREE.MeshStandardMaterial>();

export function mat(color: number | string, opts: { rough?: number; metal?: number; emissive?: number | string; ei?: number; flat?: boolean; transparent?: boolean; opacity?: number } = {}): THREE.MeshStandardMaterial {
  const key = JSON.stringify([color, opts]);
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color as THREE.ColorRepresentation),
      roughness: opts.rough ?? 0.82,
      metalness: opts.metal ?? 0,
      flatShading: opts.flat ?? true,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
    });
    if (opts.emissive !== undefined) {
      m.emissive = new THREE.Color(opts.emissive as THREE.ColorRepresentation);
      m.emissiveIntensity = opts.ei ?? 1;
    }
    matCache.set(key, m);
  }
  return m;
}

function mesh(geo: THREE.BufferGeometry, m: THREE.Material, shadow = true): THREE.Mesh {
  const me = new THREE.Mesh(geo, m);
  me.castShadow = shadow;
  me.receiveShadow = true;
  return me;
}

export function box(w: number, h: number, d: number, color: number | string, o: Parameters<typeof mat>[1] = {}): THREE.Mesh {
  return mesh(new THREE.BoxGeometry(w, h, d), mat(color, o));
}

/** 8 ve üzeri kenarlı silindirler pürüzsüz gölgelenir (yuvarlak görünür); daha az kenarlılar köşeli kalır. */
export function cyl(rt: number, rb: number, h: number, color: number | string, seg = 8, o: Parameters<typeof mat>[1] = {}): THREE.Mesh {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, seg >= 8 ? { flat: false, ...o } : o));
}

export function sphere(r: number, color: number | string, seg = 8, o: Parameters<typeof mat>[1] = {}): THREE.Mesh {
  return mesh(new THREE.SphereGeometry(r, seg, Math.max(4, Math.floor(seg * 0.75))), mat(color, { flat: false, ...o }));
}

function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T {
  o.position.set(x, y, z);
  return o;
}

/** Gece parlayan malzemeler (gece miktarına göre güncellenir) */
export const nightMaterials: { m: THREE.MeshStandardMaterial; day: number; night: number }[] = [];
export function nightMat(m: THREE.MeshStandardMaterial, day: number, night: number) {
  const e = { m, day, night };
  m.userData.night = e;
  nightMaterials.push(e);
  return m;
}

const BULB_GEO = new THREE.SphereGeometry(0.075, 8, 6);
let _bulbMat: THREE.MeshStandardMaterial | null = null;
/** Tezgâh ampulleri: tek ortak malzeme, gece parlar */
function bulbMaterial(): THREE.MeshStandardMaterial {
  if (!_bulbMat) _bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3c8, emissive: 0xffb84d, emissiveIntensity: 0.5, roughness: 0.4 });
  if (!nightMaterials.some((n) => n.m === _bulbMat)) nightMat(_bulbMat, 0.45, 3.2);
  return _bulbMat;
}
let _contactMat: THREE.MeshBasicMaterial | null = null;
function contactMaterial(): THREE.MeshBasicMaterial {
  if (!_contactMat) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 32;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(32, 16, 2, 32, 16, 30);
    gr.addColorStop(0, 'rgba(20,12,30,0.5)');
    gr.addColorStop(1, 'rgba(20,12,30,0)');
    g.fillStyle = gr;
    g.setTransform(1, 0, 0, 0.5, 0, 8);
    g.fillRect(0, -16, 64, 64);
    _contactMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false });
  }
  return _contactMat;
}

export const SHOP_W = 5.4;
export const SPACING = 7;

export interface ShopModel {
  group: THREE.Group;
  workers: THREE.Group[];
  anim: (t: number, dt: number) => void;
  signMat: THREE.MeshStandardMaterial;
  glow: THREE.Mesh;
}

const WOOD_D = 0x6e4a2c;
const BRASS = 0xc9a23a;
const COPPER = 0xb8683a;

export function buildShop(i: number, lang: Lang, recipes = 3): ShopModel {
  const d = SHOPS[i];
  const g = new THREE.Group();
  g.userData.shopIndex = i;

  // zemin platformu
  g.add(at(box(SHOP_W, 0.25, 3.3, 0xb9a38a), 0, 0.125, -1.65));
  // tente direkleri
  for (const sx of [-1, 1]) {
    g.add(at(cyl(0.1, 0.1, 3.1, WOOD_D, 8), sx * (SHOP_W / 2 - 0.15), 1.7, -3.0));
    g.add(at(cyl(0.1, 0.1, 2.6, WOOD_D, 8), sx * (SHOP_W / 2 - 0.15), 1.45, 0.25));
  }
  // ön tezgâh: iki hazır mutfak tezgâhı yan yana (çekmeceler müşteriye bakar)
  const CS: [number, number, number] = [1.12, 1.1, 0.46];
  g.add(kit(i % 2 ? 'kitchencounter_straight_B' : 'kitchencounter_straight_A', CS, -1.12, 0.25, -0.35));
  g.add(kit(i % 2 ? 'kitchencounter_straight_A' : 'kitchencounter_straight_B', CS, 1.12, 0.25, -0.35));
  // arka hazırlık masası ve üstündekiler
  g.add(kit('kitchentable_A_large', [1.3, 1.0, 0.4], 0, 0.25, -2.6));
  g.add(kit('jar_A_large', 0.55, -1.5, 1.25, -2.6));
  g.add(kit('jar_B_medium', 0.55, -1.1, 1.25, -2.55));
  g.add(kit('jar_A_medium', 0.55, -0.7, 1.25, -2.65));
  g.add(kit('papertowel', 0.5, 1.55, 1.25, -2.6));

  // tente
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(SHOP_W + 0.4, 3.9), new THREE.MeshStandardMaterial({ map: awningTexture(d.awning[0], d.awning[1]), side: THREE.DoubleSide, roughness: 0.9 }));
  aw.castShadow = true;
  aw.receiveShadow = true;
  aw.position.set(0, 3.0, -1.35);
  aw.rotation.x = -Math.PI / 2 + 0.2;
  g.add(aw);
  // tente saçağı (dilimli, aşağı sarkan)
  const scallop = new THREE.CircleGeometry(0.33, 12, Math.PI, Math.PI);
  for (let k = 0; k < 9; k++) {
    const v = new THREE.Mesh(scallop, new THREE.MeshStandardMaterial({ color: new THREE.Color(k % 2 ? d.awning[1] : d.awning[0]), side: THREE.DoubleSide, roughness: 0.9 }));
    v.position.set(-SHOP_W / 2 - 0.1 + 0.34 + k * ((SHOP_W + 0.2 - 0.68) / 8), 2.6, 0.56);
    v.rotation.x = -0.15;
    v.castShadow = true;
    g.add(v);
  }
  const rail = box(SHOP_W + 0.3, 0.08, 0.08, d.awning[0]);
  rail.position.set(0, 2.62, 0.55);
  g.add(rail);

  // tabela
  const stex = signTexture(d.name[lang].toLocaleUpperCase(lang === 'tr' ? 'tr-TR' : 'en-US'), '#' + new THREE.Color(d.awning[0]).multiplyScalar(0.8).getHexString());
  const signMat = new THREE.MeshStandardMaterial({ map: stex, emissiveMap: stex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.05, roughness: 0.6 });
  const sign = new THREE.Group();
  sign.add(box(4.4, 1.1, 0.12, WOOD_D));
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), signMat);
  signFace.position.z = 0.062;
  sign.add(signFace);
  sign.position.set(0, 3.95, 0.25);
  sign.rotation.x = -0.12;
  g.add(sign);

  // ışık havuzu (gece)
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshBasicMaterial({ map: glowTexture('#ffcf7a'), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending }));
  glow.rotation.x = -Math.PI / 2;
  glow.position.set(0, 0.03, 1.4);
  g.add(glow);

  // tente altı ampul dizisi
  for (let k = 0; k < 8; k++) {
    const bx = -SHOP_W / 2 + 0.35 + k * ((SHOP_W - 0.7) / 7);
    const by = 2.42 - Math.sin((k / 7) * Math.PI) * 0.12;
    const bulb = new THREE.Mesh(BULB_GEO, bulbMaterial());
    bulb.position.set(bx, by, 0.5);
    bulb.castShadow = false;
    g.add(bulb);
  }
  const wire = box(SHOP_W - 0.5, 0.015, 0.015, 0x222222);
  wire.position.set(0, 2.5, 0.5);
  wire.castShadow = false;
  g.add(wire);
  // yan kasalar: dükkâna göre dolu hazır kasalar
  const crates = SHOP_CRATES[d.id] ?? ['crate_tomatoes', 'crate_onions'];
  g.add(kit(crates[0], 0.36, -SHOP_W / 2 + 0.25, 0.25, 0.75, 0.2));
  g.add(kit(crates[1], 0.36, -SHOP_W / 2 + 0.2, 0.25 + 0.3, 0.72, -0.15));
  // fıçı ve çuvallar (tezgâhın sağında)
  g.add(kit('barrel', 3.4, SHOP_W / 2 - 0.2, 0.25, -1.9, i));
  g.add(kit('sack', 4.2, SHOP_W / 2 - 0.25, 0.25, -1.15, 0.6 + i));
  // zemine oturma gölgesi
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(SHOP_W + 1.6, 2.6), contactMaterial());
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0, 0.262, 0.35);
  contact.renderOrder = 2;
  g.add(contact);

  const anim = addProducts(d.id, g);

  // çalışanlar
  const workers: THREE.Group[] = [];
  for (let k = 0; k < 3; k++) {
    const p = buildPerson({ apron: true, seed: i * 7 + k, rigid: true });
    p.group.position.set(-1.4 + k * 1.4, 0.25, -1.45);
    p.group.visible = false;
    p.group.userData.dynamic = true;
    p.group.traverse((c) => { c.castShadow = false; });
    g.add(p.group);
    workers.push(p.group);
  }
  mergeColored(g, true, true);
  mergeStatic(g);
  // menü panosu (kaldırımda, kameraya dönük)
  const menu = buildMenuBoard(d.id, shopIcon(i), lang, recipes);
  menu.position.set(2.4, 0.1, 0.95);
  menu.rotation.y = -0.45;
  g.add(menu);

  return { group: g, workers, anim, signMat, glow };
}

/** Her dükkânın yanındaki iki kasa */
const SHOP_CRATES: Record<string, [string, string]> = {
  simit: ['crate_buns', 'crate_buns'],
  cay: ['crate', 'crate_carrots'],
  misir: ['crate_potatoes', 'crate_carrots'],
  midye: ['crate_onions', 'crate_lettuce'],
  doner: ['crate_tomatoes', 'crate_lettuce'],
  lahmacun: ['crate_tomatoes', 'crate_onions'],
  kumpir: ['crate_potatoes', 'crate_cheese'],
  kunefe: ['crate_cheese', 'crate'],
  balik: ['crate_lettuce', 'crate_onions'],
  kokorec: ['crate_buns', 'crate_tomatoes'],
  baklava: ['crate', 'crate_cheese'],
  tursu: ['crate_carrots', 'crate_lettuce'],
  dondurma: ['crate', 'crate_cheese'],
  waffle: ['crate_buns', 'crate'],
};

/** Tezgâh üstü: hazır modeller (tabak, tencere, ocak, kasa) + o yemeğe özgü, elde modellenmiş parçalar */
function addProducts(id: string, g: THREE.Group): (t: number, dt: number) => void {
  const top = 1.36;
  const anims: ((t: number, dt: number) => void)[] = [];
  if (id === 'simit') {
    const ring = new THREE.TorusGeometry(0.2, 0.075, 8, 16);
    const m = mat(0xc77c34, { flat: false });
    // tepsi üstünde üst üste simitler
    g.add(kit('cuttingboard', [1.5, 0.6, 1.0], -0.9, top - 0.01, -0.35));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) {
      const sm = mesh(ring, m);
      sm.rotation.x = Math.PI / 2;
      sm.position.set(-1.6 + k * 0.46 + r * 0.23, top + 0.14 + r * 0.14, -0.35);
      g.add(sm);
    }
    g.add(kit('crate_buns', 0.42, 1.1, top, -0.35, 0.1));
    g.add(kit('plate', 0.6, 0.15, top, -0.3));
    g.add(kit('food_ingredient_bun', 0.5, 0.15, top + 0.04, -0.3));
  } else if (id === 'cay') {
    const sam = new THREE.Group();
    sam.add(at(cyl(0.38, 0.45, 0.9, BRASS, 14, { metal: 0.7, rough: 0.35 }), 0, 0.45, 0));
    sam.add(at(sphere(0.32, BRASS, 12, { metal: 0.7, rough: 0.35 }), 0, 1.0, 0));
    sam.add(at(cyl(0.16, 0.12, 0.28, 0xf1e6d2, 10), 0, 1.38, 0));
    sam.add(at(cyl(0.2, 0.2, 0.12, BRASS, 10, { metal: 0.7, rough: 0.35 }), 0, 0.05, 0));
    sam.position.set(1.3, top, -0.45);
    g.add(sam);
    const glassGeo = new THREE.LatheGeometry([new THREE.Vector2(0.05, 0), new THREE.Vector2(0.09, 0.08), new THREE.Vector2(0.06, 0.16), new THREE.Vector2(0.1, 0.27), new THREE.Vector2(0.1, 0.28)], 12);
    const tea = new THREE.MeshStandardMaterial({ color: 0xb33a12, transparent: true, opacity: 0.85, roughness: 0.2 });
    for (let k = 0; k < 6; k++) {
      const gl = mesh(glassGeo, tea, false);
      gl.position.set(-1.9 + k * 0.42, top + 0.05, -0.35 + (k % 2) * 0.2);
      g.add(gl);
      g.add(kit('plate_small', 0.36, -1.9 + k * 0.42, top, -0.35 + (k % 2) * 0.2));
    }
    // kaldırımda tabureler ve sehpa
    g.add(kit('chair_stool_wood', 0.95, -1.7, 0.1, 1.45));
    g.add(kit('table_small', [0.7, 0.62, 0.7], -0.6, 0.1, 1.5));
    g.add(kit('chair_stool_wood', 0.95, 0.5, 0.1, 1.45));
    const steam = buildSteam();
    steam.position.set(1.3, top + 1.6, -0.45);
    g.add(steam);
    anims.push((t) => animSteam(steam, t));
  } else if (id === 'misir') {
    // köz ızgara (hazır ocak) ve haşlama kazanı
    g.add(kit('stove_single', [0.75, 0.42, 0.36], -1.1, top - 0.02, -0.38));
    const cob = new THREE.CapsuleGeometry(0.09, 0.42, 4, 10);
    const yellow = mat(0xf4c430, { flat: false });
    for (let k = 0; k < 6; k++) {
      const c = mesh(cob, yellow);
      c.rotation.z = Math.PI / 2;
      c.rotation.y = 0.3;
      c.position.set(-1.75 + k * 0.26, top + 0.56, -0.38 + (k % 2 ? 0.1 : -0.1));
      g.add(c);
    }
    g.add(kit('pot_large', 0.5, 0.75, top, -0.38));
    for (let k = 0; k < 4; k++) {
      const c = mesh(cob, yellow);
      c.rotation.z = 0.5 + k * 0.5;
      c.position.set(0.6 + k * 0.1, top + 0.36, -0.42 + (k % 2) * 0.12);
      g.add(c);
    }
    const husk = mat(0x9ac25a, { flat: false });
    for (let k = 0; k < 3; k++) {
      const c = mesh(cob, husk);
      c.rotation.z = Math.PI / 2 + 0.2;
      c.position.set(1.75, top + 0.1 + k * 0.17, -0.4);
      g.add(c);
    }
    const smoke = buildSteam(0xbbbbbb);
    smoke.position.set(-1.1, top + 1.3, -0.38);
    g.add(smoke);
    anims.push((t) => animSteam(smoke, t * 0.8));
  } else if (id === 'midye') {
    // büyük servis tabağında midye dolma, yanında limon kâsesi
    g.add(kit('plate', 2.1, -0.6, top, -0.38));
    const shell = new THREE.SphereGeometry(0.12, 10, 6);
    shell.scale(1.4, 0.55, 0.8);
    const dark = mat(0x1b1d2a, { flat: false, rough: 0.35 });
    const rice = mat(0xe8912f, { flat: false });
    for (let k = 0; k < 24; k++) {
      const a = k * 2.4;
      const r = 0.18 + (k % 5) * 0.15;
      const sh = mesh(shell, k % 3 ? dark : rice);
      sh.position.set(-0.6 + Math.cos(a) * r, top + 0.18, -0.38 + Math.sin(a) * r * 0.85);
      sh.rotation.y = a;
      g.add(sh);
    }
    g.add(kit('bowl', 0.75, 1.25, top, -0.38));
    for (let k = 0; k < 5; k++) g.add(at(sphere(0.11, 0xf7dc2f, 10), 1.25 + Math.cos(k * 1.3) * 0.16, top + 0.2 + (k % 2) * 0.08, -0.38 + Math.sin(k * 1.3) * 0.16));
  } else if (id === 'doner') {
    const spit = new THREE.Group();
    spit.add(at(cyl(0.03, 0.03, 1.8, 0x999999, 8, { metal: 0.8 }), 0, 0.9, 0));
    const meat = mesh(new THREE.LatheGeometry([new THREE.Vector2(0.0, 0), new THREE.Vector2(0.42, 0.02), new THREE.Vector2(0.44, 0.25), new THREE.Vector2(0.34, 0.7), new THREE.Vector2(0.24, 1.1), new THREE.Vector2(0.2, 1.2), new THREE.Vector2(0, 1.22)], 14), mat(0x8a4b22, { flat: false, rough: 0.7 }));
    meat.position.y = 0.28;
    spit.add(meat);
    spit.add(at(cyl(0.5, 0.5, 0.06, 0xbfc5cc, 14, { metal: 0.6, rough: 0.3 }), 0, 0.25, 0));
    spit.position.set(-0.9, top, -0.45);
    spit.userData.dynamic = true;
    g.add(spit);
    const heater = box(0.8, 1.3, 0.12, 0xff7a2a, { emissive: 0xff5a10, ei: 0.9 });
    g.add(at(heater, -0.9, top + 0.9, -1.0));
    anims.push((_t, dt) => { meat.rotation.y += dt * 1.2; });
    g.add(kit('cuttingboard', 0.6, 0.55, top, -0.38));
    g.add(kit('knife', 0.5, 0.95, top + 0.09, -0.38, 1.2));
    g.add(kit('plate', 0.62, 1.6, top, -0.38));
    for (let k = 0; k < 3; k++) {
      const w = mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.45, 10), mat(0xf3e1b7, { flat: false }));
      w.rotation.z = Math.PI / 2;
      w.position.set(1.6, top + 0.2 + k * 0.02, -0.52 + k * 0.15);
      g.add(w);
    }
  } else if (id === 'lahmacun') {
    // arkada hazır fırın, önde lahmacun yığını ve yeşillik
    g.add(kit('oven', [0.62, 0.62, 0.42], 1.6, 1.25, -2.62));
    g.add(kit('plate', 0.95, -1.2, top, -0.38));
    for (let k = 0; k < 6; k++) g.add(at(cyl(0.36, 0.36, 0.03, k % 2 ? 0xd8662f : 0xc9552a, 16), -1.2, top + 0.09 + k * 0.035, -0.38));
    g.add(kit('cuttingboard', 0.55, 0.2, top, -0.38));
    g.add(kit('food_ingredient_lettuce', 0.32, 0.05, top + 0.08, -0.4));
    g.add(kit('food_ingredient_tomato', 0.3, 0.45, top + 0.08, -0.35));
    g.add(kit('food_ingredient_onion', 0.3, 1.4, top, -0.4));
    const smoke = buildSteam(0x999999);
    smoke.position.set(1.6, 2.7, -2.6);
    g.add(smoke);
    anims.push((t) => animSteam(smoke, t * 0.6));
  } else if (id === 'kumpir') {
    // fırınlanmış patatesler ve malzeme kâseleri
    for (let k = 0; k < 4; k++) g.add(kit('food_ingredient_potato', 0.55, -1.75 + k * 0.48, top + 0.22, -0.4, k * 0.8));
    const tops = [0xe74c3c, 0x27ae60, 0xf1c40f, 0x8e44ad, 0xe67e22, 0xecf0f1];
    tops.forEach((c, k) => {
      const x = 0.45 + (k % 3) * 0.55;
      const z = -0.58 + Math.floor(k / 3) * 0.42;
      g.add(kit('bowl', 0.48, x, top, z));
      const fill = cyl(0.19, 0.16, 0.06, c, 12);
      fill.position.set(x, top + 0.11, z);
      g.add(fill);
    });
  } else if (id === 'kunefe') {
    // ocak üstünde bakır tavalarda künefe
    g.add(kit('stove_multi', [0.8, 0.3, 0.36], 1.2, top - 0.02, -0.38));
    const pans: [number, number, number][] = [[-1.5, top, -0.38], [-0.55, top, -0.38], [1.2, top + 0.36, -0.38]];
    pans.forEach(([x, y, z]) => {
      g.add(at(cyl(0.42, 0.36, 0.09, COPPER, 18, { metal: 0.75, rough: 0.3 }), x, y + 0.045, z));
      g.add(at(cyl(0.37, 0.37, 0.05, 0xe8922f, 16), x, y + 0.1, z));
      for (let q = 0; q < 7; q++) g.add(at(sphere(0.035, 0x6abf4b, 6), x + Math.cos(q * 0.9) * 0.2, y + 0.135, z + Math.sin(q * 1.9) * 0.2));
    });
    const steam = buildSteam();
    steam.position.set(1.2, top + 1.2, -0.38);
    g.add(steam);
    anims.push((t) => animSteam(steam, t));
  } else if (id === 'balik') {
    // köz ızgarada balıklar, yarım ekmekler ve limon
    g.add(kit('stove_single', [0.8, 0.42, 0.36], -1.15, top - 0.02, -0.38));
    const fish = new THREE.SphereGeometry(0.16, 12, 8);
    fish.scale(1.7, 0.32, 0.7);
    const tail = new THREE.ConeGeometry(0.09, 0.16, 4);
    tail.rotateZ(Math.PI / 2);
    tail.scale(1, 0.3, 1);
    const skin = mat(0x9fb4c4, { flat: false, rough: 0.35, metal: 0.25 });
    const grilled = mat(0xc98a4a, { flat: false });
    for (let k = 0; k < 4; k++) {
      const m2 = k % 2 ? grilled : skin;
      const x = -1.62 + (k % 2) * 0.62 + Math.floor(k / 2) * 0.16;
      const z = -0.52 + Math.floor(k / 2) * 0.28;
      const f = mesh(fish, m2);
      f.position.set(x, top + 0.56, z);
      f.rotation.y = 0.15;
      g.add(f);
      const tl = mesh(tail, m2);
      tl.position.set(x + 0.32, top + 0.56, z - 0.05);
      g.add(tl);
    }
    g.add(kit('cuttingboard', [1.25, 0.6, 0.9], 0.35, top - 0.01, -0.38));
    const loaf = new THREE.CapsuleGeometry(0.13, 0.34, 4, 10);
    const bread = mat(0xe2a85c, { flat: false });
    for (let k = 0; k < 3; k++) {
      const l = mesh(loaf, bread);
      l.rotation.z = Math.PI / 2;
      l.rotation.y = 0.5;
      l.position.set(-0.2 + k * 0.5, top + 0.2, -0.38 + (k % 2) * 0.1);
      g.add(l);
      const leaf = cyl(0.17, 0.17, 0.03, 0x6aa84f, 10);
      leaf.position.set(-0.2 + k * 0.5, top + 0.33, -0.36 + (k % 2) * 0.1);
      g.add(leaf);
    }
    g.add(kit('bowl', 0.7, 1.7, top, -0.38));
    for (let k = 0; k < 5; k++) g.add(at(sphere(0.1, 0xf7dc2f, 10), 1.7 + Math.cos(k * 1.3) * 0.15, top + 0.2 + (k % 2) * 0.07, -0.38 + Math.sin(k * 1.3) * 0.15));
    const smoke = buildSteam(0xbbbbbb);
    smoke.position.set(-1.15, top + 1.3, -0.38);
    g.add(smoke);
    anims.push((t) => animSteam(smoke, t * 0.8));
  } else if (id === 'kokorec') {
    // yatay şişte dönen kokoreç, altında köz
    const trough = box(1.7, 0.22, 0.5, 0x3a3a3a, { metal: 0.5, rough: 0.5 });
    g.add(at(trough, -0.95, top + 0.11, -0.42));
    g.add(at(box(1.55, 0.05, 0.38, 0xff6a1a, { emissive: 0xff4a08, ei: 1.1 }), -0.95, top + 0.24, -0.42));
    for (const x of [-1.82, -0.08]) g.add(at(box(0.07, 0.62, 0.07, 0x555555, { metal: 0.6 }), x, top + 0.31, -0.42));
    const spit = new THREE.Group();
    const rod = cyl(0.025, 0.025, 1.95, 0xaaaaaa, 8, { metal: 0.8 });
    rod.rotation.z = Math.PI / 2;
    spit.add(rod);
    const roll = mesh(new THREE.CapsuleGeometry(0.17, 1.2, 6, 14), mat(0x9a5527, { flat: false, rough: 0.7 }));
    roll.rotation.z = Math.PI / 2;
    spit.add(roll);
    // sarılmış bağırsak şeritleri
    const band = new THREE.TorusGeometry(0.175, 0.022, 6, 14);
    const bandMat = mat(0x7a3b1d, { flat: false });
    for (let k = 0; k < 9; k++) {
      const b = mesh(band, bandMat, false);
      b.rotation.y = Math.PI / 2 + 0.25;
      b.position.x = -0.6 + k * 0.15;
      spit.add(b);
    }
    spit.position.set(-0.95, top + 0.6, -0.42);
    spit.userData.dynamic = true;
    g.add(spit);
    anims.push((_t, dt) => { spit.rotation.x += dt * 1.4; });
    g.add(kit('cuttingboard', 0.62, 0.55, top, -0.38));
    for (let k = 0; k < 9; k++) g.add(at(box(0.07, 0.05, 0.07, k % 3 === 0 ? 0xc0392b : k % 3 === 1 ? 0x9a5527 : 0x5ea14a), 0.36 + (k % 3) * 0.17, top + 0.12, -0.5 + Math.floor(k / 3) * 0.12));
    g.add(kit('knife', 0.5, 1.0, top + 0.09, -0.38, 1.2));
    const loaf = new THREE.CapsuleGeometry(0.13, 0.4, 4, 10);
    const bread = mat(0xe2a85c, { flat: false });
    for (let k = 0; k < 3; k++) {
      const l = mesh(loaf, bread);
      l.rotation.z = Math.PI / 2;
      l.position.set(1.65, top + 0.14 + k * 0.2, -0.4 + (k % 2) * 0.06);
      g.add(l);
    }
    const smoke = buildSteam(0xaaaaaa);
    smoke.position.set(-0.95, top + 1.35, -0.42);
    g.add(smoke);
    anims.push((t) => animSteam(smoke, t * 0.8));
  } else if (id === 'baklava') {
    // bakır tepsilerde baklava dilimleri
    const piece = new THREE.BoxGeometry(0.15, 0.08, 0.15);
    piece.rotateY(Math.PI / 4);
    const gold = mat(0xf2b93a, { flat: false, rough: 0.35 });
    const nut = new THREE.SphereGeometry(0.028, 6, 4);
    const green = mat(0x6abf4b, { flat: false });
    const tray = (x: number, y: number, z: number, r: number, tilt = 0) => {
      const tg = new THREE.Group();
      tg.add(at(cyl(r, r * 0.94, 0.06, COPPER, 20, { metal: 0.75, rough: 0.3 }), 0, 0.03, 0));
      const step = 0.2;
      for (let ix = -3; ix <= 3; ix++) for (let iz = -3; iz <= 3; iz++) {
        const px = (ix + (iz % 2 ? 0.5 : 0)) * step;
        const pz = iz * step * 0.55;
        if (Math.hypot(px, pz) > r - 0.12) continue;
        const pm = mesh(piece, gold, false);
        pm.position.set(px, 0.1, pz);
        tg.add(pm);
        const nm = mesh(nut, green, false);
        nm.position.set(px, 0.15, pz);
        tg.add(nm);
      }
      tg.position.set(x, y, z);
      tg.rotation.x = tilt;
      g.add(tg);
    };
    tray(-1.4, top, -0.38, 0.52);
    tray(-0.2, top, -0.38, 0.52);
    // arkada eğik duran vitrin tepsisi
    g.add(at(box(1.0, 0.5, 0.08, 0x6b4a2f), 1.35, top + 0.25, -0.72));
    tray(1.35, top + 0.22, -0.42, 0.46, 0.55);
    g.add(kit('plate_small', 0.5, 0.6, top, -0.12));
    for (let k = 0; k < 3; k++) {
      const pm = mesh(piece, gold, false);
      pm.position.set(0.52 + k * 0.08, top + 0.1 + k * 0.01, -0.12 + (k % 2) * 0.06);
      g.add(pm);
    }
  } else if (id === 'tursu') {
    // renk renk turşu kavanozları ve turşu suyu bardakları
    const glass = new THREE.MeshStandardMaterial({ color: 0xdff3e0, transparent: true, opacity: 0.38, roughness: 0.08 });
    const jarGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.52, 14);
    const lidGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.07, 14);
    const veg = new THREE.CapsuleGeometry(0.045, 0.2, 3, 8);
    const ball = new THREE.SphereGeometry(0.07, 8, 6);
    const sets: [number, number, boolean][] = [[0x5d9a3a, 0xc0392b, false], [0xd9412f, 0xd9412f, true], [0x8e3a8c, 0x2f7a4f, true], [0xe58a2b, 0xe8c33a, false], [0x74b34a, 0xc0392b, false], [0xe8d76a, 0x8a5a2b, true]];
    sets.forEach(([c, lid, round], k) => {
      const x = -1.85 + k * 0.48;
      const z = -0.5 + (k % 2) * 0.16;
      const inner = mat(c, { flat: false });
      for (let q = 0; q < 6; q++) {
        const v = mesh(round ? ball : veg, inner, false);
        const a = q * 1.05;
        v.position.set(x + Math.cos(a) * 0.09, top + 0.14 + (q % 3) * 0.13, z + Math.sin(a) * 0.09);
        if (!round) v.rotation.z = (q % 2 ? 0.25 : -0.2);
        g.add(v);
      }
      const j = mesh(jarGeo, glass, false);
      j.position.set(x, top + 0.26, z);
      g.add(j);
      const l = mesh(lidGeo, mat(lid, { flat: false, metal: 0.3 }));
      l.position.set(x, top + 0.555, z);
      g.add(l);
    });
    const juice = new THREE.MeshStandardMaterial({ color: 0xe0507a, transparent: true, opacity: 0.85, roughness: 0.15 });
    const cup = new THREE.CylinderGeometry(0.085, 0.07, 0.26, 12);
    for (let k = 0; k < 4; k++) {
      const c = mesh(cup, juice, false);
      c.position.set(1.15 + (k % 2) * 0.3, top + 0.13, -0.55 + Math.floor(k / 2) * 0.28);
      g.add(c);
    }
    g.add(kit('barrel', 3.4, 2.05, top, -0.42));
  } else if (id === 'dondurma') {
    // Maraş usulü: derin kazanlar, uzun kepçe ve külahlar
    const steel = { metal: 0.25, rough: 0.35 };
    const flavors = [0xfff6e8, 0xf7a8c0, 0x7b4a2a, 0x9ad6a3];
    flavors.forEach((c, k) => {
      const x = -1.75 + k * 0.62;
      g.add(at(cyl(0.27, 0.25, 0.34, 0xe6ebef, 16, steel), x, top + 0.17, -0.4));
      const scoop = sphere(0.245, c, 14);
      scoop.scale.y = 0.7;
      scoop.position.set(x, top + 0.34, -0.4);
      g.add(scoop);
    });
    // uzun kepçe: ustanın elinde gibi inip kalkar
    const paddle = new THREE.Group();
    paddle.add(at(cyl(0.025, 0.025, 1.5, 0xc9d1d8, 8, steel), 0, 0.75, 0));
    paddle.add(at(sphere(0.13, 0xfff6e8, 12), 0, 0.02, 0));
    paddle.add(at(cyl(0.045, 0.045, 0.3, 0x6b4a2f, 8), 0, 1.5, 0));
    paddle.position.set(-1.75, top + 0.42, -0.4);
    paddle.rotation.z = -0.25;
    paddle.userData.dynamic = true;
    g.add(paddle);
    anims.push((t) => {
      paddle.position.y = top + 0.5 + Math.abs(Math.sin(t * 2.2)) * 0.28;
      paddle.rotation.z = -0.25 + Math.sin(t * 1.1) * 0.12;
    });
    // külah standı
    const cone = new THREE.ConeGeometry(0.1, 0.3, 10);
    cone.rotateX(Math.PI);
    const wafer = mat(0xe2a85c, { flat: false });
    g.add(at(box(0.95, 0.06, 0.4, 0xf1e6d2), 1.45, top + 0.3, -0.4));
    for (const x of [1.05, 1.85]) g.add(at(box(0.06, 0.3, 0.36, 0xf1e6d2), x, top + 0.15, -0.4));
    const scoops = [0xf7a8c0, 0xfff6e8, 0x9ad6a3, 0x7b4a2a];
    scoops.forEach((c, k) => {
      const x = 1.12 + k * 0.22;
      const cn = mesh(cone, wafer);
      cn.position.set(x, top + 0.42, -0.4);
      g.add(cn);
      g.add(at(sphere(0.105, c, 10), x, top + 0.62, -0.4));
      if (k % 2 === 0) g.add(at(sphere(0.09, scoops[(k + 1) % 4], 10), x, top + 0.77, -0.4));
    });
  } else if (id === 'waffle') {
    // waffle demiri, çikolata çeşmesi ve malzeme kâseleri
    const iron = new THREE.Group();
    iron.add(at(box(0.7, 0.12, 0.6, 0x2d3436, { metal: 0.6, rough: 0.4 }), 0, 0.06, 0));
    iron.add(at(cyl(0.26, 0.26, 0.05, 0xe0a441, 16), 0, 0.15, 0));
    const lidG = new THREE.Group();
    lidG.add(at(box(0.7, 0.1, 0.6, 0x2d3436, { metal: 0.6, rough: 0.4 }), 0, 0, 0.3));
    lidG.add(at(cyl(0.03, 0.03, 0.3, 0x111111, 6), 0, 0.02, 0.66));
    lidG.position.set(0, 0.14, -0.3);
    lidG.rotation.x = -1.05;
    iron.add(lidG);
    iron.position.set(-1.5, top, -0.4);
    g.add(iron);
    // hazır waffle yığını
    g.add(kit('plate', 0.72, -0.62, top, -0.38));
    const disc = new THREE.CylinderGeometry(0.28, 0.28, 0.05, 16);
    const wm = mat(0xe0a441, { flat: false });
    const dent = new THREE.BoxGeometry(0.07, 0.02, 0.07);
    const dm = mat(0xb97a2e, { flat: false });
    for (let k = 0; k < 4; k++) {
      const w = mesh(disc, wm);
      w.position.set(-0.62, top + 0.1 + k * 0.055, -0.38);
      g.add(w);
    }
    for (let ix = -2; ix <= 2; ix++) for (let iz = -2; iz <= 2; iz++) {
      if (Math.hypot(ix, iz) > 2.3) continue;
      const dn = mesh(dent, dm, false);
      dn.position.set(-0.62 + ix * 0.1, top + 0.295, -0.38 + iz * 0.1);
      g.add(dn);
    }
    // çikolata çeşmesi
    const choc = { rough: 0.18, metal: 0.1 };
    const f = new THREE.Group();
    f.add(at(cyl(0.3, 0.26, 0.12, 0xc9d1d8, 16, { metal: 0.7, rough: 0.3 }), 0, 0.06, 0));
    f.add(at(cyl(0.28, 0.28, 0.04, 0x4a2a17, 16, choc), 0, 0.13, 0));
    [[0.21, 0.3], [0.15, 0.5], [0.09, 0.68]].forEach(([r, y]) => {
      f.add(at(mesh(new THREE.ConeGeometry(r, 0.16, 16), mat(0x5a3320, { flat: false, ...choc })), 0, y, 0));
    });
    f.add(at(cyl(0.035, 0.035, 0.7, 0x4a2a17, 8, choc), 0, 0.42, 0));
    f.position.set(0.25, top, -0.42);
    g.add(f);
    // malzeme kâseleri: çilek, muz, kivi, krema
    const tops: [number, number][] = [[0xe84a3b, 0], [0xf7dc2f, 1], [0x7cb342, 2], [0xfff6e8, 3]];
    tops.forEach(([c, k]) => {
      const x = 1.05 + (k % 2) * 0.58;
      const z = -0.6 + Math.floor(k / 2) * 0.42;
      g.add(kit('bowl', 0.46, x, top, z));
      for (let q = 0; q < 5; q++) g.add(at(sphere(0.06, c, 8), x + Math.cos(q * 1.3) * 0.09, top + 0.13 + (q % 2) * 0.03, z + Math.sin(q * 1.3) * 0.09));
    });
    const steam = buildSteam();
    steam.position.set(-1.5, top + 1.0, -0.4);
    g.add(steam);
    anims.push((t) => animSteam(steam, t));
  }
  return (t, dt) => anims.forEach((a) => a(t, dt));
}

function buildSteam(color = 0xffffff): THREE.Group {
  const grp = new THREE.Group();
  grp.userData.dynamic = true;
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.28, depthWrite: false });
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 6, 4), m, 5);
  im.frustumCulled = false;
  grp.add(im);
  grp.userData.im = im;
  return grp;
}

const _sm = new THREE.Matrix4();
const _sq = new THREE.Quaternion();
const _sv = new THREE.Vector3();
const _ss = new THREE.Vector3();
function animSteam(grp: THREE.Group, t: number) {
  const im = grp.userData.im as THREE.InstancedMesh;
  for (let k = 0; k < 5; k++) {
    const off = k / 5;
    const f = (t * 0.35 + off) % 1;
    _sv.set(Math.sin(f * 6 + off * 9) * 0.15, f * 1.4, 0);
    const sc = (0.6 + f * 1.6) * (1 - f * 0.7);
    _ss.set(sc, sc, sc);
    _sm.compose(_sv, _sq, _ss);
    im.setMatrixAt(k, _sm);
  }
  im.instanceMatrix.needsUpdate = true;
}

/** Satılık arsa */
export function buildPlot(lang: Lang): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(SHOP_W, 0.12, 3.3, 0x8d7a5f), 0, 0.06, -1.65));
  // çit
  for (let k = 0; k < 9; k++) g.add(at(box(0.1, 0.7, 0.1, 0xe9dcc2), -SHOP_W / 2 + 0.2 + k * ((SHOP_W - 0.4) / 8), 0.4, 0.05));
  g.add(at(box(SHOP_W - 0.2, 0.08, 0.06, 0xe9dcc2), 0, 0.6, 0.05));
  g.add(at(box(SHOP_W - 0.2, 0.08, 0.06, 0xe9dcc2), 0, 0.3, 0.05));
  // tabela direği
  const post = at(cyl(0.07, 0.07, 2.2, WOOD_D, 6), 0, 1.1, -1.4);
  post.userData.sign = true;
  g.add(post);
  const tx = signTexture(lang === 'tr' ? 'SATILIK' : 'FOR SALE', '#c0392b', '#fff', 256, 128);
  const sm = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 });
  const s = new THREE.Group();
  s.add(box(2.0, 1.0, 0.08, WOOD_D));
  const sf = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.0), sm);
  sf.position.z = 0.042;
  s.add(sf);
  s.position.set(0, 2.1, -1.35);
  s.userData.sign = true;
  g.add(s);
  // çimen öbekleri
  for (let k = 0; k < 6; k++) {
    const c = mesh(new THREE.ConeGeometry(0.15, 0.35, 4), mat(0x6c9a3c));
    c.position.set(-2 + Math.random() * 4, 0.28, -2.8 + Math.random() * 2.4);
    g.add(c);
  }
  return g;
}

/** Arka plan binası (cumbalı İstanbul evi) */
const WIDE = ['building_E', 'building_F', 'building_G', 'building_H'];
const NARROW = ['building_A', 'building_B', 'building_C', 'building_D'];

/** Şehir paketinin malzemesini gece hafifçe ışıyacak şekilde hazırlar ve semt rengine boyar. */
export function prepareCityMaterial(tint: THREE.ColorRepresentation) {
  const m = kitMaterial('city');
  m.color.set(tint);
  if (!m.emissiveMap) {
    m.emissiveMap = m.map;
    m.emissive.set(0xffe2b0);
    m.emissiveIntensity = 0;
    m.needsUpdate = true;
  }
  if (!nightMaterials.some((n) => n.m === m)) nightMat(m, 0, 0.26);
}

/** Arka plan binası: hazır şehir binaları. Bir yuvaya ya tek geniş bina ya da iki dar bina sığar. */
export function buildBuilding(seed: number, width = SPACING, planters = false): THREE.Group {
  const g = new THREE.Group();
  const rnd = mulberry(seed);
  const W = width - 0.1;
  const put = (name: string, s: number, x: number) => {
    // modelin tabanı y=0,1'de başlar; ön yüzü z=+0,65 civarındadır
    g.add(kit(name, s, x, -0.1 * s, -0.66 * s, 0));
    if (planters) {
      // Birinci kattaki çiçeklikler bina ile birlikte tek statik geometriye katılır.
      const y = 1.12 * s;
      const flower = [0xff5562, 0xffd35c, 0xff90a0][Math.abs(seed) % 3];
      for (const dx of (WIDE.includes(name) ? [-.55, .55] : [0])) {
        const center = x + dx * s;
        g.add(at(box(1.54, .26, .56, 0x99503b), center, y, .15));
        g.add(at(box(1.62, .08, .6, 0xe79759), center, y + .13, .15));
        for (let i = -2; i <= 2; i++) {
          const px = center + i * .29;
          g.add(at(sphere(.23, i % 2 ? 0x498044 : 0x639342, 5), px, y + .22, .28));
          g.add(at(sphere(.115, i % 2 ? 0xfff3bc : flower, 5), px, y + (i % 2 ? .28 : .4), .43));
        }
      }
    }
  };
  if (rnd() < 0.55) {
    put(WIDE[Math.floor(rnd() * WIDE.length)], W / 2.01, 0);
  } else {
    const s = W / 2 / 1.21;
    put(NARROW[Math.floor(rnd() * NARROW.length)], s, -W / 4);
    put(NARROW[Math.floor(rnd() * NARROW.length)], s, W / 4);
  }
  return g;
}

export function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- İnsanlar ----------
const SKIN = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffdbac, 0xd1a17a];
const SHIRT = [0xe74c3c, 0x3498db, 0x2ecc71, 0xf39c12, 0x9b59b6, 0x1abc9c, 0xecf0f1, 0x34495e, 0xe67e22, 0xff7aa2, 0xf6d55c, 0x6c5ce7];
const PANTS = [0x2c3e50, 0x34495e, 0x5d4037, 0x1e3799, 0x7f8c8d, 0x40407a];
const HAIR = [0x2d1b0e, 0x4a2c17, 0x111111, 0xa0522d, 0xd4a253, 0x777777];

let winterLook = false;
/** Kar yağarken yeni müşteriler atkı/bere takar */
export function setWinterLook(on: boolean) {
  winterLook = on;
}

const geo = {
  body: new THREE.CapsuleGeometry(0.27, 0.36, 3, 10),
  head: new THREE.SphereGeometry(0.31, 14, 9),
  hair: new THREE.SphereGeometry(0.33, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
  leg: new THREE.CapsuleGeometry(0.095, 0.3, 1, 6),
  shoe: new THREE.SphereGeometry(0.11, 6, 4),
  arm: new THREE.CapsuleGeometry(0.07, 0.3, 1, 5),
  hand: new THREE.SphereGeometry(0.075, 5, 4),
  hat: new THREE.CylinderGeometry(0.22, 0.24, 0.3, 12),
  brim: new THREE.CylinderGeometry(0.4, 0.4, 0.03, 14),
  eye: new THREE.SphereGeometry(0.045, 6, 4),
  glint: new THREE.SphereGeometry(0.014, 4, 3),
  cheek: new THREE.SphereGeometry(0.055, 5, 3),
  nose: new THREE.SphereGeometry(0.045, 5, 3),
  bun: new THREE.SphereGeometry(0.13, 6, 4),
  skirt: new THREE.ConeGeometry(0.4, 0.45, 8, 1, true),
};

export interface PersonModel {
  group: THREE.Group;
  legL: THREE.Object3D;
  legR: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  hand: THREE.Group;
}

export function buildPerson(o: { apron?: boolean; seed?: number; shirt?: number; special?: 'critic' | 'generous' | 'tourist' | 'fan'; rigid?: boolean } = {}): PersonModel {
  const r = mulberry((o.seed ?? Math.floor(Math.random() * 1e9)) + 11);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const g = new THREE.Group();
  const skin = pick(SKIN);
  let shirt = o.shirt ?? pick(SHIRT);
  if (o.special === 'critic') shirt = 0x2c2c3a;
  if (o.special === 'generous') shirt = 0xd4af37;
  const pants = o.special === 'generous' ? 0xf5f0e0 : pick(PANTS);
  const kid = !o.apron && !o.special && r() < 0.13;
  const elder = !kid && !o.apron && !o.special && r() < 0.12;
  const skirt = !o.apron && !o.special && r() < 0.3;
  const scale = kid ? 0.68 : 0.9 + r() * 0.18;
  const shoeCol = pick([0x2d2d2d, 0x5d4037, 0xffffff, 0xc0392b, 0x34495e]);

  const mkLeg = (x: number) => {
    const hip = new THREE.Group();
    hip.position.set(x, 0.55, 0);
    const leg = mesh(geo.leg, mat(skirt ? skin : pants));
    leg.position.y = -0.25;
    hip.add(leg);
    const shoe = mesh(geo.shoe, mat(shoeCol));
    shoe.scale.set(1, 0.6, 1.45);
    shoe.position.set(0, -0.5, 0.04);
    hip.add(shoe);
    return hip;
  };
  const hipL = mkLeg(-0.12);
  const hipR = mkLeg(0.12);
  g.add(hipL, hipR);

  const body = mesh(geo.body, mat(shirt, o.special === 'generous' ? { metal: 0.5, rough: 0.35 } : {}));
  body.position.y = 0.92;
  g.add(body);
  if (skirt) {
    const sk = mesh(geo.skirt, mat(shirt));
    sk.position.y = 0.6;
    sk.material = mat(new THREE.Color(shirt).multiplyScalar(0.8).getHex());
    g.add(sk);
  } else {
    // bel kemeri
    const belt = mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.07, 12), mat(pants));
    belt.position.y = 0.66;
    g.add(belt);
  }
  if (o.apron) {
    const ap = box(0.42, 0.5, 0.05, 0xffffff);
    ap.position.set(0, 0.86, 0.26);
    g.add(ap);
    g.add(at(box(.29, .16, .035, 0xe5c99d), 0, .78, .30));
    const band = at(mesh(new THREE.TorusGeometry(.205, .054, 5, 14), mat(0xce3526)), 0, 1.18, 0);
    band.rotation.x = Math.PI / 2;
    g.add(band, at(sphere(.075, 0xe54326), .07, 1.15, .24));
  }
  const mkArm = (x: number) => {
    const sh = new THREE.Group();
    sh.position.set(x, 1.12, 0);
    const arm = mesh(geo.arm, mat(shirt));
    arm.position.y = -0.19;
    sh.add(arm);
    const hd = mesh(geo.hand, mat(skin));
    hd.position.y = -0.4;
    sh.add(hd);
    return sh;
  };
  const shL = mkArm(-0.33);
  const shR = mkArm(0.33);
  g.add(shL, shR);
  const hand = new THREE.Group();
  hand.position.set(0, -0.42, 0.08);
  shR.add(hand);

  // kafa
  const HY = 1.5;
  const head = mesh(geo.head, mat(skin));
  head.position.y = HY;
  g.add(head);
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(geo.eye, mat(0x1a1a1a));
    e.position.set(sx * 0.11, HY + 0.03, 0.275);
    e.scale.set(1, 1.25, 0.6);
    g.add(e);
    const gl = new THREE.Mesh(geo.glint, mat(0xffffff));
    gl.position.set(sx * 0.11 + 0.015, HY + 0.06, 0.3);
    g.add(gl);
    const ch = new THREE.Mesh(geo.cheek, mat(0xff9aa8));
    ch.scale.set(1, 0.6, 0.4);
    ch.position.set(sx * 0.18, HY - 0.06, 0.25);
    g.add(ch);
  }
  const nose = new THREE.Mesh(geo.nose, mat(new THREE.Color(skin).multiplyScalar(0.88).getHex()));
  nose.position.set(0, HY - 0.02, 0.305);
  g.add(nose);
  const smile = mesh(new THREE.TorusGeometry(.075, .012, 4, 9, 2.1), mat(0x68372a));
  smile.rotation.z = -2.62;
  smile.position.set(0, HY - .052, .291);
  g.add(smile);
  for (const sign of [-1, 1]) {
    const ear = at(mesh(geo.cheek, mat(skin)), sign * .307, HY, 0);
    ear.scale.set(.72, 1.28, .83);
    g.add(ear);
    const brow = at(mesh(geo.nose, mat(elder ? 0x847367 : 0x503229)), sign * .109, HY + .121, .268);
    brow.scale.set(1.1, .28, .33);
    brow.rotation.z = -.13 * sign;
    g.add(brow);
  }

  const hairCol = elder ? 0xd9d9d9 : pick(HAIR);
  if (o.special === 'critic' || o.special === 'generous') {
    const hc = o.special === 'critic' ? 0x111111 : 0xd4af37;
    g.add(at(mesh(geo.hat, mat(hc)), 0, HY + 0.4, 0));
    g.add(at(mesh(geo.brim, mat(hc)), 0, HY + 0.26, 0));
    if (o.special === 'critic') {
      const nb = box(0.18, 0.24, 0.04, 0xf5f0e0);
      nb.position.set(0, 0, 0.05);
      hand.add(nb);
      // bıyık
      const mu = mesh(new THREE.CapsuleGeometry(0.03, 0.14, 2, 6), mat(0x222222));
      mu.rotation.z = Math.PI / 2;
      mu.position.set(0, HY - 0.1, 0.29);
      g.add(mu);
    }
  } else if (o.special === 'tourist') {
    g.add(at(mesh(geo.brim, mat(0xf6e58d)), 0, HY + 0.24, 0));
    g.add(at(mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.16, 12), mat(0xf6e58d)), 0, HY + 0.31, 0));
    const cam = box(0.22, 0.15, 0.1, 0x222222);
    cam.position.set(0, 1.12, 0.3);
    g.add(cam);
    const lens = cyl(0.05, 0.05, 0.06, 0x555555, 8);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 1.12, 0.37);
    g.add(lens);
  } else if (o.apron) {
    g.add(at(mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.2, 12), mat(0xffffff)), 0, HY + 0.3, 0));
    for (const side of [-1, 0, 1]) {
      const puff = at(mesh(geo.bun, mat(0xfffaf1)), .16 * side, HY + (side ? .43 : .48), 0);
      puff.scale.set(1.34, 1.25, 2.1);
      g.add(puff);
    }
    if (!skirt) {
      for (const sign of [-1, 1]) {
        const curl = at(mesh(geo.nose, mat(0x48261d)), sign * .064, HY - .07, .30);
        curl.scale.set(1.72, .68, .52);
        curl.rotation.z = sign * .15;
        g.add(curl);
      }
    }
  } else {
    const style = winterLook ? r() * 0.55 + 0.45 : r();
    if (style < 0.72) {
      const hair = mesh(geo.hair, mat(hairCol));
      hair.position.y = HY + 0.02;
      hair.rotation.x = -0.25;
      g.add(hair);
      if (style > .36 && style < .58) {
        for (const side of [-1, 1]) {
          const lock = at(mesh(geo.bun, mat(hairCol)), side * .246, HY - .02, -.12);
          lock.scale.set(.86, 2.24, 1.42);
          g.add(lock);
        }
      }
      if (style < 0.22) {
        const bun = mesh(geo.bun, mat(hairCol));
        bun.position.set(0, HY + 0.3, -0.14);
        g.add(bun);
      } else if (style < 0.36) {
        const tail = mesh(new THREE.CapsuleGeometry(0.08, 0.22, 2, 6), mat(hairCol));
        tail.position.set(0, HY - 0.08, -0.3);
        tail.rotation.x = 0.4;
        g.add(tail);
      }
    } else if (style < 0.88) {
      // bere
      g.add(at(mesh(new THREE.SphereGeometry(0.33, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(pick(SHIRT))), 0, HY + 0.04, 0));
      g.add(at(mesh(new THREE.SphereGeometry(0.07, 6, 4), mat(0xffffff)), 0, HY + 0.38, 0));
    } else {
      // kasket
      g.add(at(mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.14, 12), mat(pick(PANTS))), 0, HY + 0.23, 0));
      const peak = box(0.36, 0.03, 0.22, pick(PANTS));
      peak.position.set(0, HY + 0.17, 0.3);
      g.add(peak);
    }
  }
  if (elder && r() < 0.6) {
    // gözlük
    for (const sx of [-1, 1]) {
      const ring = mesh(new THREE.TorusGeometry(0.07, 0.012, 4, 10), mat(0x333333));
      ring.position.set(sx * 0.11, HY + 0.03, 0.3);
      g.add(ring);
    }
  }
  if (winterLook && !o.apron && !o.special) {
    const scarfCol = pick([0xe84a3b, 0x2f6fa3, 0xf2b632, 0x23a38f, 0x8e44ad, 0xffffff]);
    const sc = mesh(new THREE.TorusGeometry(0.2, 0.07, 6, 14), mat(scarfCol));
    sc.rotation.x = Math.PI / 2;
    sc.position.y = 1.2;
    g.add(sc);
    const tail = box(0.12, 0.3, 0.05, scarfCol);
    tail.position.set(0.1, 1.05, 0.24);
    tail.rotation.z = 0.15;
    g.add(tail);
  }
  if (o.special === 'fan') {
    // atkı
    const sc = mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 12), mat(0xffffff));
    sc.rotation.x = Math.PI / 2;
    sc.position.y = 1.2;
    g.add(sc);
  }
  g.scale.setScalar(scale);
  if (o.rigid) {
    mergeColored(g);
  } else {
    for (const limb of [hipL, hipR, shL, shR]) limb.userData.dynamic = true;
    mergeColored(g);
    // uzuvlar gölge düşürmez: gölge geçişinde kişi başı 4 çizim çağrısı kazanılır
    for (const limb of [hipL, hipR, shL, shR]) mergeColored(limb, false);
  }
  return { group: g, legL: hipL, legR: hipR, armL: shL, armR: shR, hand };
}

// Satın alınan ürün (elde)
const heldCache = new Map<string, THREE.Object3D>();
/** Elde taşınan ürün: önbellekten paylaşılan geometriyle kopyalanır (bellek sızıntısı olmaz) */
export function buildHeldItem(shopId: string): THREE.Object3D {
  let proto = heldCache.get(shopId);
  if (!proto) {
    switch (shopId) {
      case 'simit': proto = mesh(new THREE.TorusGeometry(0.13, 0.05, 5, 10), mat(0xc77c34)); break;
      case 'cay': proto = cyl(0.06, 0.05, 0.14, 0xb33a12, 6); break;
      case 'misir': proto = mesh(new THREE.CapsuleGeometry(0.06, 0.22, 2, 6), mat(0xf4c430)); break;
      case 'midye': proto = sphere(0.08, 0x1b1d2a, 5); break;
      case 'doner': proto = cyl(0.09, 0.07, 0.3, 0xf3e1b7, 6); break;
      case 'lahmacun': proto = cyl(0.08, 0.08, 0.3, 0xd8662f, 6); proto.rotation.z = 0.4; break;
      case 'kumpir': proto = sphere(0.12, 0x9c6b3c, 6); break;
      case 'balik':
      case 'kokorec': proto = mesh(new THREE.CapsuleGeometry(0.07, 0.2, 2, 6), mat(0xe2a85c)); proto.rotation.z = 1.2; break;
      case 'baklava': proto = box(0.16, 0.07, 0.16, 0xe0a02e); break;
      case 'tursu': proto = cyl(0.06, 0.05, 0.16, 0xe0507a, 6); break;
      case 'dondurma': {
        const cg = new THREE.Group();
        const cn = mesh(new THREE.ConeGeometry(0.07, 0.2, 6), mat(0xe2a85c));
        cn.rotation.x = Math.PI;
        cg.add(cn);
        cg.add(at(sphere(0.085, 0xf7a8c0, 6), 0, 0.14, 0));
        proto = cg;
        break;
      }
      case 'waffle': proto = cyl(0.13, 0.13, 0.04, 0xe0a441, 8); break;
      default: proto = cyl(0.14, 0.14, 0.04, COPPER, 8, { metal: 0.6 });
    }
    heldCache.set(shopId, proto);
  }
  return proto.clone();
}

// ---------- Kedi ----------
// Tarçın, Pamuk, Duman, Zeytin, Lokum, Fıstık, Boncuk, Paşa, Mırmır, Karamel
export const CAT_COLORS: [number, number][] = [
  [0xd9772b, 0xfff1dc], [0xf7f3ea, 0xf2c9b0], [0x8e939a, 0xdfe2e6], [0x2b2b2b, 0xffffff], [0xe8c9a0, 0xfff6e8],
  [0xb9a27a, 0xf4ead8], [0x3a3a40, 0xd9772b], [0x6b4a2e, 0xe9d3b5], [0xa7a7a7, 0xffffff], [0xc98b4f, 0xffe3c2],
];
export function buildCat(seed: number): { group: THREE.Group; tail: THREE.Object3D; head: THREE.Object3D; body: THREE.Object3D } {
  const [c1, c2] = CAT_COLORS[((seed % CAT_COLORS.length) + CAT_COLORS.length) % CAT_COLORS.length];
  const g = new THREE.Group();
  const body = mesh(new THREE.CapsuleGeometry(0.16, 0.34, 2, 8), mat(c1));
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.3;
  g.add(body);
  const belly = mesh(new THREE.SphereGeometry(0.14, 6, 4), mat(c2));
  belly.scale.set(1.7, 0.75, 0.95);
  belly.position.set(0.02, 0.24, 0);
  g.add(belly);
  const head = new THREE.Group();
  head.position.set(0.36, 0.48, 0);
  const skull = mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(c1));
  skull.scale.set(1, 0.92, 1.05);
  head.add(skull);
  const muzzle = mesh(new THREE.SphereGeometry(0.08, 6, 4), mat(c2));
  muzzle.scale.set(0.8, 0.65, 1.2);
  muzzle.position.set(0.12, -0.05, 0);
  head.add(muzzle);
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(0.065, 0.14, 4), mat(c1));
    ear.position.set(-0.01, 0.15, s * 0.085);
    ear.rotation.x = s * 0.25;
    head.add(ear);
    const inner = mesh(new THREE.ConeGeometry(0.035, 0.08, 4), mat(0xff9aa8));
    inner.position.set(0.02, 0.14, s * 0.085);
    inner.rotation.x = s * 0.25;
    head.add(inner);
    const e = new THREE.Mesh(geo.eye, mat(0x2e8b57));
    e.scale.set(0.5, 1.1, 0.9);
    e.position.set(0.14, 0.04, s * 0.065);
    head.add(e);
    const pupil = new THREE.Mesh(geo.glint, mat(0x111111));
    pupil.scale.set(1, 2.2, 1);
    pupil.position.set(0.16, 0.04, s * 0.065);
    head.add(pupil);
  }
  const nose = sphere(0.025, 0xff7a90, 5);
  nose.position.set(0.2, -0.02, 0);
  head.add(nose);
  g.add(head);
  for (const [x, z] of [[0.19, 0.08], [0.19, -0.08], [-0.17, 0.08], [-0.17, -0.08]]) {
    const leg = mesh(new THREE.CapsuleGeometry(0.045, 0.14, 1, 5), mat(c1));
    leg.position.set(x, 0.12, z);
    g.add(leg);
    const paw = mesh(new THREE.SphereGeometry(0.05, 5, 3), mat(c2));
    paw.scale.set(1.3, 0.6, 1);
    paw.position.set(x + 0.02, 0.03, z);
    g.add(paw);
  }
  const tail = new THREE.Group();
  tail.position.set(-0.32, 0.34, 0);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.12, 0.15, 0), new THREE.Vector3(-0.1, 0.36, 0), new THREE.Vector3(0.02, 0.46, 0)]);
  const tm = mesh(new THREE.TubeGeometry(curve, 6, 0.04, 5), mat(c1));
  tail.add(tm);
  const tip = mesh(new THREE.SphereGeometry(0.045, 6, 4), mat(c2));
  tip.position.set(0.02, 0.46, 0);
  tail.add(tip);
  tail.rotation.z = 0.3;
  g.add(tail);
  g.userData.cat = true;
  g.scale.setScalar(1.2);
  head.userData.dynamic = true;
  tail.userData.dynamic = true;
  body.userData.dynamic = true;
  mergeColored(g);
  mergeColored(head);
  mergeColored(tail);
  return { group: g, tail, head, body };
}

// ---------- Martı ----------
export function buildGull(): { group: THREE.Group; wl: THREE.Object3D; wr: THREE.Object3D } {
  const g = new THREE.Group();
  const b = mesh(new THREE.CapsuleGeometry(0.1, 0.3, 2, 6), mat(0xffffff), false);
  b.rotation.z = Math.PI / 2;
  g.add(b);
  const beak = cyl(0.0, 0.03, 0.1, 0xf5b301, 4);
  beak.rotation.z = -Math.PI / 2;
  beak.position.x = 0.27;
  g.add(beak);
  const mk = () => {
    const piv = new THREE.Group();
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.5), mat(0xdfe6e9));
    w.position.z = 0.25;
    piv.add(w);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.021, 0.14), mat(0x2d3436));
    tip.position.z = 0.45;
    piv.add(tip);
    return piv;
  };
  const wl = mk();
  const wr = mk();
  wr.rotation.y = Math.PI;
  g.add(wl, wr);
  return { group: g, wl, wr };
}

// ---------- Vapur ----------
export function buildFerry(): THREE.Group {
  const g = new THREE.Group();
  const hull = box(11, 1.2, 2.6, 0x23303f);
  hull.position.y = 0.3;
  g.add(hull);
  g.add(at(box(11.2, 0.25, 2.8, 0xf2f2f2), 0, 0.95, 0));
  g.add(at(box(8.5, 1.1, 2.3, 0xf7f7f2), 0, 1.6, 0));
  // pencere şeridi
  g.add(at(box(8.6, 0.35, 2.35, 0x2c4a6b), 0, 1.7, 0));
  g.add(at(box(6, 0.9, 2.0, 0xf7f7f2), 0, 2.6, 0));
  g.add(at(box(6.1, 0.25, 2.05, 0x2c4a6b), 0, 2.65, 0));
  const ch = cyl(0.35, 0.4, 1.4, 0xf4e1b5, 10);
  ch.position.set(0, 3.6, 0);
  g.add(ch);
  g.add(at(cyl(0.36, 0.36, 0.3, 0x222222, 10), 0, 4.2, 0));
  // bayrak direği
  g.add(at(cyl(0.03, 0.03, 1.6, 0x555555, 4), 4.2, 2.8, 0));
  g.add(at(box(0.6, 0.35, 0.02, 0xe30a17), 4.5, 3.4, 0));
  return g;
}

// ---------- Süsler ----------
let _lampGlow: THREE.MeshBasicMaterial | null = null;
/** Tüm fenerlerin ortak ışık havuzu malzemesi (tek çizim çağrısında birleşir) */
export function lampGlowMaterial(): THREE.MeshBasicMaterial {
  if (!_lampGlow) {
    _lampGlow = new THREE.MeshBasicMaterial({ map: glowTexture('#ffd27a'), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending });
    _lampGlow.userData.nightGlow = 0.9;
  }
  return _lampGlow;
}

/** Sokak lambası (hazır model). `dir`: kolun baktığı yön (+1 = +z, -1 = -z). */
export function buildLamp(dir = 1): THREE.Group {
  const g = new THREE.Group();
  const S = 4.3;
  g.add(kit('streetlight', S, 0, 0, 0, (dir * Math.PI) / 2));
  // lamba başlığı kolun ucunda: ışıyan ampul ve zemindeki ışık havuzu
  const hz = dir * 0.21 * S;
  const bulb = sphere(0.14, 0xfff1b8, 10, { emissive: 0xffc76b, ei: 0.1 });
  nightMat(bulb.material as THREE.MeshStandardMaterial, 0.05, 3);
  bulb.position.set(0, 0.905 * S, hz);
  bulb.castShadow = false;
  g.add(bulb);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.5), lampGlowMaterial());
  glow.rotation.x = -Math.PI / 2;
  glow.position.set(0, 0.04, hz);
  glow.castShadow = false;
  g.add(glow);
  return g;
}

export function buildBench(): THREE.Group {
  const g = new THREE.Group();
  g.add(kit('bench', 4.6));
  return g;
}

/** Saksıda çalı (hazır model) ve üstünde birkaç çiçek */
export function buildFlowerPot(seed: number): THREE.Group {
  const r = mulberry(seed);
  const g = new THREE.Group();
  const S = 3.0;
  g.add(kit('bush', S, 0, 0, 0, r() * 6));
  const fc = [0xe84a5f, 0xffb3c1, 0xffd166, 0xf78c6b, 0xffffff];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + r();
    const h = 0.45 + r() * 0.45;
    const rad = 0.26 * (1 - (h - 0.45) / 1.1);
    g.add(at(sphere(0.07, fc[Math.floor(r() * fc.length)], 8), Math.cos(a) * rad, h, Math.sin(a) * rad));
  }
  return g;
}

export function buildCatHouse(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(1.2, 0.8, 0.9, 0xe0a96d), 0, 0.4, 0));
  const roof = mesh(new THREE.CylinderGeometry(0.01, 0.95, 0.6, 4), mat(0xc0392b));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.1;
  g.add(roof);
  g.add(at(mesh(new THREE.CircleGeometry(0.25, 10), mat(0x3a2a1a)), 0, 0.35, 0.46));
  g.add(at(cyl(0.22, 0.18, 0.1, 0x3498db, 10), 0.9, 0.05, 0.3));
  return g;
}

export function buildFountain(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(cyl(1.6, 1.7, 0.6, 0xd9d2c5, 8), 0, 0.3, 0));
  const water = mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0x5dade2, transparent: true, opacity: 0.8, roughness: 0.1, metalness: 0.2 }), false);
  water.position.y = 0.56;
  g.add(water);
  g.add(at(cyl(0.3, 0.4, 1.6, 0xd9d2c5, 8), 0, 1.1, 0));
  g.add(at(cyl(0.7, 0.4, 0.25, 0xd9d2c5, 8), 0, 1.9, 0));
  g.add(at(sphere(0.25, 0xd9d2c5, 8), 0, 2.2, 0));
  const jets = new THREE.Group();
  const jm = new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.7 });
  for (let k = 0; k < 16; k++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 4, 3), jm);
    d.userData.k = k;
    jets.add(d);
  }
  jets.userData.fountain = true;
  jets.userData.dynamic = true;
  g.add(jets);
  return g;
}

export function animFountain(jets: THREE.Object3D, t: number) {
  for (const d of jets.children) {
    const k = d.userData.k as number;
    const a = (k / 16) * Math.PI * 2;
    const f = (t * 0.8 + (k % 4) / 4) % 1;
    const r = 0.3 + f * 1.0;
    d.position.set(Math.cos(a) * r, 2.0 + Math.sin(f * Math.PI) * 0.6 - f * 1.2, Math.sin(a) * r);
  }
}

/** Sokak ağacı (hazır model) */
export function buildTree(seed: number): THREE.Group {
  const r = mulberry(seed);
  const g = new THREE.Group();
  const sc = 3.4 + r() * 0.6;
  g.add(kit(r() < 0.65 ? 'tree_single_B' : 'tree_single_A', sc, 0, 0.1 * sc, 0, r() * 6));
  return g;
}

export function buildMusician(): { group: THREE.Group; person: PersonModel } {
  const g = new THREE.Group();
  const p = buildPerson({ seed: 4242, shirt: 0x8e44ad });
  const violin = box(0.18, 0.5, 0.08, 0x8b4513);
  violin.position.set(0.1, 0.1, 0.1);
  violin.rotation.z = 0.8;
  p.armL.add(violin);
  p.armL.rotation.x = -1.2;
  p.armR.rotation.x = -1.0;
  g.add(p.group);
  const hat = mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.15, 10, 1, true), mat(0x333333));
  hat.position.set(0.6, 0.08, 0.5);
  g.add(hat);
  return { group: g, person: p };
}

export function buildBalloonSeller(): THREE.Group {
  const g = new THREE.Group();
  const p = buildPerson({ seed: 777, shirt: 0xf39c12 });
  g.add(p.group);
  const cols = [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0x9b59b6, 0xff7aa2, 0x1abc9c];
  cols.forEach((c, k) => {
    const a = (k / cols.length) * Math.PI * 2;
    const b = sphere(0.28, c, 8, { rough: 0.3 });
    b.scale.y = 1.2;
    b.position.set(0.5 + Math.cos(a) * 0.4, 3.0 + Math.sin(k * 1.7) * 0.3, Math.sin(a) * 0.4);
    b.userData.bob = k;
    b.userData.dynamic = true;
    g.add(b);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.8, 3), mat(0xffffff));
    line.position.set(0.45 + Math.cos(a) * 0.2, 2.0, Math.sin(a) * 0.2);
    g.add(line);
  });
  return g;
}

export function buildTram(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(7, 2.2, 2.2, 0xc0392b), 0, 1.6, 0));
  g.add(at(box(7.05, 0.2, 2.25, 0xf5efe3), 0, 1.25, 0));
  g.add(at(box(6.6, 0.7, 2.26, 0x2c3e50), 0, 2.05, 0));
  for (let k = -3; k <= 3; k++) g.add(at(box(0.08, 0.72, 2.28, 0xc0392b), k * 0.95, 2.05, 0));
  g.add(at(box(7.2, 0.18, 2.4, 0xa93226), 0, 2.8, 0));
  g.add(at(box(0.2, 0.8, 0.2, 0x333333), 0, 3.3, 0));
  g.add(at(box(1.2, 0.06, 0.06, 0x333333), 0, 3.7, 0));
  for (const x of [-2.4, 2.4]) {
    for (const z of [-0.8, 0.8]) {
      const w = cyl(0.35, 0.35, 0.15, 0x222222, 10);
      w.rotation.x = Math.PI / 2;
      w.position.set(x, 0.35, z);
      g.add(w);
    }
  }
  const front = box(0.1, 0.5, 0.5, 0xfff3b0, { emissive: 0xffe08a, ei: 0.2 });
  nightMat(front.material as THREE.MeshStandardMaterial, 0.2, 2);
  g.add(at(front, 3.55, 1.6, 0));
  return g;
}

/** Bulut (hazır model) */
export function buildCloud(seed: number): THREE.Group {
  const r = mulberry(seed);
  const g = new THREE.Group();
  const c = kit(r() < 0.5 ? 'cloud_big' : 'cloud_small', 2.6 + r() * 1.6, 0, 0, 0, r() * 6);
  c.castShadow = false;
  c.receiveShadow = false;
  g.add(c);
  return g;
}

/** Uzak arka plan: ağaçlı tepeler ve dağlar (hazır modeller) */
export function buildHills(x0: number, x1: number): THREE.Group {
  const g = new THREE.Group();
  const r = mulberry(4711);
  const names = ['hills_A_trees', 'hills_B_trees', 'mountain_A_grass_trees'];
  for (let x = x0; x < x1; x += 13) {
    const n = names[Math.floor(r() * names.length)];
    const sc = 9 + r() * 5;
    const m = kit(n, sc, x + (r() - 0.5) * 6, -1.5, -40 - r() * 16, r() * 6);
    m.castShadow = false;
    g.add(m);
  }
  mergeStatic(g, false);
  return g;
}

/** Seviye kademesine göre dükkân süsleri: 1 = bayraklar, 2 = ışıklı tabela, 3 = altın yıldız */
export function buildShopTier(tier: number, awning: [string, string]): THREE.Group {
  const g = new THREE.Group();
  g.name = 'tier';
  if (tier >= 1) {
    // flama dizisi
    const cols = [awning[0], '#ffd166', '#2f9e8f', '#ffffff', '#e84a5f'];
    for (let k = 0; k < 9; k++) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 3), mat(cols[k % cols.length]));
      f.rotation.x = Math.PI;
      const x = -2.6 + k * 0.65;
      f.position.set(x, 4.72 - Math.sin((k / 8) * Math.PI) * 0.25, 0.42);
      g.add(f);
    }
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 5.4, 3), mat(0x333333));
    line.rotation.z = Math.PI / 2;
    line.position.set(0, 4.85, 0.42);
    g.add(line);
  }
  if (tier >= 2) {
    // tabela çevresinde ampuller
    const bm = new THREE.MeshStandardMaterial({ color: 0xfff1c1, emissive: 0xffc85a, emissiveIntensity: 0.4 });
    nightMat(bm, 0.4, 2.6);
    const geo = new THREE.SphereGeometry(0.06, 6, 4);
    for (let k = 0; k <= 12; k++) {
      for (const y of [3.38, 4.52]) {
        const b = new THREE.Mesh(geo, bm);
        b.position.set(-2.2 + k * (4.4 / 12), y, 0.34);
        g.add(b);
      }
    }
  }
  if (tier >= 3) {
    const shape = new THREE.Shape();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 0.22 : 0.5;
      const a = (k / 10) * Math.PI * 2 + Math.PI / 2;
      if (k === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const star = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false }), mat(0xf2c230, { metal: 0.7, rough: 0.3, emissive: 0x7a5500, ei: 0.3 }));
    star.position.set(0, 5.1, 0.2);
    star.userData.spin = true;
    star.userData.dynamic = true;
    g.add(star);
  }
  mergeStatic(g);
  return g;
}

// ---------- Semt simge yapıları (özgün, düşük poligonlu yorumlar) ----------
function clockTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff8e7';
  g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#3b2a20'; g.lineWidth = 6; g.stroke();
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    g.lineWidth = k % 3 ? 3 : 6;
    g.beginPath(); g.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); g.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.stroke();
  }
  g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 28); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(92, 74); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function clockFace(r: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshStandardMaterial({ map: clockTexture(), roughness: 0.6 }));
  return m;
}

function arches(g: THREE.Group, n: number, w: number, y: number, z: number, h: number, color: number) {
  for (let k = 0; k < n; k++) {
    const x = -w / 2 + (k + 0.5) * (w / n);
    const win = box(w / n * 0.5, h, 0.08, color);
    win.position.set(x, y, z);
    g.add(win);
    const top = mesh(new THREE.CircleGeometry((w / n) * 0.25, 10, 0, Math.PI), mat(color));
    top.position.set(x, y + h / 2, z);
    g.add(top);
  }
}

export function buildLandmark(id: string): THREE.Group {
  const g = new THREE.Group();
  g.name = 'landmark';
  if (id === 'kadikoy') {
    // vapur iskelesi binası
    g.add(at(box(9, 4.2, 5, 0xf3e3c3), 0, 2.1, 0));
    g.add(at(box(9.4, 0.4, 5.4, 0xffffff), 0, 4.3, 0));
    g.add(at(box(6, 2.6, 4, 0xf3e3c3), 0, 5.8, 0));
    arches(g, 5, 8.4, 2.2, 2.54, 2.2, 0x2c4a6b);
    arches(g, 3, 5.4, 5.8, 2.04, 1.4, 0x2c4a6b);
    const roof = mesh(new THREE.CylinderGeometry(0.01, 4.6, 2.2, 4), mat(0xb5532c));
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, 0.68);
    roof.position.set(0, 8.2, 0);
    g.add(roof);
    const cf = clockFace(0.85);
    cf.position.set(0, 6.3, 2.05);
    g.add(cf);
    g.add(at(cyl(0.05, 0.05, 2.4, 0x555555, 4), 0, 10.2, 0));
    g.add(at(box(1.1, 0.7, 0.03, 0xe30a17), 0.58, 10.9, 0));
    // iskele ayakları
    for (let k = -3; k <= 3; k++) g.add(at(cyl(0.18, 0.18, 2, 0x6e4a2c, 6), k * 1.3, -0.6, 3.2));
    g.add(at(box(9, 0.25, 1.6, 0x9b6b43), 0, 0.15, 3.2));
  } else if (id === 'besiktas') {
    // saat kulesi
    g.add(at(box(2.6, 1, 2.6, 0xd9d2c5), 0, 0.5, 0));
    g.add(at(box(2.2, 9, 2.2, 0xeadfc8), 0, 5.5, 0));
    for (const y of [3, 6.5]) g.add(at(box(2.4, 0.25, 2.4, 0xd9d2c5), 0, y, 0));
    for (let k = 0; k < 4; k++) {
      const cf = clockFace(0.75);
      const a = (k * Math.PI) / 2;
      cf.position.set(Math.sin(a) * 1.11, 8.3, Math.cos(a) * 1.11);
      cf.rotation.y = a;
      g.add(cf);
    }
    g.add(at(box(2.6, 0.4, 2.6, 0xd9d2c5), 0, 10.2, 0));
    const roof = mesh(new THREE.ConeGeometry(1.9, 2.6, 4), mat(0x3d6b6b, { metal: 0.3 }));
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 11.7, 0);
    g.add(roof);
    g.add(at(sphere(0.25, 0xf2c230, 8, { metal: 0.6, rough: 0.3 }), 0, 13.2, 0));
  } else if (id === 'karakoy') {
    // taş kule
    g.add(at(cyl(2.2, 2.6, 12, 0xbfb3a1, 14), 0, 6, 0));
    for (let k = 0; k < 4; k++) g.add(at(box(0.5, 1.1, 0.1, 0x2c3e50), Math.sin(k) * 0.4, 3 + k * 2.2, 2.45));
    g.add(at(cyl(2.7, 2.4, 0.5, 0xd9cdb9, 16), 0, 12.2, 0));
    g.add(at(cyl(2.3, 2.3, 1.6, 0x4a5a6a, 16), 0, 13.2, 0));
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      g.add(at(box(0.35, 1.0, 0.1, 0xfff1b8, { emissive: 0xffc76b, ei: 0.1 }), Math.sin(a) * 2.32, 13.2, Math.cos(a) * 2.32).rotateY(a));
    }
    g.add(at(mesh(new THREE.ConeGeometry(2.5, 4.2, 16), mat(0x3e4a5c)), 0, 16.1, 0));
    g.add(at(sphere(0.2, 0xf2c230, 6, { metal: 0.6 }), 0, 18.3, 0));
  } else if (id === 'balat') {
    // kırmızı tuğla okul (tepede)
    g.add(at(box(10, 6, 5, 0xa8432f), 0, 3, 0));
    arches(g, 6, 9, 3.3, 2.54, 2, 0xf5efe3);
    for (const x of [-4.2, 4.2]) {
      g.add(at(box(2.4, 9, 2.4, 0xb04a34), x, 4.5, 0.5));
      g.add(at(mesh(new THREE.ConeGeometry(1.8, 2.4, 4), mat(0x5a6b7b)), x, 10.2, 0.5).rotateY(Math.PI / 4));
    }
    const dome = mesh(new THREE.SphereGeometry(2.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x5a6b7b, { metal: 0.3 }));
    dome.position.set(0, 6, 0);
    g.add(dome);
    g.scale.setScalar(0.9);
  } else if (id === 'uskudar') {
    // denizde küçük kule (kayalık ada)
    const rock = mesh(new THREE.IcosahedronGeometry(3, 0), mat(0x8d8478));
    rock.scale.set(1.6, 0.45, 1.2);
    g.add(rock);
    g.add(at(box(4.4, 2.2, 3, 0xf5efe3), 0, 1.6, 0));
    g.add(at(cyl(0.9, 1.0, 5, 0xf5efe3, 10), 0.6, 4.2, 0));
    g.add(at(cyl(1.1, 1.1, 0.3, 0xd9d2c5, 10), 0.6, 6.8, 0));
    const lamp = cyl(0.55, 0.55, 1.0, 0xfff1b8, 10, { emissive: 0xffd27a, ei: 0.2 });
    nightMat(lamp.material as THREE.MeshStandardMaterial, 0.2, 2.6);
    g.add(at(lamp, 0.6, 7.4, 0));
    g.add(at(mesh(new THREE.ConeGeometry(0.75, 1.3, 10), mat(0x3d6b6b)), 0.6, 8.5, 0));
    g.add(at(cyl(0.05, 0.05, 1, 0x333333, 4), 0.6, 9.5, 0));
  } else if (id === 'ortakoy') {
    // sahil kubbeli yapı
    g.add(at(box(7, 4, 7, 0xf2ece0), 0, 2, 0));
    arches(g, 3, 6, 2.2, 3.54, 2.2, 0x8fb7d6);
    const dome = mesh(new THREE.SphereGeometry(3.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xa9b8c4, { metal: 0.25, rough: 0.5 }));
    dome.position.set(0, 4, 0);
    g.add(dome);
    for (const x of [-3.2, 3.2]) {
      g.add(at(cyl(0.35, 0.4, 12, 0xf2ece0, 10), x, 6, 3.2));
      g.add(at(cyl(0.5, 0.5, 0.3, 0xd9d2c5, 10), x, 9.5, 3.2));
      g.add(at(mesh(new THREE.ConeGeometry(0.4, 1.8, 10), mat(0xa9b8c4)), x, 12.9, 3.2));
    }
  }
  mergeStatic(g);
  return g;
}

// ---------- Menü panosu (A tipi kara tahta) ----------

function menuTexture(shopId: string, iconSvg: string, lang: Lang, recipes = 3): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const g = c.getContext('2d')!;
  // kara tahta
  g.fillStyle = '#2f4a3c';
  g.fillRect(0, 0, 256, 320);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * 256, Math.random() * 320, 2 + Math.random() * 6, 1);
  }
  // tebeşir lekeleri
  g.fillStyle = 'rgba(255,255,255,0.06)';
  g.beginPath(); g.ellipse(70, 250, 60, 18, 0.3, 0, Math.PI * 2); g.fill();
  // ahşap çerçeve
  g.strokeStyle = '#9b6b43';
  g.lineWidth = 16;
  g.strokeRect(8, 8, 240, 304);
  g.strokeStyle = '#6e4a2c';
  g.lineWidth = 3;
  g.strokeRect(16, 16, 224, 288);
  g.textAlign = 'center';
  g.fillStyle = '#fff6e0';
  g.font = `800 38px ${FONT}`;
  g.fillText(lang === 'tr' ? 'MENÜ' : 'MENU', 128, 62);
  g.strokeStyle = 'rgba(255,246,224,0.7)';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(70, 74); g.lineTo(186, 74); g.stroke();
  const lines = MENU[shopId]?.[lang] ?? [];
  const cols = ['#ffd166', '#ff9aa8', '#9fe3c8'];
  g.font = `700 25px ${FONT}`;
  lines.forEach((l, k) => {
    // henüz açılmamış tarifler silik soru işaretiyle durur
    const open = k < recipes;
    g.fillStyle = open ? cols[k % cols.length] : 'rgba(255,246,224,0.32)';
    g.fillText(open ? `• ${l}` : '• ? ? ?', 128, 196 + k * 34);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  // ikon (özgün SVG) yüklenince çiz
  const img = new Image();
  img.onload = () => {
    g.drawImage(img, 128 - 44, 82, 88, 88);
    t.needsUpdate = true;
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconSvg.replace('<svg', '<svg width="96" height="96"'));
  return t;
}

export function buildMenuBoard(shopId: string, iconSvg: string, lang: Lang, recipes = 3): THREE.Group {
  const g = new THREE.Group();
  const tex = menuTexture(shopId, iconSvg, lang, recipes);
  const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
  const wood = mat(WOOD_D);
  void wood;
  for (const side of [1, -1]) {
    const board = new THREE.Group();
    board.add(box(0.95, 1.2, 0.04, WOOD_D));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.2), face);
    f.position.z = side * 0.022;
    if (side < 0) f.rotation.y = Math.PI;
    board.add(f);
    board.position.set(0, 0.62, side * 0.17);
    board.rotation.x = side * -0.28;
    g.add(board);
  }
  const hinge = box(0.95, 0.06, 0.1, 0x555555);
  hinge.position.y = 1.2;
  g.add(hinge);
  mergeStatic(g);
  return g;
}

// ---------- Sokak köpeği ----------
const DOG_COLORS: [number, number][] = [[0xd8b07a, 0xf3e2c4], [0x3a3330, 0xe9dccb], [0x9b6a3e, 0xead2b0]];
export function buildDog(seed: number): { group: THREE.Group; tail: THREE.Object3D; head: THREE.Object3D; body: THREE.Object3D } {
  const [c1, c2] = DOG_COLORS[seed % DOG_COLORS.length];
  const g = new THREE.Group();
  const body = new THREE.Group();
  const torso = mesh(new THREE.CapsuleGeometry(0.24, 0.6, 4, 10), mat(c1));
  torso.rotation.z = Math.PI / 2;
  torso.position.y = 0.48;
  body.add(torso);
  const chest = mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(c2));
  chest.scale.set(1, 1, 0.9);
  chest.position.set(0.32, 0.44, 0);
  body.add(chest);
  for (const [x, z] of [[0.3, 0.13], [0.3, -0.13], [-0.32, 0.13], [-0.32, -0.13]]) {
    const leg = mesh(new THREE.CapsuleGeometry(0.07, 0.28, 2, 6), mat(c1));
    leg.position.set(x, 0.2, z);
    body.add(leg);
    const paw = mesh(new THREE.SphereGeometry(0.08, 6, 4), mat(c2));
    paw.scale.set(1.3, 0.55, 1);
    paw.position.set(x + 0.03, 0.04, z);
    body.add(paw);
  }
  g.add(body);
  const head = new THREE.Group();
  head.position.set(0.56, 0.78, 0);
  const skull = mesh(new THREE.SphereGeometry(0.22, 12, 9), mat(c1));
  head.add(skull);
  const snout = mesh(new THREE.CapsuleGeometry(0.1, 0.12, 3, 8), mat(c2));
  snout.rotation.z = Math.PI / 2;
  snout.position.set(0.2, -0.06, 0);
  head.add(snout);
  const nose = sphere(0.055, 0x1a1a1a, 6);
  nose.position.set(0.33, -0.03, 0);
  head.add(nose);
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.CapsuleGeometry(0.07, 0.14, 2, 6), mat(new THREE.Color(c1).multiplyScalar(0.75).getHex()));
    ear.position.set(-0.02, 0.06, s * 0.2);
    ear.rotation.x = s * 0.5;
    head.add(ear);
    const e = new THREE.Mesh(geo.eye, mat(0x1a1a1a));
    e.position.set(0.17, 0.07, s * 0.1);
    head.add(e);
    const gl = new THREE.Mesh(geo.glint, mat(0xffffff));
    gl.position.set(0.2, 0.09, s * 0.1 + 0.01);
    head.add(gl);
  }
  // kulak küpesi (aşılı sokak köpeği)
  const tag = box(0.03, 0.07, 0.07, 0xf2c230);
  tag.position.set(-0.02, -0.05, 0.28);
  head.add(tag);
  g.add(head);
  const tail = new THREE.Group();
  tail.position.set(-0.55, 0.6, 0);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.15, 0.14, 0), new THREE.Vector3(-0.2, 0.32, 0)]);
  tail.add(mesh(new THREE.TubeGeometry(curve, 8, 0.05, 6), mat(c1)));
  g.add(tail);
  g.userData.dog = true;
  head.userData.dynamic = true;
  tail.userData.dynamic = true;
  body.userData.dynamic = true;
  mergeColored(head);
  mergeColored(tail);
  mergeColored(body);
  return { group: g, tail, head, body };
}

// ---------- Rıhtım balıkçısı ----------
export function buildFisherman(seed: number): { group: THREE.Group; float: THREE.Object3D; rod: THREE.Object3D } {
  const g = new THREE.Group();
  const p = buildPerson({ seed: seed * 91 + 5, rigid: true });
  g.add(p.group);
  // olta
  const rod = new THREE.Group();
  rod.position.set(0.28, 1.0, 0.25);
  const stick = mesh(new THREE.CylinderGeometry(0.012, 0.03, 3.2, 5), mat(0x3b2a20));
  stick.position.y = 1.6;
  rod.add(stick);
  rod.rotation.x = 0.95;
  rod.userData.dynamic = true;
  g.add(rod);
  // kova ve tabure
  const bucket = cyl(0.2, 0.16, 0.32, [0x2f6fa3, 0xe84a3b, 0x23a38f][seed % 3], 10);
  bucket.position.set(-0.6, 0.16, 0.1);
  g.add(bucket);
  const water = cyl(0.17, 0.17, 0.02, 0x8fd3ff, 10);
  water.position.set(-0.6, 0.31, 0.1);
  g.add(water);
  // misina + şamandıra (suda)
  const float = new THREE.Group();
  const bob = sphere(0.09, 0xe84a3b, 8);
  float.add(bob);
  const top = sphere(0.06, 0xffffff, 6);
  top.position.y = 0.07;
  float.add(top);
  float.position.set(0.28, -0.75, 3.1);
  float.userData.dynamic = true;
  g.add(float);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 2.9, 3), mat(0xffffff, { transparent: true, opacity: 0.6 }));
  line.position.set(0.28, 0.72, 2.95);
  line.rotation.x = -0.12;
  line.castShadow = false;
  g.add(line);
  mergeColored(g);
  mergeColored(float, false);
  return { group: g, float, rod };
}

// ---------- Güvercin ----------
export function buildPigeon(seed: number): { group: THREE.Group; head: THREE.Object3D; wl: THREE.Object3D; wr: THREE.Object3D } {
  const cols = [0x8e97a3, 0x6f7884, 0xb9bec6, 0x9a8f86];
  const c = cols[seed % cols.length];
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.13, 8, 6), mat(c));
  body.scale.set(1.5, 1, 1);
  body.position.y = 0.17;
  g.add(body);
  const tail = mesh(new THREE.ConeGeometry(0.07, 0.2, 4), mat(new THREE.Color(c).multiplyScalar(0.7).getHex()));
  tail.rotation.z = Math.PI / 2 + 0.3;
  tail.position.set(-0.24, 0.2, 0);
  g.add(tail);
  for (const s of [-1, 1]) g.add(at(cyl(0.012, 0.012, 0.1, 0xe8774a, 4), 0.02, 0.05, s * 0.05));
  const head = new THREE.Group();
  head.position.set(0.17, 0.27, 0);
  head.add(mesh(new THREE.SphereGeometry(0.075, 8, 6), mat(new THREE.Color(c).multiplyScalar(0.85).getHex())));
  const neck = mesh(new THREE.SphereGeometry(0.06, 6, 4), mat(0x4f8a7a));
  neck.position.set(-0.03, -0.07, 0);
  head.add(neck);
  const beak = mesh(new THREE.ConeGeometry(0.022, 0.07, 4), mat(0x3b3b3b));
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.09, -0.01, 0);
  head.add(beak);
  head.userData.dynamic = true;
  g.add(head);
  const mkWing = (s: number) => {
    const piv = new THREE.Group();
    piv.position.set(0, 0.22, s * 0.09);
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.3), mat(new THREE.Color(c).multiplyScalar(0.8).getHex()));
    w.position.z = s * 0.15;
    piv.add(w);
    piv.userData.dynamic = true;
    piv.visible = false;
    return piv;
  };
  const wl = mkWing(1);
  const wr = mkWing(-1);
  g.add(wl, wr);
  mergeColored(g);
  mergeColored(head, false);
  return { group: g, head, wl, wr };
}

// ---------- Rıhtım donanımı: taş kenar, babalar, can simitleri ----------
export function buildQuayProps(x0: number, x1: number): THREE.Group {
  const g = new THREE.Group();
  const len = x1 - x0;
  const cx = (x0 + x1) / 2;
  // taş kenar şeridi
  g.add(at(box(len, 0.14, 0.55, 0xe6dfd2), cx, 0.13, 12.62));
  // yosunlu su çizgisi
  g.add(at(box(len, 0.35, 0.62, 0x6f7f5e), cx, -0.72, 12.9));
  for (let x = x0 + 3; x < x1; x += 7) {
    // baba (halat direği)
    g.add(at(cyl(0.2, 0.26, 0.5, 0x2b2b2b, 10, { metal: 0.5, rough: 0.5 }), x, 0.42, 12.62));
    g.add(at(cyl(0.3, 0.3, 0.1, 0x2b2b2b, 10, { metal: 0.5, rough: 0.5 }), x, 0.7, 12.62));
    g.add(at(cyl(0.21, 0.24, 0.1, 0xf2c230, 10), x, 0.42, 12.62));
  }
  for (let x = x0 + 6.5; x < x1; x += 14) {
    // can simidi
    const ring = mesh(new THREE.TorusGeometry(0.28, 0.09, 6, 14), mat(0xe84a3b));
    ring.position.set(x, 0.72, 12.3);
    g.add(ring);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const band = box(0.12, 0.2, 0.2, 0xffffff);
      band.position.set(x + Math.cos(a) * 0.28, 0.72 + Math.sin(a) * 0.28, 12.3);
      band.rotation.z = a + Math.PI / 2;
      g.add(band);
    }
  }
  mergeStatic(g);
  return g;
}

/** Zemine yumuşak gölge şeridi (duvar dibi kararması) */
export function aoStripMaterial(): THREE.MeshBasicMaterial {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 64;
  const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, 'rgba(20,12,30,0.42)');
  gr.addColorStop(0.5, 'rgba(20,12,30,0.12)');
  gr.addColorStop(1, 'rgba(20,12,30,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 64);
  const t = new THREE.CanvasTexture(c);
  return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });
}

/** Rögar kapağı ve yaprak öbekleri */
export function buildStreetDecals(x0: number, x1: number): THREE.Group {
  const g = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const x = c.getContext('2d')!;
  x.fillStyle = '#4a4744';
  x.beginPath(); x.arc(48, 48, 46, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#2f2c2a'; x.lineWidth = 5; x.stroke();
  x.strokeStyle = '#66625e'; x.lineWidth = 3;
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI; x.beginPath(); x.moveTo(48 + Math.cos(a) * 36, 48 + Math.sin(a) * 36); x.lineTo(48 - Math.cos(a) * 36, 48 - Math.sin(a) * 36); x.stroke(); }
  x.beginPath(); x.arc(48, 48, 22, 0, Math.PI * 2); x.stroke();
  const mt = new THREE.CanvasTexture(c);
  mt.colorSpace = THREE.SRGBColorSpace;
  const mm = new THREE.MeshStandardMaterial({ map: mt, transparent: true, roughness: 0.7, metalness: 0.3 });
  for (let px = x0 + 9; px < x1; px += 19) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), mm);
    m.rotation.x = -Math.PI / 2;
    m.position.set(px, 0.012, 4.6 + ((px * 7) % 3));
    m.receiveShadow = true;
    g.add(m);
  }
  // yapraklar
  const leafGeo = new THREE.CircleGeometry(0.09, 5);
  const r = mulberry(77);
  const leafCols = [0xd98a2b, 0xc25e33, 0xe8b23a, 0x9a7a36];
  for (let k = 0; k < 70; k++) {
    const m = new THREE.Mesh(leafGeo, mat(leafCols[k % 4]));
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = r() * 6;
    const cl = x0 + r() * (x1 - x0);
    const near = r() < 0.5;
    m.position.set(cl, near ? 0.115 : 0.014, near ? 9.2 + r() * 2.6 : 3.2 + r() * 0.6 + (r() < 0.3 ? 5 : 0));
    m.scale.set(1.4, 0.8, 1);
    m.castShadow = false;
    g.add(m);
  }
  // sokak eşyaları (hazır modeller): yangın musluğu, koli yığınları, çöp konteyneri
  for (let px = x0 + 4; px < x1; px += 21) g.add(kit('firehydrant', 3.6, px, 0.1, 2.75, r() * 6));
  for (let px = x0 + 13; px < x1; px += 27) {
    g.add(kit('box_A', 3.2, px, 0.1, 10.9, 0.3));
    g.add(kit('box_B', 3.2, px + 0.75, 0.1, 11.05, -0.4));
    g.add(kit('box_B', 3.0, px + 0.1, 0.1 + 0.56, 10.9, 0.9));
  }
  g.add(kit('dumpster', 3.4, x0 + 2, 0.1, 1.2, 0.1));
  for (let px = x0 + 18; px < x1; px += 33) g.add(kit('wheelbarrow', 3.2, px, 0.1, 11.3, 0.9));
  for (let px = x0 - 10; px < x1 + 10; px += 9) g.add(kit(['rock_single_A', 'rock_single_B', 'rock_single_C'][Math.floor(r() * 3)], 5 + r() * 3, px + r() * 4, -0.85, 13.5 + r() * 0.8, r() * 6));
  mergeStatic(g, false);
  return g;
}

// ---------- Mevsim süsleri ----------
const _halo = new Map<string, THREE.PointsMaterial>();
/** Fener ışıması: gece beliren yumuşak hale (ortak malzeme, gece opaklığını World yönetir).
 *  Aynı renkteki tüm haleler tek nokta bulutu olarak, tek çizimde gösterilir. */
function haloMaterial(color: string): THREE.PointsMaterial {
  let m = _halo.get(color);
  if (!m) {
    m = new THREE.PointsMaterial({ map: glowTexture(color), size: 1.5, sizeAttenuation: true, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending });
    m.userData.nightGlow = 0.85;
    m.userData.shared = true;
    _halo.set(color, m);
  }
  return m;
}

/** Süren mevsim etkinliğine göre sokağa eklenen süsler (hazır modellerle).
 *  Dönen grup birleştirilmiş durağan geometridir; kimlik bilinmiyorsa boş gelir. */
export function buildSeasonDecor(id: string, shops: number): THREE.Group {
  const g = new THREE.Group();
  g.name = 'season';
  const r = mulberry(id.length * 97 + 5);
  const X = (i: number) => i * SPACING;
  /** Tezgâh aralarındaki boşluk */
  const gap = (i: number) => X(i) + SPACING / 2;
  const flags = ['flag_red', 'flag_yellow', 'flag_blue'];
  const flagPole = (x: number, z: number, k: number, h = 4.2) => {
    g.add(at(cyl(0.05, 0.06, h, 0x6b4a2f, 6), x, 0.1 + h / 2, z));
    g.add(kit(flags[k % 3], 5.2, x, 0.1 + h - 1.45, z, Math.PI / 2));
  };
  /** Işıyan fener: gece parlayan hale (büyük fenerlerde) + yerde ışık havuzu */
  const halos = new Map<string, number[]>();
  const lit = (x: number, y: number, z: number, color = '#ffc45c', halo = true, pool = 3.0) => {
    if (halo) {
      if (!halos.has(color)) halos.set(color, []);
      halos.get(color)!.push(x, y, z);
    }
    if (pool > 0) {
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(pool, pool), lampGlowMaterial());
      gl.rotation.x = -Math.PI / 2;
      gl.position.set(x, 0.13, z);
      gl.castShadow = false;
      g.add(gl);
    }
  };
  /** Ayaklı fener (kol sokağa bakar) */
  const lanternPost = (x: number, z: number, color?: string) => {
    const S = 1.0;
    g.add(kit('post_lantern', S, x, 0.1, z, Math.PI));
    lit(x, 0.1 + 2.2 * S, z - 1.03 * S, color);
  };
  const standing = (x: number, z: number, sc = 0.75, color?: string) => {
    g.add(kit('lantern_standing', sc, x, 0.1, z, r() * 3));
    lit(x, 0.1 + 0.5 * sc, z, color, false, 1.8);
  };
  // küçük şenlik köşesi: sokağın sol ucunda, rıhtım kaldırımında
  const corner = (tents: number, sc = 4.4) => {
    g.add(kit('tent', sc, -7.4, 0.1, 10.7, 0.3));
    if (tents > 1) g.add(kit('tent', sc * 0.85, -4.3, 0.1, 11.0, -0.35));
  };
  /** Tezgâh kaldırımının sokak kenarı: süsler burada ekranın ortasında görünür */
  const CURB = 2.9;
  /** Lambaların (X+3.5) yanına gelecek biçimde aralık konumu */
  const post = (i: number) => gap(i) - 1.05;
  if (id === 'kis') {
    // fenerli direkler, tezgâh aralarında fener ve mumlar, sıcak içecek çadırı
    for (let i = -1; i < shops; i++) {
      if (i % 2 === 0) lanternPost(post(i), CURB);
      else {
        standing(gap(i) + 0.4, 0.95);
        g.add(kit('candle_triple', 0.55, gap(i) - 0.3, 0.1, 1.1, r() * 3));
      }
    }
    for (let i = 0; i < shops; i += 3) lanternPost(gap(i) - 0.5, 10.6);
    corner(1);
    g.add(kit('barrel', 4.2, -5.6, 0.1, 10.2));
    standing(-9.1, 10.9, 0.8);
  } else if (id === 'ramazan') {
    // direklere asılı fenerler (sıcak ve mavi), mum öbekleri, iftar çadırı ve sofraları
    for (let i = -1; i < shops; i++) {
      const x = post(i);
      g.add(at(cyl(0.05, 0.06, 4.4, 0x3a2a20, 6), x, 2.3, CURB));
      g.add(at(box(0.07, 0.07, 1.0, 0x3a2a20), x, 4.42, CURB - 0.45));
      g.add(kit('lantern_hanging', 0.62, x, 4.4, CURB - 0.9));
      lit(x, 3.85, CURB - 0.9, i % 2 === 0 ? '#ffc45c' : '#7fd6ff');
      if (i % 2 !== 0) {
        g.add(kit('candle_triple', 0.55, gap(i) + 0.3, 0.1, 0.95, r() * 3));
        g.add(kit('candle', 0.5, gap(i) - 0.2, 0.1, 1.1));
        lit(gap(i) + 0.2, 0.62, 1.0, '#ffc45c', false, 1.4);
      }
    }
    corner(1, 4.8);
    for (const [dx, dz] of [[2.2, -0.6], [3.6, 0.3]] as const) g.add(kit('table_round_A_small', 0.8, -7.4 + dx, 0.1, 10.7 + dz));
    standing(-9.3, 10.9, 0.8);
  } else if (id === 'bahar') {
    // renkli bayrak direkleri ve çiçek öbekleri
    const petals = [0xe94f64, 0xf7c331, 0xb084cc, 0xff8fb1, 0xffffff];
    const flowers = (bx: number, bz: number, k: number) => {
      g.add(kit('bush', 0.85, bx, 0.1, bz, r() * 3));
      for (let q = 0; q < 7; q++) {
        const a = q * 0.9 + r();
        g.add(at(sphere(0.11, petals[(q + k + 5) % petals.length], 6), bx + Math.cos(a) * 0.3, 0.6 + (q % 2) * 0.12, bz + Math.sin(a) * 0.3));
      }
    };
    for (let i = -1; i < shops; i++) {
      flagPole(post(i), CURB, i + 9);
      flowers(post(i) - 0.55, CURB - 0.1, i);
      if (i % 2 === 0) flowers(gap(i) + 1.1, 11.0, i + 2);
    }
    corner(1);
  } else if (id === 'yaz') {
    // festival çadırları, bayraklar, fıçılar ve oturma köşeleri
    for (let i = -1; i < shops; i++) flagPole(post(i), CURB, i + 9, i % 2 === 0 ? 4.8 : 4.0);
    corner(2);
    g.add(kit('barrel', 4.4, -5.9, 0.1, 10.0));
    g.add(kit('barrel', 4.4, -5.4, 0.1, 10.15));
    g.add(kit('crate_open', 3.6, -9.4, 0.1, 10.4, 0.5));
    for (let i = 1; i < shops; i += 3) {
      g.add(kit('table_round_A_small', 0.8, gap(i) + 0.2, 0.1, 11.0));
      g.add(kit('chair_stool_wood', 0.9, gap(i) - 0.9, 0.1, 11.1));
      g.add(kit('chair_stool_wood', 0.9, gap(i) + 1.3, 0.1, 10.9));
    }
  } else if (id === 'sonbahar') {
    // balkabakları, hasat kasaları ve sararmış ağaçlar
    for (let i = -1; i < shops; i++) {
      const x = gap(i);
      const big = i % 2 === 0;
      g.add(kit(big ? 'pumpkin_orange' : 'pumpkin_yellow', 0.72, x - 0.25, 0.1, 0.95, r() * 3));
      g.add(kit(big ? 'pumpkin_yellow_small' : 'pumpkin_orange_small', 0.7, x + 0.35, 0.1, 1.15, r() * 3));
      if (i % 2 !== 0) {
        g.add(kit('crate_open', 3.4, post(i), 0.1, CURB - 0.1, r() * 3));
        g.add(kit('pumpkin_orange_small', 0.62, post(i) - 0.75, 0.1, CURB, r() * 3));
        g.add(kit('pumpkin_yellow', 0.55, post(i) + 0.05, 0.62, CURB - 0.1, r() * 3));
      }
      if (i % 3 === 0) {
        g.add(kit('crate_open', 3.4, x + 0.2, 0.1, 10.9, r() * 3));
        g.add(kit('sack', 5.5, x + 1.0, 0.1, 11.1, r() * 3));
      }
    }
    g.add(kit('tree_pine_orange_small', 0.72, -7.0, 0.35, 11.2));
    g.add(kit('tree_pine_yellow_medium', 0.5, -9.6, 0.3, 10.4));
    g.add(kit('wheelbarrow', 3.6, -4.6, 0.1, 10.6, 0.6));
    g.add(kit('pumpkin_orange', 0.8, -4.65, 0.55, 10.55));
  }
  mergeStatic(g);
  for (const [color, pts] of halos) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const p = new THREE.Points(geo, haloMaterial(color));
    p.frustumCulled = false;
    g.add(p);
  }
  return g;
}
