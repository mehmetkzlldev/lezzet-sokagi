// Tamamen sentezlenen ses efektleri ve sakin, prosedürel müzik (hazır ses dosyası yok).
type Sfx = 'coin' | 'tap' | 'buy' | 'level' | 'unlock' | 'meow' | 'woof' | 'error' | 'whoosh' | 'achieve' | 'horn' | 'special';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfxGain!: GainNode;
  private musicGain!: GainNode;
  sound = true;
  music = true;
  private musicTimer: number | null = null;
  private step = 0;
  private lastCoin = 0;
  private ambGain!: GainNode;
  private rainG!: GainNode;
  private windG!: GainNode;
  private crowdG!: GainNode;
  private night = false;

  /** İlk kullanıcı dokunuşunda çağrılmalı (iOS kuralı) */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.55;
      this.sfxGain.connect(this.master);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.0;
      this.musicGain.connect(this.master);
      this.buildReverb();
      this.buildAmbience();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.applyMusic();
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') void this.ctx.suspend();
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setSound(on: boolean) {
    this.sound = on;
  }

  setMusic(on: boolean) {
    this.music = on;
    this.applyMusic();
  }

  private applyMusic() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(this.music ? 0.16 : 0, now, 0.8);
    if (this.music && this.musicTimer === null) {
      this.musicTimer = window.setInterval(() => this.musicTick(), 125);
    } else if (!this.music && this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  /** Üretilmiş darbe tepkisiyle yumuşak yankı (müzik için) */
  private buildReverb() {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * 2.2);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const conv = ctx.createConvolver();
    conv.buffer = ir;
    const send = ctx.createGain();
    send.gain.value = 0.45;
    const ret = ctx.createGain();
    ret.gain.value = 0.6;
    this.musicGain.connect(send);
    send.connect(conv);
    conv.connect(ret);
    ret.connect(this.master);
  }

  /** Ortam sesleri: yağmur, rüzgâr, kalabalık uğultusu (gürültüden süzülerek) */
  private buildAmbience() {
    const ctx = this.ctx!;
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b = 0.97 * b + 0.03 * w; // biraz pembe
      d[i] = w * 0.6 + b * 2;
    }
    this.ambGain = ctx.createGain();
    this.ambGain.gain.value = this.sound ? 1 : 0;
    this.ambGain.connect(this.master);
    const mk = (type: BiquadFilterType, f: number, q: number) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.loopStart = Math.random();
      const fl = ctx.createBiquadFilter();
      fl.type = type;
      fl.frequency.value = f;
      fl.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(fl);
      fl.connect(g);
      g.connect(this.ambGain);
      src.start(0, Math.random() * 2);
      return { g, fl };
    };
    this.rainG = mk('highpass', 900, 0.5).g;
    const wind = mk('lowpass', 420, 1.2);
    this.windG = wind.g;
    // rüzgâr uğultusu için yavaş titreşim
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const lg = ctx.createGain();
    lg.gain.value = 180;
    lfo.connect(lg);
    lg.connect(wind.fl.frequency);
    lfo.start();
    this.crowdG = mk('bandpass', 520, 0.9).g;
  }

  /** Dünyadan saniyede birkaç kez çağrılır */
  setAmbience(o: { rain: boolean; snow: boolean; people: number; night: boolean }) {
    this.night = o.night;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.ambGain.gain.setTargetAtTime(this.sound ? 1 : 0, t, 0.3);
    this.rainG.gain.setTargetAtTime(o.rain ? 0.09 : 0, t, 1.5);
    this.windG.gain.setTargetAtTime(o.snow ? 0.07 : 0.012, t, 2);
    this.crowdG.gain.setTargetAtTime(Math.min(0.035, o.people * 0.0011) * (o.night ? 0.6 : 1), t, 1.5);
  }

  /** Martı çığlığı */
  gull() {
    if (!this.sound || !this.ctx) return;
    const ctx = this.ctx;
    for (let k = 0; k < 3; k++) {
      const t0 = ctx.currentTime + k * 0.32;
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(1500, t0);
      o.frequency.exponentialRampToValueAtTime(950, t0 + 0.26);
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1700;
      f.Q.value = 3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
      o.connect(f);
      f.connect(g);
      g.connect(this.sfxGain);
      o.start(t0);
      o.stop(t0 + 0.32);
    }
  }

  /** Müzik için yumuşak telli çalgı sesi (alçak geçiren filtreli) */
  private pluck(freq: number, dur: number, vol: number) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq;
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = freq * 2.005;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq * 6, t0);
    f.frequency.exponentialRampToValueAtTime(freq * 1.5, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    o.connect(f);
    o2.connect(g2);
    g2.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    o.start(t0);
    o2.start(t0);
    o.stop(t0 + dur + 0.05);
    o2.stop(t0 + dur + 0.05);
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, dest?: AudioNode, slide?: number) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(dest ?? this.sfxGain);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  private noise(dur: number, vol: number, freq: number, when = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start(t0);
  }

  play(s: Sfx) {
    if (!this.sound || !this.ctx) return;
    switch (s) {
      case 'coin': {
        const now = performance.now();
        if (now - this.lastCoin < 70) return;
        this.lastCoin = now;
        this.tone(1318, 0.09, 'square', 0.08);
        this.tone(1976, 0.22, 'square', 0.07, 0.06);
        break;
      }
      case 'tap':
        this.tone(660, 0.06, 'triangle', 0.12);
        break;
      case 'buy':
        this.tone(523, 0.08, 'triangle', 0.15);
        this.tone(784, 0.12, 'triangle', 0.13, 0.05);
        break;
      case 'level':
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.14, i * 0.06));
        break;
      case 'unlock':
        [392, 523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.15, i * 0.07));
        this.noise(0.4, 0.1, 3000, 0.35);
        break;
      case 'achieve':
        [659, 831, 988, 1318].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.18, i * 0.09));
        break;
      case 'meow':
        this.tone(700, 0.35, 'sawtooth', 0.05, 0, undefined, 1100);
        this.tone(1100, 0.25, 'sine', 0.08, 0.15, undefined, 650);
        break;
      case 'woof':
        this.tone(320, 0.12, 'sawtooth', 0.07, 0, undefined, 180);
        this.tone(300, 0.14, 'sawtooth', 0.06, 0.18, undefined, 160);
        break;
      case 'error':
        this.tone(220, 0.15, 'square', 0.08);
        this.tone(180, 0.2, 'square', 0.08, 0.1);
        break;
      case 'whoosh':
        this.noise(0.35, 0.25, 1200);
        break;
      case 'horn':
        this.tone(146, 1.2, 'sawtooth', 0.05);
        this.tone(220, 1.2, 'sawtooth', 0.04);
        break;
      case 'special':
        [988, 1318, 988, 1568].forEach((f, i) => this.tone(f, 0.15, 'sine', 0.14, i * 0.08));
        break;
    }
  }

  // Hicaz esintili dizi üzerinde sakin bir melodi + bas (gece daha yavaş ve yumuşak)
  private musicTick() {
    if (!this.ctx || !this.music || this.ctx.state !== 'running') return;
    if (this.night && this.step % 2 === 1) { this.step++; return; }
    const scale = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33];
    const bar = Math.floor(this.step / 16) % 8;
    const pos = this.step % 16;
    const roots = [0, 3, 4, 0, 3, 5, 4, 0];
    const vol = this.night ? 0.6 : 1;
    if (pos === 0) {
      this.tone(scale[roots[bar]] / 2, 2.2, 'sine', 0.2 * vol, 0, this.musicGain);
      this.tone(scale[(roots[bar] + 4) % 8] / 2, 2.2, 'sine', 0.08 * vol, 0, this.musicGain);
    }
    if (pos === 8) this.tone(scale[roots[bar]] / 2, 1.0, 'sine', 0.13 * vol, 0, this.musicGain);
    const h = Math.sin(this.step * 12.9898 + bar * 78.233) * 43758.5453;
    const r = h - Math.floor(h);
    if (pos % 2 === 0 && r < 0.55) {
      const idx = (roots[bar] + Math.floor(r * 10)) % 8;
      this.pluck(scale[idx] * 2, 0.9, 0.11 * vol);
    }
    // ritim: hafif def vuruşu
    if (!this.night && (pos === 0 || pos === 6 || pos === 10)) this.tone(110, 0.08, 'sine', 0.05, 0, this.musicGain, 60);
    this.step++;
  }
}

export const audio = new AudioEngine();
