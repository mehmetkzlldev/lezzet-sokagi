// Gizlilik politikası metnini (docs/store/privacy-policy-<dil>.md) bloklara ayırır.
// DOM'a dokunmaz; böylece birim testle sınanır. Kaynak hikâye: magaza-hazirligi/story-006.

/** Politika metninin bir bloğu: ara başlık, paragraf ya da madde listesi */
export type PolicyBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'para'; text: string }
  | { kind: 'list'; items: string[] };

export interface PolicyDoc {
  /** `# ` ile başlayan ilk satır (yoksa boş) */
  title: string;
  blocks: PolicyBlock[];
}

/**
 * Bilinçli olarak küçük bir Markdown alt kümesi: `# ` başlık, `## ` ara başlık, `- ` madde,
 * boş satır paragraf ayırır; ardışık düz satırlar tek paragrafta birleşir. Metin her zaman düz
 * yazı olarak kalır (HTML ya da bağlantı yorumlanmaz), arayüz onu textContent ile basar.
 */
export function parsePolicy(md: string): PolicyDoc {
  const doc: PolicyDoc = { title: '', blocks: [] };
  let para: string[] = [];
  let list: string[] | null = null;
  const flush = () => {
    if (para.length) doc.blocks.push({ kind: 'para', text: para.join(' ') });
    para = [];
    if (list) doc.blocks.push({ kind: 'list', items: list });
    list = null;
  };
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith('## ')) { flush(); doc.blocks.push({ kind: 'heading', text: line.slice(3).trim() }); continue; }
    if (line.startsWith('# ')) { flush(); if (!doc.title) doc.title = line.slice(2).trim(); continue; }
    if (line.startsWith('- ')) {
      if (para.length) { doc.blocks.push({ kind: 'para', text: para.join(' ') }); para = []; }
      (list ??= []).push(line.slice(2).trim());
      continue;
    }
    if (list) { doc.blocks.push({ kind: 'list', items: list }); list = null; }
    para.push(line);
  }
  flush();
  return doc;
}
