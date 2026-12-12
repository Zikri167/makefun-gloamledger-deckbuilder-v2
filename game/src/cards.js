// Card catalogue: every ledger-verse the captain can draft.
// Fields the engine reads: dmg/hits/block/draw/ink/energy/heal/gold,
// status {kind,n} on target, selfStatus, aoe, exhaust, retain, power.
export const CARDS = [
  // --- starting verses ---
  { id:'toll-strike', name:'Toll Strike', cost:1, type:'Strike', rarity:'starter', art:'hook', dmg:7, text:'Deal 7. The toll is due.' },
  { id:'harbor-guard', name:'Harbor Guard', cost:1, type:'Shelter', rarity:'starter', art:'shell', block:7, text:'Gain 7 Block.' },
  { id:'ink-dab', name:'Ink Dab', cost:0, type:'Rite', rarity:'starter', art:'ink', ink:1, draw:1, exhaust:true, text:'Gain 1 Ink. Draw 1. Exhaust.' },
  // --- strikes ---
  { id:'moonhook', name:'Moonhook', cost:1, type:'Strike', rarity:'common', art:'moon', dmg:9, text:'Deal 9.' },
  { id:'twin-ripples', name:'Twin Ripples', cost:1, type:'Strike', rarity:'common', art:'wave', dmg:4, hits:2, text:'Deal 4 twice.' },
  { id:'lantern-jab', name:'Lantern Jab', cost:0, type:'Strike', rarity:'common', art:'lantern', dmg:4, text:'Deal 4.' },
  { id:'soak-the-page', name:'Soak the Page', cost:1, type:'Strike', rarity:'common', art:'wave', dmg:6, status:{kind:'soaked',n:2}, text:'Deal 6. Apply 2 Soaked.' },
  { id:'kindle-mark', name:'Kindle Mark', cost:1, type:'Strike', rarity:'common', art:'flame', dmg:5, status:{kind:'kindled',n:3}, text:'Deal 5. Apply 3 Kindled.' },
  { id:'gull-dive', name:'Gull Dive', cost:1, type:'Strike', rarity:'common', art:'feather', dmg:8, draw:1, text:'Deal 8. Draw 1.' },
  { id:'anchor-drop', name:'Anchor Drop', cost:2, type:'Strike', rarity:'uncommon', art:'anchor', dmg:17, status:{kind:'brittle',n:1}, text:'Deal 17. Apply 1 Brittle.' },
  { id:'bell-toll', name:'Bell Toll', cost:2, type:'Strike', rarity:'uncommon', art:'bell', dmg:9, aoe:true, text:'Deal 9 to ALL enemies.' },
  { id:'ledger-cut', name:'Ledger Cut', cost:1, type:'Strike', rarity:'uncommon', art:'quill', dmg:6, inkCost:1, text:'Spend 1 Ink: deal 6, then 6 again.', dmg2:6 },
  { id:'starfall-verse', name:'Starfall Verse', cost:3, type:'Strike', rarity:'rare', art:'star', dmg:26, exhaust:true, text:'Deal 26. Exhaust.' },
  { id:'undertow', name:'Undertow', cost:2, type:'Strike', rarity:'uncommon', art:'wave', dmg:11, status:{kind:'weak',n:2}, text:'Deal 11. Apply 2 Weak.' },
  { id:'glass-eel', name:'Glass Eel', cost:1, type:'Strike', rarity:'uncommon', art:'eel', dmg:3, hits:3, text:'Deal 3 three times.' },
  { id:'debt-collector', name:'Debt Collector', cost:1, type:'Strike', rarity:'uncommon', art:'coin', dmg:7, gold:6, text:'Deal 7. Gain 6 Gold.' },
  { id:'floodgate', name:'Floodgate', cost:2, type:'Strike', rarity:'rare', art:'gate', dmg:8, aoe:true, status:{kind:'soaked',n:2}, text:'Deal 8 to ALL. Apply 2 Soaked to ALL.' },
  { id:'final-entry', name:'Final Entry', cost:2, type:'Strike', rarity:'rare', art:'book', dmg:10, exhaustBonus:2, text:'Deal 10, +2 per card Exhausted this fight. Exhaust.', exhaust:true },
  // --- shelters ---
  { id:'reef-wall', name:'Reef Wall', cost:2, type:'Shelter', rarity:'common', art:'reef', block:14, text:'Gain 14 Block.' },
  { id:'oilskin', name:'Oilskin Coat', cost:1, type:'Shelter', rarity:'common', art:'coat', block:6, retain:true, text:'Gain 6 Block. Retain.' },
  { id:'tide-shield', name:'Tide Shield', cost:1, type:'Shelter', rarity:'common', art:'wave', block:5, tideBlock:6, text:'Gain 5 Block. On Ebb, gain 6 more.' },
  { id:'shell-parry', name:'Shell Parry', cost:1, type:'Shelter', rarity:'uncommon', art:'shell', block:8, draw:1, text:'Gain 8 Block. Draw 1.' },
  { id:'harbor-mist', name:'Harbor Mist', cost:1, type:'Shelter', rarity:'uncommon', art:'mist', block:6, selfStatus:{kind:'ward',n:1}, text:'Gain 6 Block. Gain 1 Ward.' },
  { id:'barnacle-plate', name:'Barnacle Plate', cost:2, type:'Shelter', rarity:'uncommon', art:'shell', block:11, selfStatus:{kind:'plated',n:3}, text:'Gain 11 Block. Gain 3 Plated.' },
  { id:'second-wind', name:'Second Wind', cost:1, type:'Shelter', rarity:'uncommon', art:'feather', heal:5, exhaust:true, text:'Heal 5. Exhaust.' },
  { id:'glass-dome', name:'Glass Dome', cost:3, type:'Shelter', rarity:'rare', art:'dome', block:24, text:'Gain 24 Block.' },
  { id:'counter-current', name:'Counter-Current', cost:1, type:'Shelter', rarity:'rare', art:'wave', block:7, reflect:6, text:'Gain 7 Block. Attackers take 6 this turn.' },
  // --- rites ---
  { id:'read-the-tide', name:'Read the Tide', cost:0, type:'Rite', rarity:'common', art:'moon', draw:2, text:'Draw 2.' },
  { id:'fresh-ink', name:'Fresh Ink', cost:0, type:'Rite', rarity:'common', art:'ink', ink:2, exhaust:true, text:'Gain 2 Ink. Exhaust.' },
  { id:'marginalia', name:'Marginalia', cost:1, type:'Rite', rarity:'common', art:'quill', draw:1, ink:1, text:'Draw 1. Gain 1 Ink.' },
  { id:'weak-verse', name:'Faltering Verse', cost:1, type:'Rite', rarity:'common', art:'bell', status:{kind:'weak',n:2}, draw:1, text:'Apply 2 Weak. Draw 1.' },
  { id:'mark-the-debt', name:'Mark the Debt', cost:0, type:'Rite', rarity:'uncommon', art:'coin', status:{kind:'marked',n:2}, text:'Apply 2 Marked.' },
  { id:'lantern-oil', name:'Lantern Oil', cost:1, type:'Rite', rarity:'uncommon', art:'lantern', energy:1, ink:1, exhaust:true, text:'Gain 1 Energy and 1 Ink. Exhaust.' },
  { id:'rewrite', name:'Rewrite the Night', cost:1, type:'Rite', rarity:'uncommon', art:'book', discardDraw:true, text:'Discard your hand. Draw that many +1.' },
  { id:'soaking-rain', name:'Soaking Rain', cost:1, type:'Rite', rarity:'uncommon', art:'rain', aoe:true, status:{kind:'soaked',n:3}, text:'Apply 3 Soaked to ALL.' },
  { id:'ember-psalm', name:'Ember Psalm', cost:2, type:'Rite', rarity:'rare', art:'flame', aoe:true, status:{kind:'kindled',n:5}, text:'Apply 5 Kindled to ALL.' },
  { id:'borrowed-hour', name:'Borrowed Hour', cost:0, type:'Rite', rarity:'rare', art:'hour', energy:2, exhaust:true, selfStatus:{kind:'frail',n:1}, text:'Gain 2 Energy. Gain 1 Frail. Exhaust.' },
  // --- powers (stay in play, listed beside the captain) ---
  { id:'tide-ledger', name:'Tide Ledger', cost:2, type:'Power', rarity:'rare', art:'book', power:'tideLedger', text:'Power: Flood and Ebb bonuses are +2 stronger.' },
  { id:'everlit-lantern', name:'Everlit Lantern', cost:1, type:'Power', rarity:'uncommon', art:'lantern', power:'everlit', text:'Power: gain 1 Ink each turn.' },
  { id:'iron-keel', name:'Iron Keel', cost:1, type:'Power', rarity:'uncommon', art:'anchor', power:'ironKeel', text:'Power: gain 3 Block each turn.' },
  { id:'hungry-margin', name:'Hungry Margin', cost:2, type:'Power', rarity:'rare', art:'quill', power:'hungry', text:'Power: whenever you Exhaust a card, draw 1.' },
  { id:'storm-choir', name:'Storm Choir', cost:2, type:'Power', rarity:'rare', art:'bell', power:'storm', text:'Power: Strikes deal +2 damage.' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const STARTER_DECK = ['toll-strike','toll-strike','toll-strike','toll-strike','harbor-guard','harbor-guard','harbor-guard','harbor-guard','ink-dab','moonhook'];
export const DRAFT_POOL = CARDS.filter(c => c.rarity !== 'starter').map(c => c.id);
// An upgraded verse: bigger numbers, same soul. Pure, so tests can call it.
export function upgraded(card) {
  const c = { ...card, upgraded: true, name: card.name + '+' };
  if (c.dmg) c.dmg += 3;
  if (c.dmg2) c.dmg2 += 3;
  if (c.block) c.block += 4;
  if (c.heal) c.heal += 3;
  if (c.status) c.status = { ...c.status, n: c.status.n + 1 };
  if (c.draw && c.cost > 0) c.draw += 0; // keep draw honest; numbers carry the upgrade
  c.text = c.text.replace(/\d+/, m => String(Number(m) + (card.dmg ? 3 : 4)));
  return c;
}
export function cardOf(inst) { // inst = {id, up}
  const base = CARD_BY_ID[inst.id];
  return inst.up ? upgraded(base) : base;
}
export const STATUS_INFO = {
  soaked: { label:'Soaked', icon:'≋', desc:'takes +2 from each hit' },
  kindled:{ label:'Kindled', icon:'♨', desc:'burns at turn start' },
  marked: { label:'Marked', icon:'◎', desc:'first hit each turn +4' },
  brittle:{ label:'Brittle', icon:'◇', desc:'Block gains halved' },
  weak:   { label:'Weak', icon:'▽', desc:'attacks deal 25% less' },
  frail:  { label:'Frail', icon:'▽', desc:'Block gains 25% less' },
  ward:   { label:'Ward', icon:'✦', desc:'negates one debuff' },
  plated: { label:'Plated', icon:'⬢', desc:'Block each turn, fades when hit' },
  strength:{ label:'Strength', icon:'▲', desc:'attacks deal more' },
};
