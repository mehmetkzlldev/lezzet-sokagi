// Görsel efektler: GPU'da hesaplanan su ve son işlem (minyatür bulanıklığı + renk derecelendirme).
import * as THREE from 'three';

const NOISE = /* glsl */ `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}`;

export interface WaterUniforms {
  uTime: { value: number };
  uNight: { value: number };
  uLamps: { value: number };
  uShallow: { value: THREE.Color };
  uDeep: { value: THREE.Color };
  uSky: { value: THREE.Color };
  uFog: { value: THREE.Color };
  uSun: { value: THREE.Color };
  uSunDir: { value: THREE.Vector3 };
  [k: string]: THREE.IUniform;
}

/** Deniz: dalga, köpük, güneş parıltısı ve gece ışık yansımaları tamamen ekran kartında hesaplanır. */
export function createWaterMaterial(low: boolean): THREE.ShaderMaterial {
  const uniforms: WaterUniforms = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uLamps: { value: 0 },
    uShallow: { value: new THREE.Color(0x2fc2cc) },
    uDeep: { value: new THREE.Color(0x1f78a8) },
    uSky: { value: new THREE.Color(0xcfe9ff) },
    uFog: { value: new THREE.Color(0xcfe9ff) },
    uSun: { value: new THREE.Color(0xfff2dc) },
    uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.4) },
  };
  return new THREE.ShaderMaterial({
    uniforms,
    defines: low ? { LOW: 1 } : {},
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vW;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        float d = smoothstep(13.0, 22.0, w.z);
        w.y += (sin(w.x * 0.35 + uTime * 1.3) * 0.10 + cos(w.z * 0.5 + uTime * 1.1) * 0.08) * (0.35 + 0.65 * d);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uNight, uLamps;
      uniform vec3 uShallow, uDeep, uSky, uFog, uSun, uSunDir;
      varying vec3 vW;
      ${NOISE}
      float height(vec2 p, float t){
        return noise(p * 0.6 + vec2(t * 0.25, t * 0.12)) * 0.65 + noise(p * 1.7 - vec2(t * 0.2, -t * 0.3)) * 0.35;
      }
      void main(){
        vec2 p = vW.xz;
        float t = uTime;
        vec3 v = normalize(cameraPosition - vW);
        float edge = vW.z - 13.05;
        float dist = clamp(edge / 20.0, 0.0, 1.0);
        vec3 col = mix(uShallow, uDeep, smoothstep(0.0, 1.0, dist));
      #ifndef LOW
        float h = height(p, t);
        float e = 0.3;
        vec3 n = normalize(vec3(-(height(p + vec2(e, 0.0), t) - h) * 2.4, 1.0, -(height(p + vec2(0.0, e), t) - h) * 2.4));
        float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        col = mix(col, uSky, fres * 0.16);
        vec3 hlf = normalize(uSunDir + v);
        col += uSun * pow(max(dot(n, hlf), 0.0), 120.0) * 0.9;
        float sp = smoothstep(0.93, 0.97, noise(p * 4.0 + t * 0.6)) * step(0.5, noise(p * 1.4 - t * 0.22));
        col += uSun * sp * 0.38 * (1.0 - uNight * 0.6);
      #endif
        // çizgi film dalga şeritleri
        float bands = smoothstep(0.6, 0.67, noise(vec2(p.x * 0.22 + t * 0.07, p.y * 1.5 - t * 0.22)));
        col += bands * 0.06 * (1.0 - uNight * 0.6);
        // derinlik hissi: koyu dalga çukurları
        col *= 0.9 + 0.1 * smoothstep(0.25, 0.6, noise(vec2(p.x * 0.3 - t * 0.05, p.y * 0.9 + t * 0.12)));
        // rıhtım dibinde ince, kıvrımlı köpük çizgileri
        float fn = noise(vec2(p.x * 1.6 + t * 0.3, t * 0.4));
        float w1 = 0.1 + fn * 0.22;
        float foam = 1.0 - smoothstep(w1, w1 + 0.07, edge);
        float e2 = edge - (0.55 + 0.25 * sin(t * 0.9) + fn * 0.35);
        foam += (1.0 - smoothstep(0.0, 0.07, abs(e2))) * 0.55 * step(0.35, noise(vec2(p.x * 0.9, t * 0.2)));
        foam += smoothstep(0.74, 0.8, noise(p * 1.05 + vec2(t * 0.1, -t * 0.16))) * 0.16 * (1.0 - dist);
        col = mix(col, vec3(1.0), clamp(foam, 0.0, 1.0) * 0.9 * (1.0 - uNight * 0.45));
        // gece: sokak ışıklarının sudaki yansıması
        float streak = exp(-max(edge, 0.0) * 0.3) * pow(0.5 + 0.5 * sin(p.x * 0.9 + sin(p.y * 2.2 + t * 2.0) * 0.7), 3.0);
        col += vec3(1.0, 0.7, 0.34) * streak * uNight * (0.05 + 0.32 * uLamps);
        float fd = length(cameraPosition - vW);
        col = mix(col, uFog, smoothstep(70.0, 170.0, fd));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/** Son işlem: minyatür (tilt-shift) bulanıklığı, canlılık, kontrast, kenar karartma. */
export const FinalShader = {
  name: 'FinalShader',
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uBlur: { value: 6 },
    uFocus: { value: 0.56 },
    uRange: { value: 0.2 },
    uSat: { value: 1.16 },
    uCon: { value: 1.06 },
    uVig: { value: 0.55 },
    uTint: { value: new THREE.Color(1, 1, 1) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uRes;
    uniform float uBlur, uFocus, uRange, uSat, uCon, uVig;
    uniform vec3 uTint;
    varying vec2 vUv;
    void main(){
      float d = abs(vUv.y - uFocus);
      float amt = smoothstep(uRange, uRange + 0.34, d);
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (amt > 0.02) {
        vec2 px = amt * uBlur / uRes;
        vec3 acc = c;
        for (int i = 1; i <= 12; i++) {
          float a = float(i) * 2.39996;
          float r = sqrt(float(i) / 12.0);
          acc += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * r * px).rgb;
        }
        c = acc / 13.0;
      }
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, uSat);
      c = (c - 0.5) * uCon + 0.5;
      c *= uTint;
      vec2 q = vUv - 0.5;
      c *= 1.0 - dot(q, q) * uVig;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};
