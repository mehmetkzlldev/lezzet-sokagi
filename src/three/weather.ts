// Hava olayları: yağmur damlaları, kar taneleri ve zeminde biriken kar örtüsü.
import * as THREE from 'three';
import { glowTexture } from './textures.ts';
import type { Weather as WeatherKind } from '../game/state.ts';

export class WeatherFx {
  private rain: THREE.LineSegments;
  private snow: THREE.Points;
  private snowPhase: Float32Array = new Float32Array(0);
  private snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 1, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  /** 0..1: zemindeki kar miktarı (kar yağarken artar, sonra erir) */
  cover = 0;
  private scene: THREE.Scene;
  private low: boolean;

  constructor(scene: THREE.Scene, low: boolean, streetMin: number, streetMax: number) {
    this.scene = scene;
    this.low = low;
    this.rain = this.buildRain();
    this.snow = this.buildSnow();
    this.buildSnowCover(streetMin, streetMax);
  }

  private buildSnow(): THREE.Points {
    const n = this.low ? 420 : 900;
    const pos = new Float32Array(n * 3);
    this.snowPhase = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos.set([(Math.random() - 0.5) * 50, Math.random() * 24, (Math.random() - 0.5) * 40], i * 3);
      this.snowPhase[i] = Math.random() * Math.PI * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTexture('#ffffff'), size: 0.38, transparent: true, depthWrite: false, opacity: 0.95, color: 0xffffff }));
    p.visible = false;
    p.frustumCulled = false;
    this.scene.add(p);
    return p;
  }

  private buildSnowCover(streetMin: number, streetMax: number) {
    const len = streetMax - streetMin + 60;
    const cx = (streetMax + streetMin) / 2;
    for (const [z, w, y] of [[6, 6, 0.012], [1.35, 3.3, 0.105], [10.8, 3.6, 0.105]] as const) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len, w), this.snowMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(cx, y, z);
      m.receiveShadow = true;
      m.renderOrder = 1;
      this.scene.add(m);
    }
  }

  private buildRain(): THREE.LineSegments {
    const n = this.low ? 350 : 700;
    const pos = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) {
      const x = (Math.random() - 0.5) * 50;
      const y = Math.random() * 25;
      const z = (Math.random() - 0.5) * 40;
      pos.set([x, y, z, x + 0.05, y - 0.7, z], i * 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const r = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xaed6f1, transparent: true, opacity: 0.55 }));
    r.visible = false;
    r.frustumCulled = false;
    this.scene.add(r);
    return r;
  }

  /** Her karede: görünürlük, tanelerin düşüşü, kar örtüsünün birikmesi/erimesi */
  update(dt: number, t: number, kind: WeatherKind, camX: number, camZ: number) {
    this.rain.visible = kind === 'rain';
    this.snow.visible = kind === 'snow';
    this.cover = THREE.MathUtils.clamp(this.cover + (kind === 'snow' ? dt / 70 : -dt / 110), 0, 1);
    this.snowMat.opacity = this.cover * 0.82;
    this.snowMat.visible = this.cover > 0.01;
    if (this.snow.visible) {
      const sp = this.snow.geometry.attributes.position as THREE.BufferAttribute;
      const sa = sp.array as Float32Array;
      for (let i = 0, k = 0; i < sa.length; i += 3, k++) {
        const ph = this.snowPhase[k];
        sa[i + 1] -= dt * (1.1 + (k % 5) * 0.12);
        sa[i] += Math.sin(t * 1.3 + ph) * dt * 0.5;
        sa[i + 2] += Math.cos(t * 0.9 + ph) * dt * 0.3;
        if (sa[i + 1] < 0) sa[i + 1] += 24;
      }
      sp.needsUpdate = true;
      this.snow.position.set(camX, 0, camZ + 4);
    }
    if (this.rain.visible) {
      const rp = this.rain.geometry.attributes.position as THREE.BufferAttribute;
      const ra = rp.array as Float32Array;
      for (let i = 0; i < ra.length; i += 6) {
        ra[i + 1] -= dt * 22;
        ra[i + 4] -= dt * 22;
        if (ra[i + 4] < 0) { ra[i + 1] += 25; ra[i + 4] += 25; }
      }
      rp.needsUpdate = true;
      this.rain.position.set(camX, 0, camZ + 4);
    }
  }
}
