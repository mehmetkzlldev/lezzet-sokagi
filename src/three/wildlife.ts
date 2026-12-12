// Sokağın kendi kendine yaşayan canlıları: martılar, rıhtım balıkçıları, güvercin sürüsü.
import * as THREE from 'three';
import { buildGull, buildFisherman, buildPigeon } from './models.ts';

interface Gull { g: ReturnType<typeof buildGull>; a: number; r: number; h: number; cx: number; sp: number }
interface Fisher { group: THREE.Group; float: THREE.Object3D; rod: THREE.Object3D; ph: number }
interface Pigeon { group: THREE.Group; head: THREE.Object3D; wl: THREE.Object3D; wr: THREE.Object3D; home: THREE.Vector3; ph: number; fly: number; vx: number; vz: number }

/** Güvercinlerin toplandığı nokta (uzak kaldırım) */
const FLOCK_X = 14.6;

function lerpAngle(a: number, b: number, t: number) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

export class Wildlife {
  private scene: THREE.Scene;
  private gulls: Gull[] = [];
  private fishers: Fisher[] = [];
  private pigeons: Pigeon[] = [];
  private scare = false;
  private tmp = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.addGulls(6, 25);
    [9.5, 22.5, 36, 50].forEach((x, k) => {
      const f = buildFisherman(k);
      f.group.position.set(x, 0.1, 11.75);
      f.group.rotation.y = (k % 2 ? -1 : 1) * 0.12;
      scene.add(f.group);
      this.fishers.push({ ...f, ph: k * 1.7 });
    });
    for (let k = 0; k < 7; k++) {
      const pg = buildPigeon(k);
      const home = new THREE.Vector3(13.5 + (k % 4) * 0.75 + Math.random() * 0.4, 0.1, 9.9 + Math.floor(k / 4) * 0.8 + Math.random() * 0.4);
      pg.group.position.copy(home);
      pg.group.rotation.y = Math.random() * 6;
      scene.add(pg.group);
      this.pigeons.push({ ...pg, home, ph: Math.random() * 6, fly: 0, vx: 0, vz: 0 });
    }
  }

  addGulls(n: number, cx: number) {
    for (let k = 0; k < n; k++) {
      const g = buildGull();
      this.scene.add(g.group);
      this.gulls.push({ g, a: Math.random() * Math.PI * 2, r: 6 + Math.random() * 12, h: 7 + Math.random() * 6, cx: cx + (Math.random() - 0.5) * 30, sp: 0.25 + Math.random() * 0.25 });
    }
  }

  /** Dokunuş bir güvercine denk geldiyse sürüyü havalandırır */
  tapPigeons(project: (v: THREE.Vector3) => { x: number; y: number }, cx: number, cy: number): boolean {
    for (const pg of this.pigeons) {
      if (pg.fly > 0) continue;
      const sp = project(this.tmp.copy(pg.group.position).setY(0.2));
      if (Math.hypot(sp.x - cx, sp.y - cy) < 46) {
        this.scare = true;
        return true;
      }
    }
    return false;
  }

  update(dt: number, t: number, walkers: readonly { m: { group: THREE.Group } }[]) {
    // martılar: deniz üstünde geniş daireler
    for (const gl of this.gulls) {
      gl.a += dt * gl.sp;
      gl.g.group.position.set(gl.cx + Math.cos(gl.a) * gl.r, gl.h + Math.sin(gl.a * 3) * 0.6, 16 + Math.sin(gl.a) * gl.r * 0.5);
      gl.g.group.rotation.y = -gl.a + Math.PI / 2;
      const f = Math.sin(t * 9 + gl.r) * 0.6;
      gl.g.wl.rotation.x = f;
      gl.g.wr.rotation.x = -f;
    }
    // balıkçılar: şamandıra oynar, balık vurunca dalar
    for (const f of this.fishers) {
      const bite = Math.sin(t * 0.35 + f.ph) > 0.96;
      f.float.position.y = -0.75 + Math.sin(t * 2 + f.ph) * 0.04 - (bite ? 0.12 + Math.sin(t * 18) * 0.05 : 0);
      f.rod.rotation.x = 0.95 + Math.sin(t * 0.8 + f.ph) * 0.02 - (bite ? 0.08 : 0);
    }
    // güvercinler: yakından geçen biri ya da dokunuş sürüyü havalandırır
    let scare = this.scare;
    this.scare = false;
    if (!scare) {
      for (const p of walkers) {
        const pos = p.m.group.position;
        if (Math.abs(pos.x - FLOCK_X) < 2.2 && pos.z > 9.0) { scare = true; break; }
      }
    }
    for (const pg of this.pigeons) {
      const g = pg.group;
      if (pg.fly <= 0 && scare) {
        pg.fly = 7 + Math.random() * 3;
        pg.vx = (Math.random() - 0.5) * 3;
        pg.vz = 1.5 + Math.random() * 2;
      }
      if (pg.fly > 0) {
        pg.fly -= dt;
        pg.wl.visible = pg.wr.visible = true;
        const fl = Math.sin(t * 26 + pg.ph) * 0.9;
        pg.wl.rotation.x = fl;
        pg.wr.rotation.x = -fl;
        if (pg.fly > 3) {
          // kalkış ve denize doğru tur
          g.position.x += pg.vx * dt;
          g.position.z += pg.vz * dt;
          g.position.y = Math.min(6 + pg.ph * 0.3, g.position.y + dt * 3.2);
          g.rotation.y = Math.atan2(pg.vx, pg.vz) - Math.PI / 2;
        } else {
          // yuvaya dönüş
          g.position.lerp(pg.home, Math.min(1, dt * 1.6));
          g.rotation.y = lerpAngle(g.rotation.y, Math.atan2(pg.home.x - g.position.x, pg.home.z - g.position.z) - Math.PI / 2, dt * 3);
          if (pg.fly <= 0) {
            g.position.copy(pg.home);
            pg.wl.visible = pg.wr.visible = false;
          }
        }
      } else {
        // yem gagalama
        const peck = Math.sin(t * 3 + pg.ph * 2);
        pg.head.rotation.z = peck > 0.55 ? (-0.9 * (peck - 0.55)) / 0.45 : 0;
        if (Math.sin(t * 0.4 + pg.ph) > 0.97) g.rotation.y += dt * 2;
      }
    }
  }
}
