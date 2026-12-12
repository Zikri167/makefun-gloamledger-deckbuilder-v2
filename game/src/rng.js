// Seeded randomness: one small deterministic generator for whole runs,
// so a seed typed on the title screen replays the same drowned market.
export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text || 'gloam');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export class Rng {
  constructor(seedText) { this.state = hashSeed(seedText) || 1; this.seedText = String(seedText || 'gloam'); }
  next() { // mulberry32
    this.state = (this.state + 0x6D2B79F5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  chance(p) { return this.next() < p; }
  shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  sample(list, n) { return this.shuffle(list).slice(0, n); }
}
export function randomSeedText() {
  const words = ['tide', 'ledger', 'lantern', 'gloam', 'ink', 'moon', 'harbor', 'verse', 'bell', 'reef'];
  return words[Math.floor(Math.random() * words.length)] + '-' + Math.floor(1000 + Math.random() * 9000);
}
