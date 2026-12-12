// Denge simülasyonu: aktif oynayan "akıllı" bir oyuncuyu taklit eder ve
// ilerleme hızını raporlar.  Çalıştır:  node scripts/balance.ts [saat]
import { SHOPS, DECOR, UPGRADES, MAX_STAFF, MAX_MASTERY } from '../src/game/data.ts';
import { computeMods, computeRates, levelCost, staffCost, masteryCost } from '../src/game/economy.ts';
import { newState, type GameState } from '../src/game/state.ts';
import { Game } from '../src/game/sim.ts';

declare const process: { argv: string[] };
const HOURS = Number(process.argv[2] ?? 4);
const COLLECT_EVERY = 12;

function income(s: GameState): number {
  const m = computeMods(s);
  return computeRates(s, m, { dayT: 0, weather: 'cloud', eventMult: 1, boost: false, average: true })
    .reduce((a, r) => a + r.income, 0);
}

type Opt = { label: string; cost: number; apply: (g: Game) => void; gain: number };

function options(g: Game): Opt[] {
  const s = g.s;
  const base = income(s);
  const out: Opt[] = [];
  const clone = () => structuredClone(s) as GameState;
  SHOPS.forEach((d, i) => {
    const sh = s.shops[i];
    // seviye (10'luk paket)
    {
      const n = sh.level === 0 ? 1 : 1;
      const c = levelCost(i, sh.level, n);
      const t = clone(); t.shops[i].level += n;
      if (sh.level > 0 || i === 0 || s.shops[i - 1].level > 0) {
        out.push({ label: `${d.id} lvl ${sh.level + n}`, cost: c, gain: Math.max(income(t) - base, sh.level === 0 ? base * 0.2 + 1e-9 : 0), apply: (gg) => gg.buyLevels(i, n) });
      }
    }
    if (sh.level > 0 && sh.staff < MAX_STAFF) {
      const t = clone(); t.shops[i].staff++;
      out.push({ label: `${d.id} staff ${sh.staff + 1}`, cost: staffCost(i, sh.staff), gain: income(t) - base, apply: (gg) => gg.hire(i) });
    }
    if (sh.level > 0 && sh.mastery < MAX_MASTERY) {
      const t = clone(); t.shops[i].mastery++;
      out.push({ label: `${d.id} USTA ${sh.mastery + 1}`, cost: masteryCost(i, sh.mastery), gain: income(t) - base, apply: (gg) => gg.train(i) });
    }
    if (sh.level > 0 && !sh.manager) {
      // Yönetici: aktif oyunda doğrudan gelir getirmez ama zaman kazandırır.
      const r = computeRates(s, computeMods(s), { dayT: 0, weather: 'cloud', eventMult: 1, boost: false, average: true })[i];
      out.push({ label: `${d.id} MANAGER`, cost: d.managerCost, gain: r.income * 0.35, apply: (gg) => gg.hireManager(i) });
    }
  });
  const nd = s.decor.indexOf(false);
  if (nd >= 0) {
    const t = clone(); t.decor[nd] = true;
    out.push({ label: `decor ${DECOR[nd].id}`, cost: DECOR[nd].cost, gain: income(t) - base, apply: (gg) => gg.buyDecor(nd) });
  }
  for (const u of UPGRADES) {
    if (s.upgrades.includes(u.id)) continue;
    if (u.effect.kind === 'income' && u.effect.shop >= 0 && s.shops[u.effect.shop].level === 0) continue;
    const t = clone(); t.upgrades.push(u.id);
    let gain = income(t) - base;
    if (u.effect.kind === 'register' || u.effect.kind === 'offline' || u.effect.kind === 'tap') gain = base * 0.05;
    out.push({ label: `upg ${u.id}`, cost: u.cost, gain, apply: (gg) => gg.buyUpgrade(u.id) });
    if (out.length > 400) break;
  }
  return out.filter((o) => o.gain > 0 && Number.isFinite(o.cost));
}

function run() {
  const s = newState();
  s.tutorial = 99;
  s.stars = Number(process.argv[3] ?? 0);
  const g = new Game(s);
  const log: string[] = [];
  const firsts = new Set<string>();
  let lastReport = 0;
  for (let t = 0; t < HOURS * 3600; t++) {
    g.tick(1);
    if (t % COLLECT_EVERY === 0) s.shops.forEach((_, i) => g.collect(i));
    // Satın al: en kısa geri ödeme süreli seçenek
    for (let k = 0; k < 20; k++) {
      const opts = options(g);
      if (!opts.length) break;
      opts.sort((a, b) => a.cost / a.gain - b.cost / b.gain);
      // En iyi 4 seçenekten alınabilen ilkini al (gerçek oyuncu beklemez)
      const best = opts.slice(0, 4).find((o) => o.cost <= s.money);
      if (!best) break;
      best.apply(g);
      const key = best.label.replace(/\d+$/, '');
      if (!firsts.has(key) && (best.label.includes('lvl 1') && !best.label.includes('lvl 1') ? false : true)) {
        if (/lvl 1$|MANAGER|decor|upg|staff 2$/.test(best.label)) {
          firsts.add(key);
          log.push(`${fmtT(t)}  ${best.label}  (₺${fmt(best.cost)})`);
        }
      }
    }
    if (t - lastReport >= 1800) {
      lastReport = t;
      log.push(`---- ${fmtT(t)}  gelir/sn ₺${fmt(income(s))}  kazanılan ₺${fmt(s.runEarned)}  yıldız ${g.starsAvailable()}  seviyeler ${s.shops.map((x) => x.level).join(',')}  çalışan ${s.shops.map((x) => x.staff).join(',')}`);
    }
  }
  console.log(log.join('\n'));
  console.log(`SON: gelir/sn ₺${fmt(income(s))}, yıldız hakkı ${g.starsAvailable()}`);
}

function fmt(v: number) {
  const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
  let i = 0;
  while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
  return v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0) + u[i];
}
function fmtT(t: number) {
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = t % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

run();
