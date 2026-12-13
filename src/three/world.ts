// 3D dünya: sahne, kamera, ışık, gün/gece, hava, insanlar, kediler, etkileşim.
import * as THREE from 'three';
import { SHOPS, DECOR, DISTRICTS, recipeCount, type Lang } from '../game/data.ts';
import { windowGlow } from './kit.ts';
import { nightAmount } from '../game/economy.ts';
import type { Game } from '../game/sim.ts';
import {
  buildShop, buildPlot, buildBuilding, buildPerson, buildHeldItem, buildCat, buildFerry,
  buildLamp, buildBench, buildFlowerPot, buildCatHouse, buildFountain, animFountain, buildTree, buildMusician,
  buildBalloonSeller, buildTram, buildCloud, buildShopTier, buildLandmark, setWinterLook, buildDog, prepareCityMaterial, buildHills, buildSeasonDecor, buildQuayProps, aoStripMaterial, buildStreetDecals, nightMaterials, mat, box, SPACING, type ShopModel, type PersonModel,
} from './models.ts';
import { cobbleTexture, sidewalkTexture, glowTexture, shadowBlobTexture } from './textures.ts';
import { mergeStatic, disposeMerged, disposeTree } from './merge.ts';
import { audio } from '../audio.ts';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { createWaterMaterial, FinalShader, type WaterUniforms } from './fx.ts';
import { WeatherFx } from './weather.ts';
import { Wildlife } from './wildlife.ts';

/** Kare başına yeniden renk nesnesi üretmemek için sabitler */
const C = {
  white: new THREE.Color(0xffffff),
  day: new THREE.Color(0xffe9c8), dusk: new THREE.Color(0xff9a55), moon: new THREE.Color(0x9fb4ff),
  hemiDay: new THREE.Color(0xa9d4ff), hemiDusk: new THREE.Color(0xc9a6e0), hemiNight: new THREE.Color(0x6474b8),
  groundDay: new THREE.Color(0xb9a58c), groundNight: new THREE.Color(0x2a2440),
  skyTop: new THREE.Color(0x4aa3f5), skyTopDusk: new THREE.Color(0x5a55b0), skyTopNight: new THREE.Color(0x0a1030),
  skyBot: new THREE.Color(0xcfe9ff), skyBotDusk: new THREE.Color(0xffa36b), skyBotNight: new THREE.Color(0x1d2552),
  gray: new THREE.Color(0x8995a3), grayNight: new THREE.Color(0x1a1e2a),
  snowSky: new THREE.Color(0xc9d3de), snowSkyNight: new THREE.Color(0x2a3350),
  duskWater: new THREE.Color(0xff9d6e),
  tintDusk: new THREE.Color(1.06, 0.98, 0.9), tintNight: new THREE.Color(0.94, 0.97, 1.08),
};
const T1 = new THREE.Color();
/** Semtlere göre binaların hafif renk tonu (hazır modeller tek doku paylaşır) */
const DISTRICT_TINT = [0xffffff, 0xe9f0ff, 0xffeedd, 0xffe9f2, 0xf2ffe9, 0xfff6d9];
/** Minyatür bulanıklığının en büyük yarıçapı (CSS pikseli). Hafif tutulur ki görüntü bulanık/pikselli durmasın. */
const BLUR_PX = 2.6;

const _slot = new THREE.Vector3();
const _face = new THREE.Vector3();

/** Varsayılan kamera uzaklığı: tezgâh ve müşteriler parmakla rahat seçilecek kadar yakın */
const PORTRAIT_DIST = 25;
const LANDSCAPE_DIST = 23;

const STREET_MIN = -12;
const STREET_MAX = (SHOPS.length - 1) * SPACING + 10;
const LANE_MIN = 4.2;
const LANE_MAX = 8.2;

type PState = 'toShop' | 'queue' | 'leave' | 'pass' | 'order';

interface Person {
  m: PersonModel;
  state: PState;
  shop: number;
  target: THREE.Vector3;
  speed: number;
  phase: number;
  wait: number;
  held: THREE.Object3D | null;
  special?: 'critic' | 'generous';
  queueIdx: number;
  waypoints: THREE.Vector3[];
  mood: THREE.Sprite | null;
  moodT: number;
  /** Elle servis bekleyen müşterinin kimliği (oyun mantığındaki HandCustomer.id) */
  order?: number;
  /** Sipariş baloncuğunun dünya konumu (her karede güncellenir) */
  anchor?: THREE.Vector3;
}

interface Cat {
  id: number;
  c: ReturnType<typeof buildCat>;
  target: THREE.Vector3;
  mode: 'walk' | 'sit' | 'sleep';
  t: number;
  pet: number;
  hearts: THREE.Sprite | null;
}

export interface WorldCallbacks {
  onShopTap: (i: number) => void;
  onPlotTap: (i: number) => void;
  onCatTap: (screen: { x: number; y: number }, id: number) => void;
  onSpecialTap: (screen: { x: number; y: number }) => void;
  onDogTap: (screen: { x: number; y: number }, id: number) => void;
  onServe: (shop: number) => void;
}

export class World {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  private game: Game;
  private cb: WorldCallbacks;
  private lang: Lang;
  private t = 0;

  // kamera
  camTarget = new THREE.Vector3(0, 0, 2.5);
  private camX = 0;
  private camVel = 0;
  private dist = 30;
  private distTarget = 30;
  private az = 0.42;
  private el = 0.68;
  private focusX: number | null = null;

  // ışık
  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private sky: THREE.Mesh;
  private stars: THREE.Points;
  private fog: THREE.Fog;

  // içerik
  private slots: THREE.Group[] = [];
  private shopModels: (ShopModel | null)[] = [];
  private slotState: string[] = [];
  private shopTier: number[] = SHOPS.map(() => -1);
  private seasonId = '';
  private seasonGroup: THREE.Group | null = null;
  private buildings = new THREE.Group();
  private decorGroups: THREE.Group[] = [];
  private decorState: boolean[] = [];
  private people: Person[] = [];
  /** Elle servis bekleyen müşteriler: kimlik → kişi */
  private handPeople = new Map<number, Person>();
  private orderPts: { id: number; shop: number; v: THREE.Vector3 }[] = [];
  private queues: Person[][] = SHOPS.map(() => []);
  private spawnCd: number[] = SHOPS.map(() => 0);
  private passCd = 0;
  private cats: Cat[] = [];
  private dogs: { id: number; d: ReturnType<typeof buildDog>; x0: number; target: THREE.Vector3; mode: 'sleep' | 'walk' | 'sit'; t: number; wag: number; hearts: THREE.Sprite | null }[] = [];
  private ferry: THREE.Group;
  private ferryX = -60;
  private tram: THREE.Group | null = null;
  private tramX = -40;
  private weather: WeatherFx;
  private wildlife!: Wildlife;
  private clouds: THREE.Group[] = [];
  private fountainJets: THREE.Object3D | null = null;
  private balloon: THREE.Group | null = null;
  private musician: ReturnType<typeof buildMusician> | null = null;
  private fireworks: { p: THREE.Points; v: Float32Array; life: number }[] = [];
  private fwCd = 3;
  private stringLights: THREE.InstancedMesh | null = null;
  private district = -1;
  private raycaster = new THREE.Raycaster();
  private blobTex = shadowBlobTexture();
  private blobMat: THREE.MeshBasicMaterial | null = null;
  private blobGeo: THREE.BufferGeometry | null = null;
  private quality: 'high' | 'low';
  private heartTex: THREE.CanvasTexture;
  private special: Person | null = null;
  private ambT = 0;
  private gullT = 8;
  private composer: EffectComposer | null = null;
  private bloom: UnrealBloomPass | null = null;
  private fx: ShaderPass | null = null;
  private waterU!: WaterUniforms;
  private waterDeep = new THREE.Color(0x1f78a8);
  private waterShallow = new THREE.Color(0x4fd0d6);
  private nightGlowMats: { m: THREE.MeshBasicMaterial; k: number }[] = [];
  // uyarlanır çözünürlük
  private adaptive: boolean;
  private basePR = 1;
  private prStep = 0;
  private prCeil = 0;
  private fAcc = 0;
  private fN = 0;
  private fLast = 0;
  private goodWin = 0;

  constructor(container: HTMLElement, game: Game, lang: Lang, quality: 'high' | 'low', cb: WorldCallbacks, adaptive = false) {
    this.adaptive = adaptive;
    this.game = game;
    this.cb = cb;
    this.lang = lang;
    this.quality = quality;
    // Yüksek kalitede kenar yumuşatma son işlem hedefinde (MSAA) yapılır
    this.renderer = new THREE.WebGLRenderer({ antialias: quality === 'low', powerPreference: 'high-performance', stencil: false });
    // Keskinlik önceliklidir: yüksekte en çok 2×, düşükte en çok 1,75× (eskiden 1,25× idi ve pikselli görünüyordu)
    this.basePR = Math.min(window.devicePixelRatio, quality === 'high' ? 2 : 1.75);
    this.renderer.setPixelRatio(this.basePR);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.info.autoReset = false; // kare başına toplam çizim çağrısını ölçebilmek için
    this.renderer.domElement.setAttribute('role', 'img');
    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(36, 1, 0.5, 400);
    if (quality === 'high') {
      const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
      this.composer = new EffectComposer(this.renderer, rt);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.6, 0.82);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
      this.fx = new ShaderPass(FinalShader);
      this.composer.addPass(this.fx);
    }
    this.fog = new THREE.Fog(0xcfe9ff, 60, 150);
    this.scene.fog = this.fog;

    // ışıklar
    this.hemi = new THREE.HemisphereLight(0xa9d4ff, 0xb9a58c, 1.05);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffe9c8, 3.2);
    this.sun.castShadow = true;
    const sm = quality === 'high' ? 2048 : 1536;
    this.sun.shadow.mapSize.set(sm, sm);
    const sc = this.sun.shadow.camera;
    sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 120;
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.03;
    this.sun.shadow.radius = 2.5;
    this.scene.add(this.sun, this.sun.target);

    // gökyüzü
    this.sky = new THREE.Mesh(
      new THREE.SphereGeometry(300, 24, 12),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: { top: { value: new THREE.Color(0x6fb7ff) }, bottom: { value: new THREE.Color(0xcfe9ff) } },
        vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.15,0.0,1.0); gl_FragColor = vec4(mix(bottom, top, h),1.0);}',
      }),
    );
    this.scene.add(this.sky);
    const sp = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      const a = Math.random() * Math.PI * 2;
      const e = 0.15 + Math.random() * 1.2;
      sp[i * 3] = Math.cos(a) * Math.cos(e) * 280;
      sp[i * 3 + 1] = Math.sin(e) * 280;
      sp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 280;
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    this.scene.add(this.stars);

    this.buildGround();
    this.buildWater();
    this.ferry = buildFerry();
    this.ferry.position.set(-60, -0.2, 26);
    this.scene.add(this.ferry);
    this.scene.add(this.buildings);
    this.weather = new WeatherFx(this.scene, quality === 'low', STREET_MIN, STREET_MAX);
    for (let i = 0; i < 5; i++) {
      const c = buildCloud(i * 31 + 7);
      c.position.set(-30 + i * 25, 26 + Math.random() * 8, -40 - Math.random() * 30);
      this.clouds.push(c);
      this.scene.add(c);
    }
    this.wildlife = new Wildlife(this.scene);

    for (let i = 0; i < SHOPS.length; i++) {
      const slot = new THREE.Group();
      slot.position.set(i * SPACING, 0, 0);
      this.scene.add(slot);
      this.slots.push(slot);
      this.shopModels.push(null);
      this.slotState.push('');
    }
    this.buildDecor();
    const seen = new Set<THREE.Material>();
    for (const g of this.decorGroups) g.traverse((o) => {
      const mt = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
      if (mt && !Array.isArray(mt) && mt.userData?.nightGlow && !seen.has(mt)) { seen.add(mt); this.nightGlowMats.push({ m: mt, k: mt.userData.nightGlow as number }); }
    });
    for (let k = 0; k < 2; k++) {
      const d = buildDog(k);
      const x0 = k === 0 ? 5 : 26;
      d.group.position.set(x0, 0.1, k === 0 ? 2.4 : 10.4);
      d.group.rotation.y = k === 0 ? 0.4 : -2.4;
      this.scene.add(d.group);
      this.dogs.push({ id: k, d, x0, target: d.group.position.clone(), mode: 'sleep', t: 8 + Math.random() * 10, wag: 0, hearts: null });
    }
    this.heartTex = makeHeartTexture();


    this.setDistrict(game.s.prestiges % DISTRICTS.length);
    this.syncShops();
    // elle servis: servis edilen müşteri ürünüyle, sabrı biten kızgın gider
    game.on((e) => {
      if (e.type !== 'hand-served' && e.type !== 'customer-left') return;
      const p = this.handPeople.get(e.id);
      if (p) this.sendAway(p, e.type === 'hand-served');
    });
    this.bindInput();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.camX = this.homeX();
  }

  setLang(lang: Lang) {
    this.lang = lang;
    this.slotState = this.slotState.map(() => '');
    this.syncShops();
  }

  // ---------- Zemin ve çevre ----------
  private buildGround() {
    const len = STREET_MAX - STREET_MIN + 60;
    const cx = (STREET_MAX + STREET_MIN) / 2;
    const street = new THREE.Mesh(new THREE.PlaneGeometry(len, 6), new THREE.MeshStandardMaterial({ map: cobbleTexture(), roughness: 0.95 }));
    (street.material as THREE.MeshStandardMaterial).map!.repeat.set(len / 3, 2);
    street.rotation.x = -Math.PI / 2;
    street.position.set(cx, 0, 6);
    street.receiveShadow = true;
    this.scene.add(street);
    const swTex = sidewalkTexture();
    swTex.repeat.set(len / 2, 1.5);
    const swMat = new THREE.MeshStandardMaterial({ map: swTex, roughness: 0.95 });
    const sw1 = new THREE.Mesh(new THREE.BoxGeometry(len, 0.2, 3.3), swMat);
    sw1.position.set(cx, 0.0, 1.35);
    sw1.receiveShadow = true;
    this.scene.add(sw1);
    const sw2 = new THREE.Mesh(new THREE.BoxGeometry(len, 0.2, 3.6), swMat);
    sw2.position.set(cx, 0.0, 10.8);
    sw2.receiveShadow = true;
    this.scene.add(sw2);
    // bordür
    for (const z of [3.0, 9.0]) {
      const k = box(len, 0.25, 0.25, 0xd8d0c4);
      k.position.set(cx, 0.05, z);
      this.scene.add(k);
    }
    // arka zemin
    const back = new THREE.Mesh(new THREE.PlaneGeometry(len, 60), mat(0x8c8278));
    back.rotation.x = -Math.PI / 2;
    back.position.set(cx, -0.01, -30);
    back.receiveShadow = true;
    this.scene.add(back);
    // rıhtım duvarı
    const wall = box(len, 1.4, 0.6, 0xbdb3a3);
    wall.position.set(cx, -0.6, 12.9);
    this.scene.add(wall);
    // korkuluk
    const railM = mat(0x2d3a35, { metal: 0.5, rough: 0.5 });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.08), railM);
    rail.position.set(cx, 1.0, 12.4);
    this.scene.add(rail);
    const rail2 = rail.clone();
    rail2.position.y = 0.55;
    this.scene.add(rail2);
    const postGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.0, 5);
    const posts = new THREE.InstancedMesh(postGeo, railM, Math.ceil(len / 1.5));
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < posts.count; i++) {
      m4.makeTranslation(cx - len / 2 + i * 1.5, 0.5, 12.4);
      posts.setMatrixAt(i, m4);
    }
    this.scene.add(posts);
    // rıhtım donanımı, zemin detayları, duvar dibi gölgesi
    this.scene.add(buildQuayProps(STREET_MIN - 20, STREET_MAX + 20));
    this.scene.add(buildStreetDecals(STREET_MIN, STREET_MAX));
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.4), aoStripMaterial());
    ao.rotation.x = -Math.PI / 2;
    ao.position.set(cx, 0.108, 1.2);
    ao.renderOrder = 1;
    this.scene.add(ao);
    const ao2 = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.9), aoStripMaterial());
    ao2.rotation.x = Math.PI / 2;
    ao2.rotation.y = Math.PI;
    ao2.position.set(cx, 0.012, 8.42);
    ao2.renderOrder = 1;
    this.scene.add(ao2);
    // uzak tepe
    this.scene.add(buildHills(STREET_MIN - 40, STREET_MAX + 40));
  }

  private buildWater(): THREE.Mesh {
    const len = STREET_MAX - STREET_MIN + 200;
    const geo = new THREE.PlaneGeometry(len, 120, 48, 16);
    geo.rotateX(-Math.PI / 2);
    const mat2 = createWaterMaterial(this.quality === 'low');
    this.waterU = mat2.uniforms as WaterUniforms;
    const m = new THREE.Mesh(geo, mat2);
    m.position.set((STREET_MAX + STREET_MIN) / 2, -0.7, 13 + 60);
    m.frustumCulled = false;
    this.scene.add(m);
    return m;
  }

  /** Mevsim süslerini kurar/kaldırır */
  private setSeason(id: string) {
    this.seasonId = id;
    if (this.seasonGroup) {
      this.seasonGroup.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        const n = m && !Array.isArray(m) ? m.userData?.night : null;
        if (n) { const k = nightMaterials.indexOf(n); if (k >= 0) nightMaterials.splice(k, 1); }
      });
      this.scene.remove(this.seasonGroup);
      disposeTree(this.seasonGroup);
      this.seasonGroup = null;
    }
    if (!id) return;
    this.seasonGroup = buildSeasonDecor(id, SHOPS.length);
    this.scene.add(this.seasonGroup);
    // fener haleleri ortak malzemedir: gece listesine bir kez eklenir
    this.seasonGroup.traverse((o) => {
      const mt = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
      if (mt && !Array.isArray(mt) && mt.userData?.nightGlow && !this.nightGlowMats.some((x) => x.m === mt)) this.nightGlowMats.push({ m: mt, k: mt.userData.nightGlow as number });
    });
  }

  setDistrict(idx: number) {
    if (idx === this.district) return;
    this.district = idx;
    const d = DISTRICTS[idx];
    // binaları yeniden kur
    disposeMerged(this.buildings);
    for (const c of [...this.buildings.children]) {
      this.buildings.remove(c);
      if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).geometry.dispose();
    }
    nightMaterials.length = 0;
    prepareCityMaterial(DISTRICT_TINT[idx % DISTRICT_TINT.length]);
    for (let i = -2; i < SHOPS.length + 2; i++) {
      if (i >= -1) {
        const b = buildBuilding(idx * 1000 + i * 17 + 3, SPACING, true);
        b.position.set(i * SPACING, 0, -3.35);
        this.buildings.add(b);
      }
      // ikinci sıra
      const b2 = buildBuilding(idx * 1000 + i * 29 + 11);
      b2.position.set(i * SPACING + SPACING / 2, 0, -10);
      b2.scale.set(1, 1.3, 1);
      this.buildings.add(b2);
    }
    // uzak kule ve kubbeler (genel siluet)
    const far = new THREE.Group();
    const fm = mat(0xa9b4c2);
    for (let k = 0; k < 6; k++) {
      const x = -10 + k * 14;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3 + (k % 3), 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), fm);
      dome.position.set(x, 9 + (k % 2) * 3, -32);
      far.add(dome);
      const base = new THREE.Mesh(new THREE.BoxGeometry(7, 9 + (k % 2) * 3, 6), fm);
      base.position.set(x, (9 + (k % 2) * 3) / 2, -32);
      far.add(base);
      if (k % 2 === 0) {
        const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 18, 8), fm);
        tw.position.set(x + 5, 9, -31);
        far.add(tw);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.5, 8), fm);
        tip.position.set(x + 5, 19.2, -31);
        far.add(tip);
      }
    }
    this.buildings.add(far);
    // semt simgesi
    const lm = buildLandmark(d.id);
    const pos: Record<string, [number, number, number]> = {
      kadikoy: [-19, 0, 11.8], besiktas: [-16, 0, 0.5], karakoy: [-16.5, 0, -2.5], balat: [-17, 0, -3], uskudar: [-13, -0.6, 17], ortakoy: [-17.5, 0, 0],
    };
    const lp = pos[d.id] ?? [-17, 0, 0];
    lm.position.set(lp[0], lp[1], lp[2]);
    this.buildings.add(lm);
    // eski birleştirilmiş geometrileri bırak, yenilerini birleştir
    mergeStatic(this.buildings);
    this.waterDeep.setHex(d.water);
    this.waterShallow.setHex(d.water).offsetHSL(-0.045, 0.2, 0.1);
    this.waterDeep.offsetHSL(0.01, 0.1, -0.06);
    // dükkân tabelaları ve süsler yeniden eklenir
    this.slotState = this.slotState.map(() => '');
    this.syncShops();
    this.rebuildNightMats();
  }

  private rebuildNightMats() {
    // süs ve dükkânlardaki gece malzemeleri setDistrict sonrası tekrar kaydedilir
    for (const g of [...this.decorGroups, ...(this.seasonGroup ? [this.seasonGroup] : [])]) {
      g.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (m && m.userData?.night && !nightMaterials.includes(m.userData.night)) nightMaterials.push(m.userData.night);
      });
    }
  }

  // ---------- Dükkânlar ----------
  syncShops() {
    const s = this.game.s;
    const firstLocked = s.shops.findIndex((x) => x.level <= 0);
    s.shops.forEach((sh, i) => {
      const want = sh.level > 0 ? `shop-${SHOPS[i].id}-${this.lang}-r${recipeCount(sh.level)}` : i === firstLocked ? `plot-${this.lang}` : `locked`;
      if (this.slotState[i] === want) return;
      this.slotState[i] = want;
      const slot = this.slots[i];
      for (const c of [...slot.children]) {
        slot.remove(c);
        disposeTree(c);
      }
      this.shopModels[i] = null;
      if (sh.level > 0) {
        const m = buildShop(i, this.lang, recipeCount(sh.level));
        slot.add(m.group);
        this.shopModels[i] = m;
        this.shopTier[i] = -1;
      } else {
        const p = buildPlot(this.lang);
        p.userData.plotIndex = i;
        if (i !== firstLocked) p.traverse((c) => { if (c.userData.sign) c.visible = false; });
        slot.add(p);
        mergeStatic(p);
      }
    });
    // çalışanlar ve seviye süsleri
    s.shops.forEach((sh, i) => {
      const m = this.shopModels[i];
      if (!m) return;
      m.workers.forEach((w, k) => { w.visible = k < Math.min(3, sh.staff); });
      const tier = sh.level >= 200 ? 3 : sh.level >= 100 ? 2 : sh.level >= 25 ? 1 : 0;
      if (tier !== this.shopTier[i]) {
        this.shopTier[i] = tier;
        const old = m.group.getObjectByName('tier');
        if (old) m.group.remove(old);
        if (tier > 0) m.group.add(buildShopTier(tier, SHOPS[i].awning));
      }
    });
  }

  // ---------- Süsler ----------
  private buildDecor() {
    const add = (fn: () => THREE.Group) => {
      const g = fn();
      mergeStatic(g);
      g.visible = false;
      this.scene.add(g);
      this.decorGroups.push(g);
      this.decorState.push(false);
      return g;
    };
    const X = (i: number) => i * SPACING;
    // bankler
    add(() => {
      const g = new THREE.Group();
      for (const x of [2, 16, 30, 44]) { const b = buildBench(); b.position.set(x, 0.1, 10.2); g.add(b); }
      return g;
    });
    // çiçekler
    add(() => {
      const g = new THREE.Group();
      for (let i = -1; i < SHOPS.length; i++) { const f = buildFlowerPot(i + 9); f.position.set(X(i) + 3.5, 0.1, 0.4); g.add(f); }
      for (const x of [6, 20, 34, 48]) { const f = buildFlowerPot(x); f.position.set(x, 0.1, 10.6); g.add(f); }
      return g;
    });
    // fenerler
    add(() => {
      const g = new THREE.Group();
      for (let i = -1; i < SHOPS.length; i++) { const l = buildLamp(1); l.position.set(X(i) + 3.5, 0.1, 2.6); g.add(l); }
      for (const x of [9, 23, 37, 51]) { const l = buildLamp(-1); l.position.set(x, 0.1, 9.6); g.add(l); }
      return g;
    });
    // kedi evi
    add(() => { const g = new THREE.Group(); const c = buildCatHouse(); c.position.set(-5, 0.1, 1.4); c.rotation.y = 0.3; g.add(c); return g; });
    // çeşme
    add(() => { const g = new THREE.Group(); const f = buildFountain(); f.position.set(-9.5, 0.1, -0.8); g.add(f); this.fountainJets = f.children.find((c) => c.userData.fountain) ?? null; return g; });
    // ağaçlar
    add(() => {
      const g = new THREE.Group();
      for (let i = -1; i < SHOPS.length; i += 2) { const t = buildTree(i * 13 + 100); t.position.set(X(i) + 3.5, 0.1, -1.3); g.add(t); }
      for (const x of [-6, 60]) { const t = buildTree(x + 7); t.position.set(x, 0.1, 11.6); g.add(t); }
      return g;
    });
    // müzisyen
    add(() => { const g = new THREE.Group(); const m = buildMusician(); m.group.userData.dynamic = true; m.group.position.set(26.5, 0.1, 9.9); m.group.rotation.y = Math.PI; g.add(m.group); this.musician = m; return g; });
    // ışık zinciri
    add(() => {
      const g = new THREE.Group();
      const pts: THREE.Vector3[] = [];
      for (let i = -1; i < SHOPS.length; i++) {
        const a = new THREE.Vector3(X(i), 5.6, -0.2);
        const b = new THREE.Vector3(X(i) + SPACING / 2, 5.4, 9.4);
        const c = new THREE.Vector3(X(i) + SPACING, 5.6, -0.2);
        for (const [p, q] of [[a, b], [b, c]] as const) {
          for (let k = 0; k < 12; k++) {
            const f = k / 12;
            const v = p.clone().lerp(q, f);
            v.y -= Math.sin(f * Math.PI) * 1.1;
            pts.push(v);
          }
        }
        const pole = box(0.12, 5.6, 0.12, 0x2d3436);
        pole.position.set(X(i) + SPACING / 2, 2.8, 9.4);
        g.add(pole);
      }
      const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff1c1, emissive: 0xffd27a, emissiveIntensity: 0.3 });
      bulbMat.userData.night = { m: bulbMat, day: 0.3, night: 2.5 };
      const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 4), bulbMat, pts.length);
      const m4 = new THREE.Matrix4();
      const cols = [0xffd27a, 0xff8fa3, 0x8fd3ff, 0xb8ff8f];
      pts.forEach((p, k) => { m4.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(k, m4); im.setColorAt(k, new THREE.Color(cols[k % 4])); });
      g.add(im);
      this.stringLights = im;
      return g;
    });
    // tramvay rayları + tramvay
    add(() => {
      const g = new THREE.Group();
      for (const z of [6.0, 7.6]) {
        const r = box(STREET_MAX - STREET_MIN + 60, 0.06, 0.12, 0x8d8d8d, { metal: 0.8, rough: 0.3 });
        r.position.set((STREET_MAX + STREET_MIN) / 2, 0.03, z);
        g.add(r);
      }
      this.tram = buildTram();
      this.tram.userData.dynamic = true;
      mergeStatic(this.tram);
      this.tram.position.set(-40, 0, 6.8);
      g.add(this.tram);
      return g;
    });
    // balon
    add(() => { const g = new THREE.Group(); const b = buildBalloonSeller(); b.position.set(40.5, 0.1, 10); b.rotation.y = Math.PI; g.add(b); this.balloon = b; return g; });
    // martı yemliği
    add(() => {
      const g = new THREE.Group();
      const p = box(0.15, 1.4, 0.15, 0x6e4a2c); p.position.set(12, 0.8, 12.0); g.add(p);
      const bs = box(0.8, 0.35, 0.5, 0xc69c6d); bs.position.set(12, 1.6, 12.0); g.add(bs);
      return g;
    });
    // havai fişek (görsel sadece gece)
    add(() => new THREE.Group());
  }

  private syncDecor() {
    const s = this.game.s;
    DECOR.forEach((d, i) => {
      if (this.decorState[i] === s.decor[i]) return;
      this.decorState[i] = s.decor[i];
      this.decorGroups[i].visible = s.decor[i];
      if (s.decor[i] && d.id === 'gulls') this.wildlife.addGulls(8, 12);
    });
    this.syncCats();
  }

  // ---------- Kediler / martılar ----------
  private addCat() {
    const id = this.cats.length;
    const c = buildCat(id);
    const owned = this.game.s.shops.reduce((a, sh, i) => (sh.level > 0 ? i : a), 0);
    c.group.position.set(-4 + Math.random() * (owned + 1) * SPACING, 0.1, 1 + Math.random() * 1.5);
    this.scene.add(c.group);
    this.cats.push({ id, c, target: c.group.position.clone(), mode: 'sit', t: Math.random() * 4, pet: 0, hearts: null });
  }

  private syncCats() {
    const s = this.game.s;
    const want = Math.min(10, 2 + DECOR.reduce((a, d, i) => a + (s.decor[i] ? d.cats ?? 0 : 0), 0));
    while (this.cats.length < want) this.addCat();
    while (this.cats.length > want) {
      const c = this.cats.pop()!;
      this.scene.remove(c.c.group);
    }
  }

  // ---------- İnsanlar ----------
  private glowCache = new Map<string, THREE.Texture>();
  private specialGlow(kind: 'critic' | 'generous'): THREE.Texture {
    let t = this.glowCache.get(kind);
    if (!t) {
      t = glowTexture(kind === 'critic' ? '#9fd8ff' : '#ffe27a');
      this.glowCache.set(kind, t);
    }
    return t;
  }

  private maxPeople() {
    return this.quality === 'high' ? 44 : 26;
  }

  private spawnPerson(state: PState, shop: number, special?: 'critic' | 'generous' | 'tourist' | 'fan'): Person | null {
    if (this.people.length >= this.maxPeople() && special !== 'critic' && special !== 'generous' && state !== 'order') {
      // yer aç: en eski yoldan geçeni çıkar; yoksa doğurma
      const idx = this.people.findIndex((p) => p.state === 'pass' && !p.special);
      if (idx < 0 || state === 'pass') return null;
      this.removePerson(this.people[idx]);
    }
    const fanShirt = special === 'fan' ? [0xffd400, 0x1e3799, 0xe30a17, 0x111111, 0x27ae60][Math.floor(Math.random() * 5)] : undefined;
    const m = buildPerson({ special: special === 'fan' ? undefined : special, shirt: fanShirt, rigid: this.quality === 'low' });
    // Müşteriler görüş alanının hemen dışından gelir
    const EDGE = 19;
    let fromLeft = Math.random() < 0.5;
    if (state === 'toShop') fromLeft = shop * SPACING - this.camX < (Math.random() - 0.5) * 8 ? true : Math.random() < 0.35;
    const x = THREE.MathUtils.clamp(this.camX + (fromLeft ? -EDGE : EDGE), STREET_MIN - 6, STREET_MAX + 6);
    const z = LANE_MIN + Math.random() * (LANE_MAX - LANE_MIN);
    m.group.position.set(x, 0.1, z);
    if (this.quality === 'low') {
      m.group.traverse((c) => { (c as THREE.Mesh).castShadow = false; });
      if (!this.blobMat) this.blobMat = new THREE.MeshBasicMaterial({ map: this.blobTex, transparent: true, depthWrite: false });
      if (!this.blobGeo) this.blobGeo = new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2);
      const blob = new THREE.Mesh(this.blobGeo, this.blobMat);
      blob.position.y = 0.02;
      m.group.add(blob);
    }
    this.scene.add(m.group);
    const p: Person = {
      m, state, shop, target: new THREE.Vector3(), speed: 1.5 + Math.random() * 0.8, phase: Math.random() * 6,
      wait: 0, held: null, queueIdx: -1, waypoints: [], mood: null, moodT: 0,
    };
    if (special === 'critic' || special === 'generous') {
      p.special = special;
      m.group.userData.special = true;
      p.speed = 1.0;
      // sparkle
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.specialGlow(special), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      sp.scale.set(3, 3, 1);
      sp.position.y = 1.2;
      m.group.add(sp);
    }
    if (state === 'pass') {
      const ex = this.camX + (fromLeft ? 1 : -1) * (EDGE + 4);
      p.waypoints = [new THREE.Vector3(ex, 0.1, z + (Math.random() - 0.5))];
    } else if (state === 'toShop') {
      const sx = shop * SPACING;
      p.waypoints = [new THREE.Vector3(sx + (fromLeft ? -1.5 : 1.5), 0.1, z)];
      this.queues[shop].push(p);
    }
    this.people.push(p);
    return p;
  }

  private emojiTex = new Map<string, THREE.CanvasTexture>();
  private setMood(p: Person, ch: string, dur: number) {
    let tex = this.emojiTex.get(ch);
    if (!tex) {
      const c = document.createElement('canvas');
      c.width = c.height = 96;
      const g = c.getContext('2d')!;
      g.fillStyle = 'rgba(255,255,255,0.95)';
      g.beginPath();
      g.arc(48, 44, 40, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(36, 78); g.lineTo(48, 94); g.lineTo(58, 78);
      g.fill();
      g.font = '52px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(ch, 48, 48);
      tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.emojiTex.set(ch, tex);
    }
    if (p.mood) p.m.group.remove(p.mood);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(0.9, 0.9, 1);
    sp.position.y = 2.45;
    p.m.group.add(sp);
    p.mood = sp;
    p.moodT = dur;
  }

  private removePerson(p: Person) {
    this.scene.remove(p.m.group);
    disposeMerged(p.m.group);
    if (p.mood) (p.mood.material as THREE.Material).dispose();
    p.m.group.traverse((o) => {
      const sp = o as THREE.Sprite;
      if (sp.isSprite && sp.material !== undefined && o !== p.mood) sp.material.dispose();
    });
    const i = this.people.indexOf(p);
    if (i >= 0) this.people.splice(i, 1);
    const q = this.queues[p.shop];
    if (q) {
      const k = q.indexOf(p);
      if (k >= 0) q.splice(k, 1);
    }
    if (this.special === p) this.special = null;
    if (p.order !== undefined && this.handPeople.get(p.order) === p) this.handPeople.delete(p.order);
  }

  /** Çalışanların servis ettiği kuyruk: tezgâhın sağ yarısından sokağa doğru */
  private queueSlot(shop: number, k: number): THREE.Vector3 {
    const x = shop * SPACING;
    return new THREE.Vector3(x + 2.15 + k * 0.32, 0.1, 1.25 + k * 0.75);
  }

  /** Elle servis bekleyenler: tezgâhın sol yarısının önünde yan yana */
  private handSlot(shop: number, k: number, out = new THREE.Vector3()): THREE.Vector3 {
    return out.set(shop * SPACING - 1.2 + k * 1.0, 0.1, 1.5 + (k % 2) * 0.2);
  }

  /** Oyun mantığındaki bekleyen müşterilerle sahnedeki kişileri eşitler (yalnızca kameraya yakın tezgâhlar) */
  private syncHand() {
    const g = this.game;
    const live = new Set<number>();
    g.waiting.forEach((q, i) => {
      if (!this.shopModels[i] || Math.abs(i * SPACING - this.camX) > 22) return;
      q.forEach((c, k) => {
        live.add(c.id);
        if (this.handPeople.has(c.id)) return;
        const p = this.spawnPerson('order', i);
        if (!p) return;
        p.order = c.id;
        p.anchor = new THREE.Vector3();
        const slot = this.handSlot(i, k);
        // yeni gelen yandan yürüyerek gelir; kamera dönünce zaten bekleyen yerinde belirir
        if (c.waited > 2) p.m.group.position.copy(slot);
        else p.m.group.position.set(slot.x + (Math.random() < 0.5 ? -3 : 3), 0.1, LANE_MIN + 0.3);
        p.waypoints = [];
        this.handPeople.set(c.id, p);
      });
    });
    // mantıkta artık olmayan (taşınma, uzaklaşma) bekleyenler sessizce gider
    for (const [id, p] of this.handPeople) if (!live.has(id) && p.state === 'order' && Math.abs(p.m.group.position.x - this.camX) <= 22) this.sendAway(p, false, false);
  }

  /** Bekleyen müşteri ayrılır: servis edildiyse ürünüyle mutlu, edilmediyse kızgın */
  private sendAway(p: Person, served: boolean, mood = true) {
    if (p.order !== undefined) this.handPeople.delete(p.order);
    const shop = p.shop;
    p.order = undefined;
    p.state = 'leave';
    if (served) {
      p.held = buildHeldItem(SHOPS[shop].id);
      p.m.hand.add(p.held);
      p.m.armR.rotation.x = -1.1;
      if (mood) this.setMood(p, ['😋', '😍', '🤩', '👍'][Math.floor(Math.random() * 4)], 1.6);
      const m = this.shopModels[shop];
      const w = m?.workers.find((x) => x.visible);
      if (w) w.userData.bump = 0.4;
    } else if (mood) this.setMood(p, ['😠', '😤', '🙄'][Math.floor(Math.random() * 3)], 1.8);
    const px = p.m.group.position.x;
    const fromLeft = px - this.camX < (Math.random() - 0.5) * 10;
    const z = LANE_MIN + Math.random() * (LANE_MAX - LANE_MIN);
    p.waypoints = [new THREE.Vector3(px + (fromLeft ? -1 : 1), 0.1, z), new THREE.Vector3(this.camX + (fromLeft ? -23 : 23), 0.1, z)];
    p.shop = -1;
  }

  /** Arayüz için: bekleyen müşterilerin baloncuk noktaları (dünya koordinatı) */
  orderPoints(): readonly { id: number; shop: number; v: THREE.Vector3 }[] {
    const out = this.orderPts;
    out.length = 0;
    for (const [id, p] of this.handPeople) {
      if (p.state !== 'order' || !p.anchor) continue;
      // komşu baloncuklar üst üste binmesin: sıraya göre yukarı aşağı
      const q = this.game.waiting[p.shop];
      const k = q ? q.findIndex((c) => c.id === id) : 0;
      p.anchor.copy(p.m.group.position).setY(2.7 + (k % 2) * 0.55);
      out.push({ id, shop: p.shop, v: p.anchor });
    }
    return out;
  }

  private updatePeople(dt: number) {
    const g = this.game;
    const rates = g.rates;
    const ev = g.s.event;
    // dükkân kuyrukları
    rates.forEach((r, i) => {
      if (!r.owned || !this.shopModels[i]) return;
      const ratio = r.demand / Math.max(r.capacity, 1e-6);
      const ownedCount = rates.filter((x) => x.owned).length;
      const cap = ownedCount > 5 ? 4 : 6;
      // fazla talep artık elle servis bekleyenler olarak durur: çalışanların kuyruğu kısa kalır
      const desired = ratio > 1 ? Math.min(cap, 3) : Math.max(1, Math.round(ratio * 2.4));
      this.spawnCd[i] -= dt;
      const near = Math.abs(i * SPACING - this.camX) < 17;
      if (near && this.queues[i].length < desired && this.spawnCd[i] <= 0) {
        this.spawnPerson('toShop', i, ev === 'tourists' && Math.random() < 0.6 ? 'tourist' : ev === 'match' && Math.random() < 0.7 ? 'fan' : undefined);
        this.spawnCd[i] = 0.6 + Math.random() * 1.2;
      }
    });
    // yoldan geçenler
    this.passCd -= dt;
    const passTarget = ev === 'match' ? 18 : ev === 'tourists' ? 12 : 6;
    const passing = this.people.filter((p) => p.state === 'pass').length;
    if (this.passCd <= 0 && passing < passTarget) {
      this.spawnPerson('pass', 0, ev === 'match' ? 'fan' : ev === 'tourists' && Math.random() < 0.5 ? 'tourist' : undefined);
      this.passCd = ev ? 0.4 : 1.6 + Math.random() * 2;
    }
    // özel müşteri
    if ((ev === 'critic' || ev === 'generous') && !this.special) {
      // özel müşteri açık tezgâhların önüne gelir ve olay bitene kadar orada dolaşır (kamera yetişebilsin)
      this.special = this.spawnPerson('pass', 0, ev);
      const p = this.special!;
      const fromLeft = Math.random() < 0.5;
      const last = g.s.shops.reduce((a, sh, i) => (sh.level > 0 ? i : a), 0);
      const home = THREE.MathUtils.clamp(this.camX + (Math.random() - 0.5) * 4, -2, last * SPACING + 2);
      p.m.group.position.set(home + (fromLeft ? -9 : 9), 0.1, 5.2);
      p.target.set(home, 0.1, 5.0);
      p.waypoints = [p.target.clone()];
      p.wait = 2;
    }
    if (this.special && ev !== 'critic' && ev !== 'generous') {
      const p = this.special;
      this.special = null;
      p.special = undefined;
      p.m.group.userData.special = false;
      p.speed = 3;
      const x = p.m.group.position.x;
      p.waypoints = [new THREE.Vector3(x + (x < this.camX ? -26 : 26), 0.1, 5.4)];
    }

    for (const p of [...this.people]) {
      const grp = p.m.group;
      let moving = false;
      // kamera uzaklaştıysa görünmeyenleri temizle
      if (!p.special && Math.abs(grp.position.x - this.camX) > 34) {
        this.removePerson(p);
        continue;
      }
      if (p.state === 'order') {
        const q = this.game.waiting[p.shop];
        const k = q ? q.findIndex((c) => c.id === p.order) : -1;
        const slot = this.handSlot(p.shop, Math.max(0, k), _slot);
        moving = this.moveTo(p, slot, dt);
        if (!moving) this.faceTo(grp, _face.set(slot.x, 0, -2), dt);
        const c = k >= 0 ? q[k] : null;
        if (c && !moving && !p.mood && c.waited / c.patience > 0.65 && Math.random() < dt * 0.5) this.setMood(p, ['⌛', '😤', '😩'][Math.floor(Math.random() * 3)], 1.4);
      } else if (p.state === 'queue') {
        const q = this.queues[p.shop];
        const idx = q.indexOf(p);
        const slot = this.queueSlot(p.shop, Math.max(0, idx));
        moving = this.moveTo(p, slot, dt);
        if (!moving) {
          const face = new THREE.Vector3(p.shop * SPACING, 0, -2);
          this.faceTo(grp, face, dt);
        }
        if (idx === 0 && !moving) {
          p.wait -= dt;
          if (p.wait <= 0) this.serve(p);
        } else if (idx >= 3 && !moving && !p.mood && Math.random() < dt * 0.25) {
          this.setMood(p, ['😤', '⌛', '😩'][Math.floor(Math.random() * 3)], 1.8);
        }
      } else {
        const wp = p.waypoints[0];
        if (wp) {
          moving = this.moveTo(p, wp, dt);
          if (!moving) p.waypoints.shift();
        } else if (p === this.special) {
          // olay sürerken tezgâhların önünde aylak aylak dolaşır
          p.wait -= dt;
          if (p.wait <= 0) {
            p.waypoints = [new THREE.Vector3(p.target.x + (Math.random() - 0.5) * 5, 0.1, 4.6 + Math.random() * 1.4)];
            p.wait = 1.5 + Math.random() * 2;
          }
        } else if (p.state === 'toShop') {
          p.state = 'queue';
          const r = rates[p.shop];
          const svc = r ? SHOPS[p.shop].prep / Math.max(1, Math.min(3, g.s.shops[p.shop].staff)) / (g.mods.speed[p.shop] || 1) : 1;
          p.wait = Math.min(3, Math.max(0.7, svc));
        } else {
          this.removePerson(p);
          continue;
        }
      }
      if (p.mood) {
        p.moodT -= dt;
        const k = Math.min(1, p.moodT * 2);
        p.mood.material.opacity = k;
        p.mood.position.y = 2.45 + (1.6 - Math.max(0, p.moodT)) * 0.15;
        if (p.moodT <= 0) { p.m.group.remove(p.mood); p.mood.material.dispose(); p.mood = null; }
      }
      // yürüyüş animasyonu
      if (moving) {
        p.phase += dt * p.speed * 5.5;
        const s = Math.sin(p.phase);
        p.m.legL.rotation.x = s * 0.6;
        p.m.legR.rotation.x = -s * 0.6;
        p.m.armL.rotation.x = -s * 0.5;
        if (!p.held) p.m.armR.rotation.x = s * 0.5;
        grp.position.y = 0.1 + Math.abs(Math.cos(p.phase)) * 0.06;
        if (this.quality === 'low') grp.rotation.z = s * 0.07; // tek parça model: paytak yürüyüş
      } else {
        p.m.legL.rotation.x *= 0.8;
        p.m.legR.rotation.x *= 0.8;
        p.m.armL.rotation.x *= 0.8;
        if (!p.held) p.m.armR.rotation.x *= 0.8;
        grp.position.y = 0.1;
      }
    }
  }

  private serve(p: Person) {
    const q = this.queues[p.shop];
    q.shift();
    const shopId = SHOPS[p.shop].id;
    p.held = buildHeldItem(shopId);
    p.m.hand.add(p.held);
    p.m.armR.rotation.x = -1.1;
    p.state = 'leave';
    if (Math.random() < 0.55) this.setMood(p, ['😋', '😍', '👍', '🤤'][Math.floor(Math.random() * 4)], 1.6);
    const px = p.m.group.position.x;
    const fromLeft = px - this.camX < (Math.random() - 0.5) * 10;
    const z = LANE_MIN + Math.random() * (LANE_MAX - LANE_MIN);
    p.waypoints = [
      new THREE.Vector3(px + (fromLeft ? -1 : 1), 0.1, z),
      new THREE.Vector3(this.camX + (fromLeft ? -23 : 23), 0.1, z),
    ];
    // banka oturup yiyen müşteriler (bankler varsa)
    if (this.game.s.decor[0] && Math.random() < 0.15) {
      const bx = [2, 16, 30, 44][Math.floor(Math.random() * 4)];
      p.waypoints.splice(1, 0, new THREE.Vector3(bx + (Math.random() - 0.5), 0.1, 9.8));
    }
    p.shop = -1;
    this.cb.onServe(SHOPS.findIndex((d) => d.id === shopId));
    const m = this.shopModels[SHOPS.findIndex((d) => d.id === shopId)];
    if (m) {
      // çalışan sallanması
      const w = m.workers[Math.floor(Math.random() * Math.max(1, m.workers.filter((x) => x.visible).length))];
      if (w) w.userData.bump = 0.4;
    }
  }

  private moveTo(p: Person, target: THREE.Vector3, dt: number): boolean {
    const pos = p.m.group.position;
    const dx = target.x - pos.x;
    const dz = target.z - pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
    const step = Math.min(d, p.speed * dt);
    pos.x += (dx / d) * step;
    pos.z += (dz / d) * step;
    const ang = Math.atan2(dx, dz);
    p.m.group.rotation.y = lerpAngle(p.m.group.rotation.y, ang, Math.min(1, dt * 10));
    return true;
  }

  private faceTo(o: THREE.Object3D, t: THREE.Vector3, dt: number) {
    const ang = Math.atan2(t.x - o.position.x, t.z - o.position.z);
    o.rotation.y = lerpAngle(o.rotation.y, ang, Math.min(1, dt * 6));
  }

  private updateCats(dt: number) {
    for (const cat of this.cats) {
      const g = cat.c.group;
      cat.t -= dt;
      if (cat.pet > 0) {
        cat.pet -= dt;
        cat.c.tail.rotation.z = 0.2 + Math.sin(this.t * 14) * 0.5;
        cat.c.head.rotation.z = Math.sin(this.t * 6) * 0.15;
        if (cat.hearts) {
          cat.hearts.position.y += dt * 1.2;
          (cat.hearts.material as THREE.SpriteMaterial).opacity = Math.max(0, cat.pet / 1.5);
          if (cat.pet <= 0) { g.remove(cat.hearts); cat.hearts = null; }
        }
        continue;
      }
      if (cat.mode === 'walk') {
        const pos = g.position;
        const dx = cat.target.x - pos.x;
        const dz = cat.target.z - pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.1) {
          cat.mode = Math.random() < 0.5 ? 'sit' : 'sleep';
          cat.t = 4 + Math.random() * 8;
        } else {
          const sp = 0.9 * dt;
          pos.x += (dx / d) * Math.min(sp, d);
          pos.z += (dz / d) * Math.min(sp, d);
          g.rotation.y = lerpAngle(g.rotation.y, Math.atan2(dx, dz) - Math.PI / 2, dt * 6);
          g.position.y = 0.1 + Math.abs(Math.sin(this.t * 10)) * 0.03;
        }
        cat.c.body.scale.set(1, 1, 1);
        cat.c.tail.rotation.z = 0.25 + Math.sin(this.t * 4) * 0.2;
      } else {
        const sleeping = cat.mode === 'sleep';
        cat.c.body.scale.y = sleeping ? 0.75 : 1;
        cat.c.head.position.y = sleeping ? 0.34 : 0.48;
        cat.c.tail.rotation.z = (sleeping ? 1.2 : 0.5) + Math.sin(this.t * 1.5) * 0.15;
        if (cat.t <= 0) {
          cat.mode = 'walk';
          const zone = Math.random();
          cat.target.set(
            THREE.MathUtils.clamp(g.position.x + (Math.random() - 0.5) * 16, STREET_MIN, STREET_MAX),
            0.1,
            zone < 0.6 ? 0.8 + Math.random() * 1.8 : 9.8 + Math.random() * 1.6,
          );
        }
      }
    }
  }

  private updateDogs(dt: number) {
    for (const dg of this.dogs) {
      const { group, tail, head, body } = dg.d;
      dg.t -= dt;
      if (dg.wag > 0) {
        dg.wag -= dt;
        tail.rotation.x = Math.sin(this.t * 22) * 0.7;
        head.rotation.z = 0.15 + Math.sin(this.t * 5) * 0.08;
        if (dg.hearts) {
          dg.hearts.position.y += dt * 1.0;
          (dg.hearts.material as THREE.SpriteMaterial).opacity = Math.max(0, dg.wag / 2);
          if (dg.wag <= 0) { group.remove(dg.hearts); (dg.hearts.material as THREE.Material).dispose(); dg.hearts = null; }
        }
      } else tail.rotation.x *= 0.9;
      const lying = dg.mode === 'sleep';
      const k = Math.min(1, dt * 3);
      // uyurken karnının üstüne yatar, başını patilerine koyar
      body.position.y = THREE.MathUtils.lerp(body.position.y, lying ? -0.24 : 0, k);
      tail.position.y = THREE.MathUtils.lerp(tail.position.y, lying ? 0.34 : 0.6, k);
      head.position.y = THREE.MathUtils.lerp(head.position.y, lying ? 0.36 : 0.78, k);
      head.position.x = THREE.MathUtils.lerp(head.position.x, lying ? 0.62 : 0.56, k);
      head.rotation.z = lying ? THREE.MathUtils.lerp(head.rotation.z, -0.25, k) : dg.wag > 0 ? head.rotation.z : THREE.MathUtils.lerp(head.rotation.z, 0, k);
      body.scale.y = lying ? 1 + Math.sin(this.t * 1.6) * 0.035 : 1;
      if (dg.mode === 'walk') {
        const pos = group.position;
        const dx = dg.target.x - pos.x;
        const dz = dg.target.z - pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.1) { dg.mode = 'sleep'; dg.t = 15 + Math.random() * 25; }
        else {
          pos.x += (dx / d) * Math.min(d, dt * 0.8);
          pos.z += (dz / d) * Math.min(d, dt * 0.8);
          group.rotation.y = lerpAngle(group.rotation.y, Math.atan2(dx, dz) - Math.PI / 2, dt * 4);
          group.position.y = 0.1 + Math.abs(Math.sin(this.t * 7)) * 0.03;
          tail.rotation.x = Math.sin(this.t * 6) * 0.3;
        }
      } else if (dg.t <= 0) {
        dg.mode = dg.mode === 'sleep' ? 'sit' : 'walk';
        dg.t = 3 + Math.random() * 3;
        const sidewalk = Math.random() < 0.5;
        dg.target.set(dg.x0 + (Math.random() - 0.5) * 10, 0.1, sidewalk ? 1.8 + Math.random() * 0.8 : 9.8 + Math.random());
      }
    }
  }

  // ---------- Gün / gece ----------
  private updateLighting() {
    const s = this.game.s;
    const h = (6 + s.dayT * 24) % 24;
    const night = nightAmount(s.dayT);
    const rain = s.weather === 'rain' ? 1 : s.weather === 'snow' ? 0.55 : s.weather === 'cloud' ? 0.4 : 0;
    // güneş yönü
    const sunA = ((h - 6) / 12) * Math.PI; // 0 doğu .. PI batı
    const elev = Math.sin(sunA);
    const tx = this.camTarget.x;
    if (elev > -0.05) {
      this.sun.position.set(tx + Math.cos(sunA) * 40, Math.max(7, elev * 42), 24);
    } else {
      this.sun.position.set(tx - 20, 40, 25); // ay
    }
    this.sun.target.position.set(tx, 0, 3);
    const dusk = Math.max(0, 1 - Math.abs(elev) * 3.0) * (1 - night * 0.6);
    this.sun.color.copy(C.day).lerp(C.dusk, dusk).lerp(C.moon, night);
    this.sun.intensity = THREE.MathUtils.lerp(3.3, 0.8, night) * (1 - rain * 0.5);
    this.hemi.intensity = THREE.MathUtils.lerp(1.05, 0.95, night) * (1 - rain * 0.15) + dusk * 0.15;
    this.hemi.color.copy(C.hemiDay).lerp(C.hemiDusk, dusk).lerp(C.hemiNight, night);
    this.hemi.groundColor.copy(C.groundDay).lerp(C.groundNight, night);
    // gökyüzü
    const u = (this.sky.material as THREE.ShaderMaterial).uniforms;
    const top = (u.top.value as THREE.Color).copy(C.skyTop).lerp(C.skyTopDusk, dusk).lerp(C.skyTopNight, night);
    const bot = (u.bottom.value as THREE.Color).copy(C.skyBot).lerp(C.skyBotDusk, dusk).lerp(C.skyBotNight, night);
    if (rain) {
      T1.copy(C.gray).lerp(C.grayNight, night);
      top.lerp(T1, rain * 0.7);
      bot.lerp(T1, rain * 0.6);
    }
    if (s.weather === 'snow') {
      T1.copy(C.snowSky).lerp(C.snowSkyNight, night);
      top.lerp(T1, 0.5);
      bot.lerp(T1, 0.45);
    }
    this.fog.color.copy(bot);
    (this.stars.material as THREE.PointsMaterial).opacity = night * (1 - rain);
    // su
    const wu = this.waterU;
    wu.uTime.value = this.t;
    wu.uNight.value = night;
    windowGlow.value = THREE.MathUtils.smoothstep(night, 0.25, 0.8);
    wu.uLamps.value = s.decor[2] ? 1 : 0;
    const dim = 1 - night * 0.78 - rain * 0.15;
    wu.uShallow.value.copy(this.waterShallow).multiplyScalar(dim).lerp(C.duskWater, dusk * 0.35);
    wu.uDeep.value.copy(this.waterDeep).multiplyScalar(dim * 0.95);
    wu.uSky.value.copy(bot);
    wu.uFog.value.copy(bot);
    wu.uSun.value.copy(this.sun.color).multiplyScalar((1 - rain * 0.8) * (1 - night * 0.55));
    wu.uSunDir.value.copy(this.sun.position).sub(this.sun.target.position).normalize();
    // gece parlayanlar
    for (const nm of nightMaterials) nm.m.emissiveIntensity = THREE.MathUtils.lerp(nm.day, nm.night, night);
    for (const m of this.shopModels) {
      if (!m) continue;
      m.signMat.emissiveIntensity = 0.05 + night * 0.9;
      (m.glow.material as THREE.MeshBasicMaterial).opacity = night * 0.46;
    }
    for (const g of this.nightGlowMats) g.m.opacity = night * g.k * 0.65;
    if (this.stringLights) {
      const bm = this.stringLights.material as THREE.MeshStandardMaterial;
      bm.emissiveIntensity = 0.3 + night * 2.2;
    }
    setWinterLook(s.weather === 'snow' || this.weather.cover > 0.3);
    this.renderer.toneMappingExposure = 1.1 + night * 0.25;
    // son işlem: gün içinde renk havası
    if (this.fx) {
      const fu = this.fx.uniforms;
      (fu.uTint.value as THREE.Color).copy(C.white).lerp(C.tintDusk, dusk * 0.8).lerp(C.tintNight, night * 0.7);
      fu.uSat.value = 1.18 - rain * 0.12 + dusk * 0.06;
      fu.uVig.value = 0.5 + night * 0.35;
    }
  }

  // ---------- Kamera ve giriş ----------
  private pointers = new Map<number, { x: number; y: number; sx: number; sy: number; t: number }>();
  private pinchStart = 0;
  private pinchDist0 = 0;
  private lastMoveX = 0;
  private lastMoveT = 0;

  private bindInput() {
    const el = this.renderer.domElement;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() });
      this.camVel = 0;
      this.focusX = null;
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.pinchDist0 = Math.hypot(a.x - b.x, a.y - b.y);
        this.pinchStart = this.distTarget;
      }
      this.lastMoveX = e.clientX;
      this.lastMoveT = performance.now();
    });
    el.addEventListener('pointermove', (e) => {
      const p = this.pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      p.x = e.clientX;
      p.y = e.clientY;
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (this.pinchDist0 > 0) this.distTarget = THREE.MathUtils.clamp(this.pinchStart * (this.pinchDist0 / d), 16, 52);
        return;
      }
      const scale = (this.dist * 0.0022 * 900) / Math.max(400, el.clientHeight);
      this.camX -= dx * scale * 1.1;
      const now = performance.now();
      const vdt = Math.max(1, now - this.lastMoveT);
      this.camVel = (-(e.clientX - this.lastMoveX) * scale * 1.1) / (vdt / 1000);
      this.lastMoveX = e.clientX;
      this.lastMoveT = now;
    });
    const up = (e: PointerEvent) => {
      const p = this.pointers.get(e.pointerId);
      this.pointers.delete(e.pointerId);
      if (!p) return;
      const moved = Math.hypot(e.clientX - p.sx, e.clientY - p.sy);
      if (moved < 10 && performance.now() - p.t < 600 && this.pointers.size === 0) {
        this.camVel = 0;
        this.tap(e.clientX, e.clientY);
      }
      if (performance.now() - this.lastMoveT > 80) this.camVel = 0;
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (e.ctrlKey) this.distTarget = THREE.MathUtils.clamp(this.distTarget * (1 + e.deltaY * 0.01), 16, 52);
      else if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) this.camX += e.deltaX * 0.03;
      else this.distTarget = THREE.MathUtils.clamp(this.distTarget * (1 + e.deltaY * 0.001), 16, 52);
    }, { passive: false });
  }

  private tap(cx: number, cy: number) {
    const ndc = new THREE.Vector2((cx / this.viewW) * 2 - 1, -(cy / this.viewH) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const targets: THREE.Object3D[] = [...this.slots, ...this.cats.map((c) => c.c.group)];
    if (this.special) targets.push(this.special.m.group);
    const hits = this.raycaster.intersectObjects(targets, true);
    // özel müşteri ve kedi önceliği: biraz geniş algıla
    if (this.special) {
      const sp = this.project(this.special.m.group.position.clone().setY(1.2));
      if (Math.hypot(sp.x - cx, sp.y - cy) < 60) {
        this.cb.onSpecialTap({ x: cx, y: cy });
        return;
      }
    }
    if (this.wildlife.tapPigeons((v) => this.project(v), cx, cy)) { audio.play('whoosh'); return; }
    for (const dg of this.dogs) {
      const sp = this.project(dg.d.group.position.clone().setY(0.6));
      if (Math.hypot(sp.x - cx, sp.y - cy) < 40) {
        dg.wag = 2;
        dg.mode = 'sit';
        dg.t = 4;
        if (dg.hearts) dg.d.group.remove(dg.hearts);
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.heartTex, transparent: true, depthWrite: false }));
        s.scale.set(0.9, 0.9, 1);
        s.position.set(0.4, 1.4, 0);
        dg.d.group.add(s);
        dg.hearts = s;
        this.cb.onDogTap({ x: cx, y: cy }, dg.id);
        return;
      }
    }
    for (const c of this.cats) {
      const sp = this.project(c.c.group.position.clone().setY(0.4));
      if (Math.hypot(sp.x - cx, sp.y - cy) < 34) {
        this.petCat(c);
        this.cb.onCatTap({ x: cx, y: cy }, c.id);
        return;
      }
    }
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object;
      while (o) {
        if (o.userData.special) { this.cb.onSpecialTap({ x: cx, y: cy }); return; }
        if (o.userData.cat) {
          const cat = this.cats.find((c) => c.c.group === o);
          if (cat) { this.petCat(cat); this.cb.onCatTap({ x: cx, y: cy }, cat.id); }
          return;
        }
        if (o.userData.shopIndex !== undefined) { this.cb.onShopTap(o.userData.shopIndex as number); return; }
        if (o.userData.plotIndex !== undefined) { this.cb.onPlotTap(o.userData.plotIndex as number); return; }
        const si = this.slots.indexOf(o as THREE.Group);
        if (si >= 0) {
          if (this.game.s.shops[si].level > 0) this.cb.onShopTap(si);
          else this.cb.onPlotTap(si);
          return;
        }
        o = o.parent;
      }
    }
  }

  private petCat(cat: Cat) {
    cat.pet = 1.5;
    cat.mode = 'sit';
    cat.t = 3;
    if (cat.hearts) cat.c.group.remove(cat.hearts);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.heartTex, transparent: true, depthWrite: false }));
    s.scale.set(0.8, 0.8, 1);
    s.position.set(0, 1.0, 0);
    cat.c.group.add(s);
    cat.hearts = s;
  }

  private pops: number[] = SHOPS.map(() => 0);
  private sparkles: { p: THREE.Points; v: Float32Array; life: number }[] = [];
  /** Satın almada dükkân zıplar ve parıltı saçar */
  popShop(i: number, big = false) {
    this.pops[i] = big ? 0.6 : 0.35;
    const n = big ? 40 : 18;
    const pos = new Float32Array(n * 3);
    const v = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      pos.set([i * SPACING + (Math.random() - 0.5) * 4, 1.5 + Math.random() * 2, (Math.random() - 0.5) * 1.5], k * 3);
      v.set([(Math.random() - 0.5) * 3, 3 + Math.random() * 4, 1 + Math.random() * 2], k * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ map: this.sparkTex(), color: big ? 0xffe08a : 0xffffff, size: big ? 0.7 : 0.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.scene.add(p);
    this.sparkles.push({ p, v, life: 1 });
  }

  private _sparkTex: THREE.Texture | null = null;
  private sparkTex(): THREE.Texture {
    if (!this._sparkTex) this._sparkTex = glowTexture('#fff3c0');
    return this._sparkTex;
  }

  private updateSparkles(dt: number) {
    this.pops.forEach((t, i) => {
      const slot = this.slots[i];
      if (t > 0) {
        this.pops[i] = Math.max(0, t - dt);
        const k = this.pops[i];
        const sc = 1 + Math.sin((1 - k / 0.6) * Math.PI * 3) * k * 0.12;
        slot.scale.set(sc, 2 - sc, sc);
      } else if (slot.scale.x !== 1) slot.scale.set(1, 1, 1);
    });
    for (const s of [...this.sparkles]) {
      s.life -= dt;
      const a = (s.p.geometry.attributes.position as THREE.BufferAttribute);
      const arr = a.array as Float32Array;
      for (let k = 0; k < arr.length; k += 3) {
        s.v[k + 1] -= 6 * dt;
        arr[k] += s.v[k] * dt; arr[k + 1] += s.v[k + 1] * dt; arr[k + 2] += s.v[k + 2] * dt;
      }
      a.needsUpdate = true;
      (s.p.material as THREE.PointsMaterial).opacity = Math.max(0, s.life);
      if (s.life <= 0) {
        this.scene.remove(s.p);
        s.p.geometry.dispose();
        (s.p.material as THREE.Material).dispose();
        this.sparkles.splice(this.sparkles.indexOf(s), 1);
      }
    }
  }

  resetView() {
    this.distTarget = window.innerWidth < window.innerHeight ? PORTRAIT_DIST : LANDSCAPE_DIST;
    this.focusX = this.homeX();
  }

  /** Açılışta ve "Sokağa dön"de bakılan yer: en son açılan tezgâh */
  private homeX(): number {
    const last = this.game.s.shops.reduce((a, sh, i) => (sh.level > 0 ? i : a), 0);
    return last * SPACING;
  }

  /** Ekranın ortasındaki tezgâh yuvası (hızlı işlem çubuğu bunu yönetir) */
  centerShop(): number {
    return THREE.MathUtils.clamp(Math.round(this.camX / SPACING), 0, SHOPS.length - 1);
  }

  focusShop(i: number) {
    this.focusX = i * SPACING;
  }

  focusSpecial() {
    if (this.special) this.focusX = this.special.m.group.position.x;
  }

  hasSpecial() {
    return !!this.special;
  }

  /** Sahnenin anlık görüntüsü (JPEG data URL) */
  capture(): string {
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/jpeg', 0.92);
  }

  /** Dünya noktasını ekran pikseline çevirir. Tuval tüm ekranı kapladığı için boyutlar
   *  resize() sırasında saklanır; her çağrıda yerleşim hesabı (layout) tetiklenmez. */
  project(v: THREE.Vector3): { x: number; y: number; visible: boolean } {
    const p = this.projTmp.copy(v).project(this.camera);
    return {
      x: ((p.x + 1) / 2) * this.viewW,
      y: ((1 - p.y) / 2) * this.viewH,
      visible: p.z < 1 && p.x > -1.2 && p.x < 1.2 && p.y > -1.2 && p.y < 1.2,
    };
  }
  private projTmp = new THREE.Vector3();
  private viewW = 1;
  private viewH = 1;

  shopAnchor(i: number): THREE.Vector3 {
    return new THREE.Vector3(i * SPACING, 5.2, 0.3);
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.viewW = w;
    this.viewH = h;
    this.renderer.setSize(w, h);
    if (this.composer) {
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
      this.composer.setSize(w, h);
      this.bloom?.resolution.set(w / 2, h / 2);
      if (this.fx) {
        const pr = this.renderer.getPixelRatio();
        (this.fx.uniforms.uRes.value as THREE.Vector2).set(w * pr, h * pr);
        this.fx.uniforms.uBlur.value = this.fxWanted && this.prStep < 2 ? BLUR_PX * pr : 0;
        // yatay ekranda odak bandı daha geniş
        this.fx.uniforms.uRange.value = w < h ? 0.25 : 0.3;
      }
    }
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 40 : 34;
    this.camera.updateProjectionMatrix();
    const base = w < h ? PORTRAIT_DIST : LANDSCAPE_DIST;
    if (!this.distSet) {
      this.dist = this.distTarget = base;
      this.distSet = true;
    }
  }
  private distSet = false;

  /** Başlangıç ekranında yavaş kamera gezintisi */
  cinematic = false;

  private updateCamera(dt: number) {
    if (this.cinematic) {
      this.camX = 0.65 + Math.sin(this.t * 0.21) * 0.85;
      this.distTarget = (window.innerWidth < window.innerHeight ? PORTRAIT_DIST : LANDSCAPE_DIST) * 0.92;
    }
    if (this.focusX !== null) {
      this.camX += (this.focusX - this.camX) * Math.min(1, dt * 4);
      if (Math.abs(this.focusX - this.camX) < 0.05) this.focusX = null;
    } else if (this.pointers.size === 0 && Math.abs(this.camVel) > 0.01) {
      this.camX += this.camVel * dt;
      this.camVel *= Math.pow(0.04, dt);
    }
    const unlocked = this.game.s.shops.reduce((a, sh, i) => (sh.level > 0 ? i : a), 0);
    const maxX = Math.min(STREET_MAX - 8, (unlocked + 1) * SPACING + 4);
    this.camX = THREE.MathUtils.clamp(this.camX, STREET_MIN - 5, maxX);
    this.dist += (this.distTarget - this.dist) * Math.min(1, dt * 6);
    this.camTarget.set(this.camX, 0, 3.2);
    const d = this.dist;
    this.camera.position.set(
      this.camTarget.x + Math.sin(this.az) * Math.cos(this.el) * d,
      this.camTarget.y + Math.sin(this.el) * d,
      this.camTarget.z + Math.cos(this.az) * Math.cos(this.el) * d,
    );
    this.camera.lookAt(this.camTarget.x, this.cinematic ? 3.1 : 1.6, this.camTarget.z - 1.5);
  }

  // ---------- Ana döngü ----------
  update(dt: number) {
    this.t += dt;
    this.renderer.info.reset();
    this.syncShops();
    this.syncDecor();
    const s = this.game.s;
    const dIdx = s.prestiges % DISTRICTS.length;
    if (dIdx !== this.district) this.setDistrict(dIdx);
    const seasonId = this.game.season ? this.game.season.id : '';
    if (seasonId !== this.seasonId) this.setSeason(seasonId);
    this.updateCamera(dt);
    this.updateLighting();
    this.syncHand();
    this.updatePeople(dt);
    this.updateCats(dt);
    this.updateDogs(dt);
    this.wildlife.update(dt, this.t, this.people);
    // dükkân animasyonları
    this.shopModels.forEach((m) => {
      if (!m) return;
      m.anim(this.t, dt);
      const tg = m.group.getObjectByName('tier');
      if (tg) for (const c of tg.children) if (c.userData.spin) c.rotation.y += dt * 1.5;
      m.workers.forEach((w, k) => {
        const b = (w.userData.bump as number) || 0;
        if (b > 0) w.userData.bump = b - dt;
        w.position.y = 0.25 + Math.max(0, Math.sin((b / 0.4) * Math.PI)) * 0.12;
        w.rotation.y = Math.sin(this.t * 0.8 + k) * 0.25;
      });
    });
    // ortam sesleri
    this.ambT -= dt;
    if (this.ambT <= 0) {
      this.ambT = 0.5;
      const s2 = this.game.s;
      audio.setAmbience({ rain: s2.weather === 'rain', snow: s2.weather === 'snow', people: this.people.length, night: nightAmount(s2.dayT) > 0.6 });
    }
    this.gullT -= dt;
    if (this.gullT <= 0) {
      this.gullT = 14 + Math.random() * 22;
      if (nightAmount(this.game.s.dayT) < 0.5 && this.game.s.weather !== 'rain') audio.gull();
    }
    // vapur
    const prevFerry = this.ferryX;
    this.ferryX += dt * 3.2;
    if (prevFerry < this.camX - 6 && this.ferryX >= this.camX - 6) audio.play('horn');
    if (this.ferryX > STREET_MAX + 80) this.ferryX = STREET_MIN - 80;
    this.ferry.position.x = this.ferryX;
    this.ferry.position.y = -0.25 + Math.sin(this.t * 1.2) * 0.08;
    this.ferry.rotation.z = Math.sin(this.t * 0.9) * 0.015;
    // tramvay
    if (this.tram && s.decor[8]) {
      this.tramX += dt * 4;
      if (this.tramX > STREET_MAX + 40) this.tramX = STREET_MIN - 40;
      this.tram.position.x = this.tramX;
    }
    // bulutlar
    for (const c of this.clouds) {
      c.position.x += dt * 0.8;
      if (c.position.x > STREET_MAX + 60) c.position.x = STREET_MIN - 60;
    }
    this.weather.update(dt, this.t, this.game.s.weather, this.camTarget.x, this.camTarget.z);
    if (this.fountainJets) animFountain(this.fountainJets, this.t);
    if (this.balloon) this.balloon.children.forEach((c) => { if (c.userData.bob !== undefined) c.position.y = 3.0 + Math.sin(this.t * 1.5 + (c.userData.bob as number)) * 0.2; });
    if (this.musician && s.decor[6]) {
      this.musician.person.armR.rotation.z = Math.sin(this.t * 6) * 0.3;
    }
    this.updateFireworks(dt);
    this.updateSparkles(dt);
    if (this.composer && this.bloom) {
      const night = nightAmount(this.game.s.dayT);
      this.bloom.strength = 0.085 + night * 0.19;
      this.bloom.threshold = 0.91 - night * 0.07;
      this.composer.render();
    } else this.renderer.render(this.scene, this.camera);
    if (this.adaptive) this.adapt();
  }

  /** Uyarlanır çözünürlük: kare hızı düşerse çözünürlüğü, sonra efektleri kıs; toparlanınca geri aç. */
  private adapt() {
    const now = performance.now();
    const d = now - this.fLast;
    this.fLast = now;
    if (d <= 0 || d > 1000) return; // sekme gizliyken ya da uygulama arka plandayken ölçme
    this.fAcc += Math.min(d, 250); // çok yavaş kareler de sayılır (yoksa en yavaş cihazlar hiç ayarlanmazdı)
    this.fN++;
    if (this.fAcc < 2500) return;
    const avg = this.fAcc / this.fN;
    this.fAcc = 0;
    this.fN = 0;
    const MAX = this.composer ? 4 : 2;
    // 38 kare/sn altına düşmedikçe dokunma: keskinlik, birkaç karelik kazançtan değerlidir
    if (avg > 26 && this.prStep < MAX) {
      // yeni yükseltilmiş bir adımdan hemen düşüyorsak tavanı kilitle
      if (this.goodWin < 0) this.prCeil = this.prStep + 1;
      this.prStep++;
      this.goodWin = 0;
      this.applyStep();
    } else if (avg < 13.2 && this.prStep > this.prCeil) {
      if (++this.goodWin >= 3) {
        this.prStep--;
        this.goodWin = -1; // deneme penceresi
        this.applyStep();
      }
    } else if (this.goodWin < 0) this.goodWin = 0;
  }

  /** Sıra: önce pahalı efektler kapanır (ışıma, sonra bulanıklık), çözünürlük en son ve en çok %22 düşer. */
  private applyStep() {
    const fxSteps = this.composer ? 2 : 0;
    if (this.bloom) this.bloom.enabled = this.prStep < 1;
    if (this.fx) this.fx.uniforms.uBlur.value = this.prStep < 2 && this.fxWanted ? BLUR_PX * this.renderer.getPixelRatio() : 0;
    const sc = [1, 0.88, 0.78][Math.max(0, Math.min(2, this.prStep - fxSteps))];
    // ekran 2× ve üstüyse hiçbir zaman 1,5×'in altına inme
    const floor = Math.min(this.basePR, window.devicePixelRatio >= 2 ? 1.5 : 1);
    const pr = Math.max(floor, this.basePR * sc);
    if (Math.abs(pr - this.renderer.getPixelRatio()) > 0.01) {
      this.renderer.setPixelRatio(pr);
      this.resize();
    }
  }

  private fxWanted = true;
  /** Ayarlardan: minyatür bulanıklığını aç/kapat (renk derecelendirme kalır) */
  setFx(on: boolean) {
    this.fxWanted = on;
    if (this.fx) this.fx.uniforms.uBlur.value = on && this.prStep < 2 ? BLUR_PX * this.renderer.getPixelRatio() : 0;
  }

  /** Hata ayıklama: o anki kalite adımı */
  qualityInfo() {
    return { step: this.prStep, pixelRatio: this.renderer.getPixelRatio(), fx: (this.fx?.uniforms.uBlur.value ?? 0) > 0, bloom: this.bloom?.enabled ?? false, calls: this.renderer.info.render.calls, tris: this.renderer.info.render.triangles };
  }

  private updateFireworks(dt: number) {
    const s = this.game.s;
    if (s.decor[11] && nightAmount(s.dayT) > 0.7) {
      this.fwCd -= dt;
      if (this.fwCd <= 0) {
        this.fwCd = 2 + Math.random() * 3;
        const n = 120;
        const pos = new Float32Array(n * 3);
        const v = new Float32Array(n * 3);
        const cx = this.camTarget.x + (Math.random() - 0.5) * 30;
        const cy = 14 + Math.random() * 6;
        const cz = 24 + Math.random() * 10;
        for (let i = 0; i < n; i++) {
          pos.set([cx, cy, cz], i * 3);
          const a = Math.random() * Math.PI * 2;
          const e = Math.acos(Math.random() * 2 - 1);
          const sp = 5 + Math.random() * 2;
          v.set([Math.sin(e) * Math.cos(a) * sp, Math.cos(e) * sp, Math.sin(e) * Math.sin(a) * sp], i * 3);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const col = [0xff5e78, 0xffd166, 0x8fd3ff, 0xb8ff8f, 0xd69bff][Math.floor(Math.random() * 5)];
        const p = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: 0.45, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
        this.scene.add(p);
        this.fireworks.push({ p, v, life: 1.8 });
      }
    }
    for (const f of [...this.fireworks]) {
      f.life -= dt;
      const pa = f.p.geometry.attributes.position as THREE.BufferAttribute;
      const a = pa.array as Float32Array;
      for (let i = 0; i < a.length; i += 3) {
        f.v[i + 1] -= 3.5 * dt;
        a[i] += f.v[i] * dt;
        a[i + 1] += f.v[i + 1] * dt;
        a[i + 2] += f.v[i + 2] * dt;
      }
      pa.needsUpdate = true;
      (f.p.material as THREE.PointsMaterial).opacity = Math.max(0, f.life / 1.8);
      if (f.life <= 0) {
        this.scene.remove(f.p);
        f.p.geometry.dispose();
        (f.p.material as THREE.Material).dispose();
        this.fireworks.splice(this.fireworks.indexOf(f), 1);
      }
    }
  }
}

function lerpAngle(a: number, b: number, t: number) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

function makeHeartTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ff4d6d';
  g.beginPath();
  g.moveTo(32, 56);
  g.bezierCurveTo(4, 36, 6, 10, 22, 10);
  g.bezierCurveTo(28, 10, 32, 16, 32, 20);
  g.bezierCurveTo(32, 16, 36, 10, 42, 10);
  g.bezierCurveTo(58, 10, 60, 36, 32, 56);
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 4;
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
