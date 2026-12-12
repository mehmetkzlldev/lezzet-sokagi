// Panellerin arayüzden kullandığı yüzey. UI bu arayüzü uygular; paneller yalnızca bunu görür.
import type { Game } from '../../game/sim.ts';
import type { World } from '../../three/world.ts';
import type { UPGRADES, Lang } from '../../game/data.ts';
import type { El } from '../dom.ts';

export type PanelId = 'shop' | 'plot' | 'shops' | 'decor' | 'upgrades' | 'tasks' | 'move' | 'settings' | 'privacy' | null;

export interface UiHooks {
  save: () => void;
  reset: () => void;
  setLang: (l: 'auto' | Lang) => void;
  setQuality: (q: 'auto' | 'high' | 'low') => void;
  setFx: (on: boolean) => void;
  /** Dükkânın mutfağını (pişirme oyunu) açar */
  openKitchen: (i: number) => void;
}

export type BuyMode = 1 | 10 | 'max';

export interface PanelHost {
  readonly game: Game;
  /** Sahne arayüzden sonra bağlanır; panel açıldığında olmayabilir */
  readonly world: World | undefined;
  readonly hooks: UiHooks;
  readonly sheet: El;
  readonly sheetHead: El;
  readonly sheetBody: El;
  /** Açık dükkân panelinin dükkânı */
  readonly panelShop: number;
  /** Panel açıkken her yenilemede çağrılır */
  panelUpdate: (() => void) | null;
  readonly buyMode: BuyMode;
  close(): void;
  /** Başka bir paneli aynı sayfada açar (ör. Ayarlar → Gizlilik → Ayarlar) */
  open(id: Exclude<PanelId, null>): void;
  openShop(i: number): void;
  /** Panel başlığı: ikon, başlık, alt yazı ve kapatma düğmesi */
  head(em: string, title: string, sub?: string): void;
  /** ×1 / ×10 / Maks seçici */
  modeSeg(onChange: () => void): El;
  /** Seçili alım kipine göre alınacak seviye sayısı */
  levelCount(i: number): number;
  upgradeAvailable(e: (typeof UPGRADES)[number]['effect']): boolean;
  toast(em: string, text: string): void;
  float(x: number, y: number, text: string, cls?: string): void;
  confetti(): void;
  modal(title: string, text: string, buttons: { label: string; cls?: string; disabled?: boolean; fn: () => void }[]): void;
}
