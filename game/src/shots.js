// Deterministic screenshot staging: real run/combat states built through
// the engine, arranged so the contact sheet tells the whole story.
import { newRun, startCombat, combatRewards, pop } from './engine.js';

function dressedRun() {
  const run = newRun('gloam-ledger-cover', 0);
  run.act = 1; run.floor = 5; run.hp = 54; run.maxHp = 72; run.gold = 168;
  run.relics = ['brass-compass', 'storm-lantern', 'toll-bell', 'moon-coin'];
  run.deck = [
    { id:'toll-strike' }, { id:'toll-strike', up:true }, { id:'harbor-guard' }, { id:'ink-dab' },
    { id:'moonhook' }, { id:'bell-toll' }, { id:'tide-shield' }, { id:'glass-eel' },
    { id:'read-the-tide' }, { id:'lantern-jab' }, { id:'soak-the-page' }, { id:'reef-wall' },
    { id:'mark-the-debt' }, { id:'everlit-lantern' },
  ].map(c => ({ up: false, ...c }));
  return run;
}
export function stageShot(name) {
  const run = dressedRun();
  if (name === 'map') {
    // walk a plausible road so traveled/open edges both show
    let node = run.map.byId[run.nodeId];
    for (let step = 0; step < 4; step++) {
      const nextId = node.next[Math.min(step % node.next.length, node.next.length - 1)];
      node = run.map.byId[nextId];
      node.done = true; run.path.push(node.id); run.nodeId = node.id;
    }
    run.floor = 4;
    return { screen: 'map', run };
  }
  if (name === 'draft') {
    run.relics = ['brass-compass', 'storm-lantern', 'toll-bell', 'moon-coin', 'glass-eye'];
    return {
      screen: 'draft', run,
      reward: {
        gold: 57, relic: 'ember-seal',
        cards: [{ id:'starfall-verse', up:false }, { id:'floodgate', up:true }, { id:'tide-ledger', up:false }],
      },
    };
  }
  if (name === 'boss') {
    run.act = 2; run.floor = 8; run.hp = 31; run.gold = 214;
    run.relics = ['brass-compass', 'storm-lantern', 'salt-crown', 'widows-veil', 'second-ledger'];
    const C = startCombat(run, ['auditor'], 'boss');
    C.hand = [
      { id:'anchor-drop', up:true }, { id:'glass-dome', up:false }, { id:'ember-psalm', up:false },
      { id:'twin-ripples', up:false }, { id:'borrowed-hour', up:false }, { id:'harbor-mist', up:true },
    ];
    C.drawPile = C.drawPile.slice(0, 7); C.discard = [{ id:'toll-strike', up:false }, { id:'ink-dab', up:false }, { id:'moonhook', up:false }, { id:'harbor-guard', up:false }];
    C.energy = 3; C.ink = 3; C.block = 9; C.turn = 6;
    C.tideIdx = 0; // Flood
    C.powers = ['tideLedger', 'storm'];
    C.status = { strength: 2, plated: 3 };
    const boss = C.enemies[0];
    boss.hp = 118; boss.phase = 2; boss.block = 14;
    boss.status = { soaked: 3, kindled: 5, marked: 2, strength: 3 };
    boss.intent = { k:'multi', n:8, hits:3 };
    C.log = ['THE DROWNED AUDITOR changes its verse — PHASE 2!', 'Played Ember Psalm.'];
    pop(C, 'enemy', 0, '-21', 'big');
    pop(C, 'player', 0, '⛨ +9', 'block');
    return { screen: 'combat', run, combat: C };
  }
  // cover: mid-combat, three beasts, three different intents, fanned hand
  const C = startCombat(run, ['gloam-eel', 'toll-crab', 'lantern-moth'], 'battle');
  C.hand = [
    { id:'moonhook', up:true }, { id:'harbor-guard', up:false }, { id:'bell-toll', up:false },
    { id:'tide-shield', up:false }, { id:'glass-eel', up:false }, { id:'read-the-tide', up:false },
  ];
  C.drawPile = C.drawPile.slice(0, 8);
  C.discard = [{ id:'toll-strike', up:false }, { id:'ink-dab', up:false }, { id:'harbor-guard', up:false }];
  C.energy = 2; C.maxEnergy = 3; C.ink = 2; C.block = 11; C.turn = 3;
  C.tideIdx = 0; // Flood: strikes +3 (+1 storm lantern)
  C.selected = 2; // Bell Toll raised, arc to the crab
  C.enemies[0].hp = 29; C.enemies[0].status = { soaked: 2, kindled: 3 };
  C.enemies[0].intent = { k:'multi', n:4, hits:2 };
  C.enemies[1].hp = 41; C.enemies[1].block = 12; C.enemies[1].status = { marked: 2 };
  C.enemies[1].intent = { k:'buff', n:2 };
  C.enemies[2].hp = 34; C.enemies[2].status = { weak: 1 };
  C.enemies[2].intent = { k:'debuff', label:'Frail' };
  C.log = ['FLOOD tide — Strikes +4. Bell Toll will ring for 13 to ALL.', 'Played Moonhook+.'];
  pop(C, 'enemy', 0, '-14', 'big');
  pop(C, 'enemy', 1, '⛨ 12', 'block');
  pop(C, 'player', 0, '⛨ +11', 'block');
  return { screen: 'combat', run, combat: C, arcTarget: 1 };
}
