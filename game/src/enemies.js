// Enemy catalogue: drowned constellation-beasts and toll-keepers.
// intent kinds: attack, multi, block, buff, debuff, summon, charge.
export const ENEMIES = [
  { id:'gloam-eel', name:'Gloam Eel', kind:'eel', hp:42, hue:'#7ee0c3', accent:'#ffd166',
    moves:[{k:'attack',n:9},{k:'multi',n:4,hits:2},{k:'debuff',label:'Soak'}] },
  { id:'toll-crab', name:'Toll Crab', kind:'crab', hp:55, hue:'#ff8a6b', accent:'#ffe3b3',
    moves:[{k:'block',n:12},{k:'attack',n:11},{k:'buff',n:2}] },
  { id:'lantern-moth', name:'Lantern Moth', kind:'moth', hp:34, hue:'#c9a7ff', accent:'#fff3b0',
    moves:[{k:'attack',n:7},{k:'debuff',label:'Frail'},{k:'multi',n:3,hits:3}] },
  { id:'bell-wraith', name:'Bell Wraith', kind:'wraith', hp:48, hue:'#9fd8ff', accent:'#e8f6ff',
    moves:[{k:'charge',n:18},{k:'attack',n:8},{k:'block',n:10}] },
  { id:'reef-turtle', name:'Reefback Turtle', kind:'turtle', hp:72, hue:'#8fd07a', accent:'#ffe9a8',
    moves:[{k:'block',n:16},{k:'attack',n:13},{k:'buff',n:2}] },
  { id:'ink-octopus', name:'Ink Octopus', kind:'octopus', hp:58, hue:'#b388ff', accent:'#ffd6ff',
    moves:[{k:'multi',n:3,hits:4},{k:'debuff',label:'Weak'},{k:'attack',n:12}] },
  { id:'gull-warden', name:'Gull Warden', kind:'crane', hp:44, hue:'#f4f1de', accent:'#ffb703',
    moves:[{k:'attack',n:10},{k:'multi',n:5,hits:2},{k:'buff',n:2}] },
  { id:'shell-knight', name:'Shell Knight', kind:'knight', hp:66, hue:'#ffd166', accent:'#8ecae6',
    moves:[{k:'attack',n:12},{k:'block',n:14},{k:'attack',n:15}] },
  { id:'star-jelly', name:'Star Jelly', kind:'jelly', hp:38, hue:'#ffafcc', accent:'#cdb4db',
    moves:[{k:'debuff',label:'Soak'},{k:'attack',n:8},{k:'summon',label:'Minnow'}] },
  { id:'drowned-choir', name:'Drowned Choir', kind:'choir', hp:52, hue:'#a2d2ff', accent:'#ffffff',
    moves:[{k:'buff',n:3},{k:'multi',n:4,hits:3},{k:'debuff',label:'Frail'}] },
  { id:'harbor-hound', name:'Harbor Hound', kind:'hound', hp:46, hue:'#e0aaff', accent:'#ffd60a',
    moves:[{k:'multi',n:5,hits:2},{k:'attack',n:12},{k:'attack',n:9}] },
  { id:'moon-ray', name:'Moon Ray', kind:'ray', hp:50, hue:'#90e0ef', accent:'#caf0f8',
    moves:[{k:'attack',n:11},{k:'block',n:12},{k:'multi',n:4,hits:3}] },
  { id:'minnow', name:'Ledger Minnow', kind:'eel', hp:18, hue:'#a7f3d0', accent:'#fef08a',
    moves:[{k:'attack',n:5},{k:'attack',n:6}] },
  // elites
  { id:'tide-taxman', name:'The Tide Taxman', kind:'knight', hp:110, elite:true, hue:'#ffb703', accent:'#ff5d5d',
    moves:[{k:'attack',n:16},{k:'buff',n:3},{k:'multi',n:6,hits:3},{k:'block',n:18}] },
  { id:'constellation-whale', name:'Constellation Whale', kind:'whale', hp:135, elite:true, hue:'#7cc7ff', accent:'#fff6c9',
    moves:[{k:'charge',n:24},{k:'attack',n:14},{k:'summon',label:'Minnow'},{k:'block',n:16}] },
  { id:'widow-of-bells', name:'Widow of Bells', kind:'wraith', hp:98, elite:true, hue:'#e0aaff', accent:'#ffffff',
    moves:[{k:'debuff',label:'Weak'},{k:'multi',n:5,hits:3},{k:'attack',n:17},{k:'buff',n:2}] },
  // boss, two phases handled by the engine at half health
  { id:'auditor', name:'THE DROWNED AUDITOR', kind:'auditor', hp:230, boss:true, hue:'#ffd166', accent:'#ff5d5d',
    moves:[{k:'attack',n:18},{k:'summon',label:'Minnow'},{k:'multi',n:7,hits:3},{k:'buff',n:3},{k:'block',n:22}],
    phase2:[{k:'charge',n:30},{k:'multi',n:8,hits:3},{k:'debuff',label:'Frail'},{k:'attack',n:22}] },
  { id:'harbor-mother', name:'MOTHER OF THE FLOOD', kind:'whale', hp:210, boss:true, hue:'#64dfdf', accent:'#ffd166',
    moves:[{k:'multi',n:6,hits:3},{k:'block',n:20},{k:'summon',label:'Minnow'},{k:'attack',n:19}],
    phase2:[{k:'charge',n:28},{k:'attack',n:23},{k:'buff',n:3},{k:'multi',n:9,hits:2}] },
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map(e => [e.id, e]));
export const INTENT_LABEL = {
  attack: m => `⚔ ${m.n}`, multi: m => `⚔ ${m.n}×${m.hits}`, block: m => `⛨ ${m.n}`,
  buff: m => `▲ +${m.n} STR`, debuff: m => `☠ ${m.label}`, summon: m => `✚ ${m.label}`,
  charge: m => `☄ ${m.n}`,
};
export const INTENT_WORD = {
  attack:'ATTACK', multi:'MULTI-HIT', block:'BLOCKING', buff:'GROWING STRONGER',
  debuff:'CURSE INCOMING', summon:'SUMMONING', charge:'CHARGED STRIKE',
};
