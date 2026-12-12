// Marginalia relics: small rule-rewrites pinned to the ledger's edge.
// Each hook is checked by name in the engine / run flow.
export const RELICS = [
  { id:'brass-compass', name:'Brass Compass', icon:'✧', desc:'Start each fight with 6 Block.' },
  { id:'inkwell-heart', name:'Inkwell Heart', icon:'✒', desc:'Gain 2 Ink at fight start.' },
  { id:'gull-feather', name:'Gull Feather', icon:'≋', desc:'Draw 1 extra card on turn 1.' },
  { id:'toll-bell', name:'Pocket Toll Bell', icon:'♫', desc:'First Strike each fight deals +5.' },
  { id:'moon-coin', name:'Moon Coin', icon:'☾', desc:'Gain 25% more Gold.' },
  { id:'barnacle-charm', name:'Barnacle Charm', icon:'◎', desc:'Heal 3 after each fight.' },
  { id:'storm-lantern', name:'Storm Lantern', icon:'✦', desc:'Flood bonus is +1 stronger.' },
  { id:'ebb-anchor', name:'Ebb Anchor', icon:'⚓', desc:'Ebb bonus is +2 stronger.' },
  { id:'glass-eye', name:'Glass Eye', icon:'◉', desc:'Enemies start with 1 Soaked.' },
  { id:'ember-seal', name:'Ember Seal', icon:'♨', desc:'Enemies start with 2 Kindled.' },
  { id:'captains-key', name:"Captain's Key", icon:'⚿', desc:'Shops cost 20% less.' },
  { id:'second-ledger', name:'Second Ledger', icon:'▤', desc:'Draft offers 4 cards instead of 3.' },
  { id:'iron-rudder', name:'Iron Rudder', icon:'☸', desc:'Gain 1 Energy on turn 1.' },
  { id:'salt-crown', name:'Salt Crown', icon:'♛', desc:'Start each fight with 1 Strength.' },
  { id:'paper-boat', name:'Paper Boat', icon:'△', desc:'Exhausting a card gains 1 Ink.' },
  { id:'widows-veil', name:"Widow's Veil", icon:'✕', desc:'The first hit each fight deals 0.' },
  { id:'deep-pockets', name:'Deep Pockets', icon:'●', desc:'Gain 60 Gold now.' },
  { id:'tide-clock', name:'Tide Clock', icon:'◷', desc:'Tide forecast shows 3 turns ahead.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));
