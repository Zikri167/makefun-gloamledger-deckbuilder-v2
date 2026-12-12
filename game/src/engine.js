// Combat engine: turns, tide, ink, statuses, intents. No DOM in here,
// so headless tests can drive whole fights to termination.
import { CARD_BY_ID, DRAFT_POOL, STARTER_DECK, cardOf } from './cards.js';
import { ENEMY_BY_ID } from './enemies.js';
import { RELIC_BY_ID } from './relics.js';
import { generateAct } from './mapgen.js';
import { Rng } from './rng.js';

export const TIDE_CYCLE = ['Flood', 'Flood', 'Slack', 'Ebb', 'Ebb', 'Slack'];
export const TIDE_INFO = {
  Flood: { icon:'≋▲', label:'FLOOD', desc:'Strikes +3' },
  Ebb:   { icon:'≋▼', label:'EBB',   desc:'Shelters +4 Block' },
  Slack: { icon:'≋●', label:'SLACK', desc:'+1 Ink this turn' },
};
export function newRun(seedText, ascension = 0) {
  const rng = new Rng(seedText);
  const run = {
    seed: seedText, rng, ascension,
    act: 1, hp: 72, maxHp: 72, gold: 85, inkBank: 1,
    deck: STARTER_DECK.map(id => ({ id, up: false })),
    relics: ['brass-compass'],
    tonics: ['heal', 'energy'],
    map: null, nodeId: null, path: [], floor: 0,
    stats: { fights: 0, elites: 0, cardsPlayed: 0, dmgDealt: 0, goldEarned: 0, turns: 0 },
    over: null,
  };
  run.map = generateAct(rng, 1);
  run.nodeId = run.map.rows[0][0].id;
  run.path = [run.nodeId];
  run.map.byId[run.nodeId].done = true;
  return run;
}
export const hasRelic = (run, id) => run.relics.includes(id);
export function gainGold(run, n) {
  const total = Math.round(n * (hasRelic(run, 'moon-coin') ? 1.25 : 1));
  run.gold += total; run.stats.goldEarned += total; return total;
}
export function encounterFor(run, type) {
  const rng = run.rng, act = run.act;
  const normals = ['gloam-eel','toll-crab','lantern-moth','bell-wraith','reef-turtle','ink-octopus','gull-warden','shell-knight','star-jelly','drowned-choir','harbor-hound','moon-ray'];
  if (type === 'boss') return [act === 1 ? 'harbor-mother' : 'auditor'];
  if (type === 'elite') return [rng.pick(['tide-taxman','constellation-whale','widow-of-bells'])];
  const count = run.floor <= 1 ? rng.int(1, 2) : rng.int(2, 3);
  return Array.from({ length: count }, () => rng.pick(normals));
}
function makeEnemy(run, id) {
  const def = ENEMY_BY_ID[id];
  const scale = 1 + (run.act - 1) * 0.35 + run.ascension * 0.12 + run.floor * 0.015;
  const hp = Math.round(def.hp * scale);
  const e = { ...def, hp, maxHp: hp, block: 0, status: {}, moveIdx: run.rng.int(0, def.moves.length - 1), phase: 1, flash: 0 };
  if (hasRelic(run, 'glass-eye')) e.status.soaked = 1;
  if (hasRelic(run, 'ember-seal')) e.status.kindled = 2;
  e.intent = currentMove(e);
  return e;
}
export function currentMove(e) {
  const list = (e.phase === 2 && e.phase2) ? e.phase2 : e.moves;
  return list[e.moveIdx % list.length];
}
export function startCombat(run, enemyIds, kind = 'battle') {
  const C = {
    kind, enemies: enemyIds.map(id => makeEnemy(run, id)),
    drawPile: run.rng.shuffle(run.deck.map(c => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, ink: run.inkBank, turn: 1,
    tideIdx: run.rng.int(0, TIDE_CYCLE.length - 1),
    block: 0, status: {}, powers: [], pops: [], log: [],
    selected: -1, over: null, exhaustedCount: 0, reflect: 0,
    firstStrike: true, veilUsed: false, confirmEnd: false,
  };
  if (hasRelic(run, 'brass-compass')) C.block += 6;
  if (hasRelic(run, 'inkwell-heart')) C.ink += 2;
  if (hasRelic(run, 'salt-crown')) C.status.strength = 1;
  if (hasRelic(run, 'iron-rudder')) C.energy += 1;
  drawCards(run, C, 5 + (hasRelic(run, 'gull-feather') ? 1 : 0));
  applyTideStart(run, C);
  log(C, kind === 'boss' ? 'The water goes very quiet.' : 'Verses ready. Mind the tide.');
  return C;
}
export const tideNow = C => TIDE_CYCLE[C.tideIdx % TIDE_CYCLE.length];
export const tideAt = (C, ahead) => TIDE_CYCLE[(C.tideIdx + ahead) % TIDE_CYCLE.length];
function applyTideStart(run, C) { if (tideNow(C) === 'Slack') C.ink += 1; }
export function log(C, msg) { C.log.unshift(msg); C.log = C.log.slice(0, 4); }
export function pop(C, side, idx, text, cls = '') {
  C.pops.push({ side, idx, text, cls, id: Math.random().toString(36).slice(2), dx: (C.pops.length % 3 - 1) * 34 });
  if (C.pops.length > 9) C.pops.shift();
}
export function drawCards(run, C, n) {
  for (let i = 0; i < n; i++) {
    if (!C.drawPile.length) {
      if (!C.discard.length) return;
      C.drawPile = run.rng.shuffle(C.discard); C.discard = [];
      log(C, 'Discard reshuffled into the deck.');
    }
    if (C.hand.length >= 10) return;
    C.hand.push(C.drawPile.pop());
  }
}
function floodBonus(run, C) {
  return 3 + (hasRelic(run, 'storm-lantern') ? 1 : 0) + (C.powers.includes('tideLedger') ? 2 : 0);
}
function ebbBonus(run, C) {
  return 4 + (hasRelic(run, 'ebb-anchor') ? 2 : 0) + (C.powers.includes('tideLedger') ? 2 : 0);
}
export function previewDamage(run, C, card) {
  if (!card.dmg) return 0;
  let d = card.dmg + (C.status.strength || 0);
  if (card.type === 'Strike' && tideNow(C) === 'Flood') d += floodBonus(run, C);
  if (card.type === 'Strike' && C.powers.includes('storm')) d += 2;
  if (card.exhaustBonus) d += card.exhaustBonus * C.exhaustedCount;
  return d;
}
function hitEnemy(run, C, e, base, idx) {
  let d = base;
  if (e.status.soaked) d += 2;
  if (e.status.marked && !e.markedUsed) { d += 4; e.markedUsed = true; }
  const blocked = Math.min(e.block, d);
  e.block -= blocked; d -= blocked;
  e.hp -= d; e.flash = 1; run.stats.dmgDealt += d;
  pop(C, 'enemy', idx, blocked && !d ? `⛨ ${blocked}` : `-${d}`, d >= 16 ? 'big' : '');
  if (e.boss && e.phase === 1 && e.hp <= e.maxHp / 2 && e.hp > 0) {
    e.phase = 2; e.moveIdx = 0; e.intent = currentMove(e); e.block += 15;
    log(C, `${e.name} changes its verse — PHASE 2!`);
    pop(C, 'enemy', idx, 'PHASE 2', 'big gold');
  }
  return d;
}
function applyStatus(C, target, kind, n, isPlayer, idx) {
  if (isPlayer && kind !== 'ward' && kind !== 'plated' && kind !== 'strength' && target.status.ward) {
    target.status.ward--; pop(C, 'player', 0, 'Ward!', 'gold'); return;
  }
  target.status[kind] = (target.status[kind] || 0) + n;
  if (!isPlayer) pop(C, 'enemy', idx, `${kind} +${n}`, 'status');
}
export function needsTarget(card) {
  return !card.aoe && (card.dmg || (card.status && card.type !== 'Shelter'));
}
export function canPlay(run, C, inst) {
  const card = cardOf(inst);
  return !C.over && C.energy >= card.cost && (!card.inkCost || C.ink >= card.inkCost);
}
export function playCard(run, C, handIdx, targetIdx = -1) {
  const inst = C.hand[handIdx]; if (!inst || C.over) return false;
  const card = cardOf(inst);
  if (!canPlay(run, C, inst)) { log(C, card.inkCost && C.ink < card.inkCost ? 'Not enough Ink.' : 'Not enough Energy.'); return false; }
  const alive = C.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
  if (needsTarget(card) && (targetIdx < 0 || !C.enemies[targetIdx] || C.enemies[targetIdx].hp <= 0)) {
    C.selected = handIdx; return 'target';
  }
  C.hand.splice(handIdx, 1); C.selected = -1; C.confirmEnd = false;
  C.energy -= card.cost;
  if (card.inkCost) C.ink -= card.inkCost;
  run.stats.cardsPlayed++;
  const targets = card.aoe ? alive : (targetIdx >= 0 ? [[C.enemies[targetIdx], targetIdx]] : []);
  if (card.dmg) {
    let base = previewDamage(run, C, card);
    if (card.type === 'Strike' && C.firstStrike && hasRelic(run, 'toll-bell')) base += 5;
    if (card.type === 'Strike') C.firstStrike = false;
    const hits = card.hits || 1;
    for (const [e, i] of targets) for (let h = 0; h < hits; h++) if (e.hp > 0) hitEnemy(run, C, e, base, i);
    if (card.dmg2 && targets.length && targets[0][0].hp > 0) hitEnemy(run, C, targets[0][0], card.dmg2, targets[0][1]);
  }
  if (card.status) for (const [e, i] of targets) if (e.hp > 0) applyStatus(C, e, card.status.kind, card.status.n, false, i);
  if (card.block) {
    let b = card.block;
    if (card.type === 'Shelter' && tideNow(C) === 'Ebb') b += ebbBonus(run, C);
    if (card.tideBlock && tideNow(C) === 'Ebb') b += card.tideBlock;
    if (C.status.frail) b = Math.floor(b * 0.75);
    C.block += b; pop(C, 'player', 0, `⛨ +${b}`, 'block');
  }
  if (card.selfStatus) applyStatus(C, C, card.selfStatus.kind, card.selfStatus.n, true, 0);
  if (card.heal) { const h = Math.min(card.heal, run.maxHp - run.hp); run.hp += h; pop(C, 'player', 0, `+${h} HP`, 'heal'); }
  if (card.gold) pop(C, 'player', 0, `+${gainGold(run, card.gold)} gold`, 'gold');
  if (card.ink) C.ink += card.ink;
  if (card.energy) C.energy += card.energy;
  if (card.reflect) C.reflect = card.reflect;
  if (card.power) { C.powers.push(card.power); log(C, `${card.name} stays in play.`); }
  if (card.discardDraw) {
    const n = C.hand.length + 1;
    C.discard.push(...C.hand); C.hand = [];
    drawCards(run, C, n);
  }
  if (card.draw) drawCards(run, C, card.draw);
  if (card.exhaust || card.power) {
    C.exhausted.push(inst); C.exhaustedCount++;
    if (C.powers.includes('hungry')) drawCards(run, C, 1);
    if (hasRelic(run, 'paper-boat')) C.ink += 1;
  } else if (!card.retain) C.discard.push(inst);
  else C.hand.push(inst); // retained verse returns to hand edge
  log(C, `Played ${card.name}.`);
  checkCombatEnd(run, C);
  return true;
}
function hurtPlayer(run, C, raw) {
  let d = raw;
  if (hasRelic(run, 'widows-veil') && !C.veilUsed && d > 0) { C.veilUsed = true; pop(C, 'player', 0, 'Veiled!', 'gold'); return; }
  const blocked = Math.min(C.block, d);
  C.block -= blocked; d -= blocked;
  if (C.status.plated && d > 0) C.status.plated = Math.max(0, C.status.plated - 1);
  run.hp -= d;
  pop(C, 'player', 0, d ? `-${d}` : `⛨ ${blocked}`, d >= 14 ? 'big hurt' : 'hurt');
  if (run.hp <= 0) { run.hp = 0; C.over = 'dead'; run.over = 'dead'; }
}
export function endTurn(run, C) {
  if (C.over) return;
  // keep retained cards, discard the rest
  const keep = [], drop = [];
  for (const inst of C.hand) (cardOf(inst).retain ? keep : drop).push(inst);
  C.discard.push(...drop); C.hand = keep;
  enemyTurn(run, C);
  if (C.over) return;
  C.turn++; run.stats.turns++;
  C.tideIdx++;
  C.block = 0; C.reflect = 0; C.energy = C.maxEnergy;
  if (C.powers.includes('everlit')) C.ink += 1;
  if (C.powers.includes('ironKeel')) C.block += 3;
  if (C.status.plated) C.block += C.status.plated;
  for (const k of ['weak', 'frail']) if (C.status[k]) C.status[k]--;
  for (const e of C.enemies) e.markedUsed = false;
  applyTideStart(run, C);
  drawCards(run, C, 5);
  log(C, `Turn ${C.turn} — ${TIDE_INFO[tideNow(C)].label}: ${TIDE_INFO[tideNow(C)].desc}.`);
}
function enemyTurn(run, C) {
  for (let i = 0; i < C.enemies.length; i++) {
    const e = C.enemies[i];
    if (e.hp <= 0 || C.over) continue;
    if (e.status.kindled) {
      e.hp -= e.status.kindled; pop(C, 'enemy', i, `♨ ${e.status.kindled}`, 'status');
      e.status.kindled = Math.max(0, e.status.kindled - 1);
      if (e.hp <= 0) { checkCombatEnd(run, C); continue; }
    }
    e.block = 0;
    const m = e.intent;
    const str = e.status.strength || 0;
    const weakMul = e.status.weak ? 0.75 : 1;
    if (m.k === 'attack' || m.k === 'charge') {
      hurtPlayer(run, C, Math.floor((m.n + str) * weakMul));
      if (C.reflect) hitEnemy(run, C, e, C.reflect, i);
    } else if (m.k === 'multi') {
      for (let h = 0; h < m.hits && !C.over; h++) hurtPlayer(run, C, Math.floor((m.n + str) * weakMul));
      if (C.reflect && e.hp > 0) hitEnemy(run, C, e, C.reflect, i);
    } else if (m.k === 'block') {
      e.block += e.status.brittle ? Math.floor(m.n / 2) : m.n;
      pop(C, 'enemy', i, `⛨ +${e.block}`, 'block');
    } else if (m.k === 'buff') {
      e.status.strength = (e.status.strength || 0) + m.n;
      pop(C, 'enemy', i, `▲ STR +${m.n}`, 'gold');
    } else if (m.k === 'debuff') {
      const kind = m.label === 'Frail' ? 'frail' : m.label === 'Weak' ? 'weak' : 'soaked';
      if (kind === 'soaked') { C.status.frail = (C.status.frail || 0) + 1; pop(C, 'player', 0, 'Soaked→Frail', 'status'); }
      else applyStatus(C, C, kind, 2, true, 0);
      pop(C, 'player', 0, `☠ ${m.label}`, 'status');
    } else if (m.k === 'summon') {
      if (C.enemies.filter(x => x.hp > 0).length < 4) {
        C.enemies.push(makeEnemy(run, 'minnow'));
        log(C, `${e.name} summons a Ledger Minnow!`);
      } else hurtPlayer(run, C, 8 + str);
    }
    for (const k of ['soaked', 'weak', 'brittle', 'marked']) if (e.status[k]) e.status[k]--;
    e.moveIdx++;
    e.intent = currentMove(e);
  }
  checkCombatEnd(run, C);
}
export function checkCombatEnd(run, C) {
  if (!C.over && C.enemies.every(e => e.hp <= 0)) {
    C.over = 'won';
    run.inkBank = Math.min(3, C.ink);
    if (hasRelic(run, 'barnacle-charm')) run.hp = Math.min(run.maxHp, run.hp + 3);
  }
}
export function combatRewards(run, C) {
  const gold = gainGold(run, C.kind === 'boss' ? 90 : C.kind === 'elite' ? run.rng.int(45, 65) : run.rng.int(18, 32));
  const n = hasRelic(run, 'second-ledger') ? 4 : 3;
  const pool = DRAFT_POOL.filter(id => !(C.kind !== 'elite' && C.kind !== 'boss' && CARD_BY_ID[id].rarity === 'rare' && run.rng.chance(0.6)));
  const cards = run.rng.sample(pool, n).map(id => ({ id, up: run.rng.chance(0.12) }));
  let relic = null;
  if (C.kind === 'elite' || C.kind === 'boss') {
    const left = Object.keys(RELIC_BY_ID).filter(id => !run.relics.includes(id));
    if (left.length) relic = run.rng.pick(left);
  }
  return { gold, cards, relic };
}
export function useTonic(run, C, idx) {
  const t = run.tonics[idx]; if (!t || !C || C.over) return false;
  run.tonics.splice(idx, 1);
  if (t === 'heal') { run.hp = Math.min(run.maxHp, run.hp + 14); pop(C, 'player', 0, '+14 HP', 'heal'); }
  if (t === 'energy') { C.energy += 2; pop(C, 'player', 0, '+2 Energy', 'gold'); }
  if (t === 'ink') { C.ink += 3; pop(C, 'player', 0, '+3 Ink', 'gold'); }
  return true;
}
// ---- save / restore (rng state + map rebuilt, everything else plain) ----
export function serializeRun(run) {
  const { rng, map, ...rest } = run;
  return JSON.stringify({ ...rest, rngState: rng.state, mapNodes: map.nodes, mapAct: map.act });
}
export function restoreRun(json) {
  const data = JSON.parse(json);
  const run = { ...data };
  run.rng = new Rng(data.seed); run.rng.state = data.rngState;
  const nodes = data.mapNodes;
  const rows = [];
  for (const n of nodes) { rows[n.row] = rows[n.row] || []; rows[n.row].push(n); }
  run.map = { act: data.mapAct, rows, nodes, byId: Object.fromEntries(nodes.map(n => [n.id, n])) };
  delete run.rngState; delete run.mapNodes; delete run.mapAct;
  return run;
}
export function nextAct(run) {
  run.act++; run.floor = 0;
  run.map = generateAct(run.rng, run.act);
  run.nodeId = run.map.rows[0][0].id;
  run.path = [run.nodeId];
  run.map.byId[run.nodeId].done = true;
  run.hp = Math.min(run.maxHp, run.hp + 18);
}
