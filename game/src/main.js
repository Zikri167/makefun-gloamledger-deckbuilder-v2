// Boot + flow: title → map → node screens → combat → draft → recap.
// Input (mouse click/drag, keyboard) is translated into engine calls here.
import {
  newRun, startCombat, encounterFor, playCard, endTurn, combatRewards,
  gainGold, useTonic, serializeRun, restoreRun, nextAct, hasRelic, needsTarget,
} from './engine.js';
import { cardOf, DRAFT_POOL } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { sfx, setMuted, isMuted, startPad } from './audio.js';
import { randomSeedText } from './rng.js';

const stage = document.getElementById('stage');
const SAVE_KEY = 'gloamledger2-save';
const S = {
  screen: 'title', run: null, combat: null, reward: null, shop: null,
  event: null, treasure: null, overlay: null, muted: false,
  seedText: randomSeedText(), ascension: 0, hasSave: !!localStorage.getItem(SAVE_KEY),
  restMode: null, shopMode: null, arcTarget: null, pendingNodeType: null,
};
function fit() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fit); fit();
function draw() { render(S, stage); }
function save() {
  if (S.run && !S.run.over && S.screen === 'map') {
    localStorage.setItem(SAVE_KEY, serializeRun(S.run)); S.hasSave = true;
  }
}
function shake() { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); }
function afterCombatAction(hpBefore) {
  const C = S.combat;
  if (S.run.hp < hpBefore) { sfx.hurt(); if (hpBefore - S.run.hp >= 12) shake(); }
  draw();
  if (C.over === 'dead') {
    sfx.death(); localStorage.removeItem(SAVE_KEY); S.hasSave = false;
    setTimeout(() => { S.screen = 'recap'; draw(); }, 1100);
  } else if (C.over === 'won') {
    const kind = C.kind;
    S.run.stats.fights++;
    if (kind === 'elite') S.run.stats.elites++;
    sfx.win();
    setTimeout(() => {
      if (kind === 'boss' && S.run.act >= 2) {
        S.run.over = 'won'; localStorage.removeItem(SAVE_KEY); S.hasSave = false;
        S.screen = 'recap';
      } else {
        S.reward = combatRewards(S.run, C);
        if (S.reward.relic) S.run.relics.push(S.reward.relic);
        S.screen = 'draft';
      }
      draw();
    }, 1000);
  }
}
function beginCombat(type) {
  S.combat = startCombat(S.run, encounterFor(S.run, type), type);
  S.screen = 'combat'; S.arcTarget = null;
  sfx.bell(); startPad(); draw();
}
function toMap() {
  S.screen = 'map'; S.combat = null; S.reward = null;
  S.restMode = null; S.shopMode = null; save(); draw();
}
const EVENTS = [
  { title:'? THE SINGING BUOY', text:'A buoy hums a verse you almost remember. Its lantern blinks in ledger-time: pay, listen, or sail past.',
    choices:[
      { label:'Pay the buoy', desc:'Lose 30 gold, gain a random relic.', run(r) { if (r.gold < 30) return 'The buoy dims. Not enough gold — it knew.'; r.gold -= 30; const left = Object.keys(RELIC_BY_ID).filter(id => !r.relics.includes(id)); if (!left.length) return 'It sings, but your margins are full.'; const id = r.rng.pick(left); r.relics.push(id); return `It coughs up the ${RELIC_BY_ID[id].name}. ${RELIC_BY_ID[id].desc}`; } },
      { label:'Listen closely', desc:'Heal 10 HP; the song is mostly lullaby.', run(r) { r.hp = Math.min(r.maxHp, r.hp + 10); return 'You wake rested, humming in tide-time.'; } },
      { label:'Sail past', desc:'Nothing happens. Suspiciously.', run() { return 'The humming follows you for one street, then stops.'; } },
    ] },
  { title:'? A DRY LIBRARY', text:'One rooftop library stayed dry. Its librarian is a heron. It offers a trade, beak-first.',
    choices:[
      { label:'Trade blood for ink', desc:'Lose 8 HP, upgrade a random verse.', run(r) { r.hp -= 8; const opts = r.deck.filter(c => !c.up); if (opts.length) { const c = r.rng.pick(opts); c.up = true; return `The heron rewrites ${cardOf(c).name} in red ink.`; } return 'Every verse already gleams. The heron shrugs.'; } },
      { label:'Borrow a verse', desc:'Add a random rare verse to your deck.', run(r) { const rares = DRAFT_POOL.filter(id => cardOf({ id }).rarity === 'rare'); const id = r.rng.pick(rares); r.deck.push({ id, up: false }); return `${cardOf({ id }).name} joins the ledger. Due date: never.`; } },
      { label:'Bow and leave', desc:'Gain 25 gold found on the stairs.', run(r) { gainGold(r, 25); return 'Someone tipped the stairs. Now it is yours.'; } },
    ] },
  { title:'? THE TOLL GHOST', text:'A translucent toll-keeper rows beside you, holding out a hand that is mostly moonlight.',
    choices:[
      { label:'Pay in gold', desc:'Lose 45 gold, heal to full.', run(r) { if (r.gold < 45) return 'It shakes its head slowly. The toll stands.'; r.gold -= 45; r.hp = r.maxHp; return 'Warmth, like a dry page. Fully healed.'; } },
      { label:'Pay in verses', desc:'Remove a random verse, gain 70 gold.', run(r) { if (r.deck.length <= 5) return '“Too lean already,” it whispers.'; const i = r.rng.int(0, r.deck.length - 1); const [gone] = r.deck.splice(i, 1); gainGold(r, 70); return `${cardOf(gone).name} dissolves into moonlight and coin.`; } },
      { label:'Row faster', desc:'Lose 6 HP to the current.', run(r) { r.hp -= 6; return 'You escape. The current takes its cut anyway.'; } },
    ] },
];
function enterNode(node) {
  const run = S.run;
  run.nodeId = node.id; node.done = true; run.path.push(node.id); run.floor++;
  S.pendingNodeType = node.type;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') return beginCombat(node.type);
  if (node.type === 'rest') { S.screen = 'rest'; S.restMode = null; return draw(); }
  if (node.type === 'shop') {
    const disc = hasRelic(run, 'captains-key') ? 0.8 : 1;
    const price = base => Math.round(base * disc);
    const left = Object.keys(RELIC_BY_ID).filter(id => !run.relics.includes(id));
    S.shop = {
      cards: run.rng.sample(DRAFT_POOL, 3).map(id => ({
        inst: { id, up: run.rng.chance(0.15) },
        price: price(cardOf({ id }).rarity === 'rare' ? 150 : cardOf({ id }).rarity === 'uncommon' ? 95 : 60),
        sold: false,
      })),
      relic: left.length ? run.rng.pick(left) : null, relicPrice: price(160), relicSold: false,
      tonicSold: false, removed: false,
    };
    S.screen = 'shop'; S.shopMode = null; return draw();
  }
  if (node.type === 'event') { S.event = { ...run.rng.pick(EVENTS), result: null }; S.screen = 'event'; return draw(); }
  if (node.type === 'treasure') {
    const left = Object.keys(RELIC_BY_ID).filter(id => !run.relics.includes(id));
    S.treasure = { relic: left.length ? run.rng.pick(left) : null, gold: run.rng.int(35, 60) };
    S.screen = 'treasure'; return draw();
  }
  toMap();
}
function finishNode() {
  if (S.pendingNodeType === 'boss' && S.run.act === 1) {
    nextAct(S.run); sfx.bell();
  }
  S.pendingNodeType = null;
  toMap();
}
function tryPlay(handIdx, targetIdx = -1) {
  const C = S.combat; if (!C || C.over) return;
  const hpBefore = S.run.hp;
  const res = playCard(S.run, C, handIdx, targetIdx);
  if (res === 'target') { sfx.card(); draw(); return; }
  if (res) {
    const card = cardOf(C.exhausted[C.exhausted.length - 1] || { id: 'toll-strike' });
    if (card.dmg) sfx.hit(card.dmg >= 14); else if (card.block) sfx.block(); else sfx.card();
    if (card.gold) sfx.coin();
    afterCombatAction(hpBefore);
  } else draw();
}
const actions = {
  'start': () => {
    const input = document.getElementById('seed-input');
    S.seedText = (input?.value || S.seedText).trim() || randomSeedText();
    S.run = newRun(S.seedText, S.ascension);
    localStorage.removeItem(SAVE_KEY);
    sfx.bell(); startPad(); toMap();
  },
  'continue': () => {
    try { S.run = restoreRun(localStorage.getItem(SAVE_KEY)); toMap(); }
    catch { S.hasSave = false; draw(); }
  },
  'ascension': () => { S.ascension = (S.ascension + 1) % 4; draw(); },
  'again': () => { S.run = null; S.combat = null; S.screen = 'title'; S.seedText = randomSeedText(); draw(); },
  'mute': () => { S.muted = !S.muted; setMuted(S.muted); draw(); },
  'help': () => { S.overlay = 'help'; draw(); },
  'deck': () => { if (S.run) { S.overlay = 'deck'; draw(); } },
  'pause': () => { S.overlay = 'pause'; draw(); },
  'close-overlay': () => { S.overlay = null; draw(); },
  'save-quit': () => { S.overlay = null; if (S.screen === 'map') save(); S.screen = 'title'; draw(); },
  'abandon': () => { S.overlay = null; localStorage.removeItem(SAVE_KEY); S.hasSave = false; S.run = null; S.screen = 'title'; draw(); },
  'end-turn': () => {
    const C = S.combat; if (!C || C.over) return;
    if (C.energy > 0 && !C.confirmEnd) { C.confirmEnd = true; draw(); return; }
    C.confirmEnd = false; C.selected = -1;
    const hpBefore = S.run.hp;
    endTurn(S.run, C); sfx.tide();
    afterCombatAction(hpBefore);
  },
  'skip-draft': () => finishNode(),
  'rest-heal': () => { S.run.hp = Math.min(S.run.maxHp, S.run.hp + Math.floor(S.run.maxHp * 0.3)); sfx.draft(); finishNode(); },
  'rest-upgrade': () => { S.restMode = 'upgrade'; draw(); },
  'rest-back': () => { S.restMode = null; draw(); },
  'shop-leave': () => finishNode(),
  'shop-relic': () => { const sh = S.shop; if (S.run.gold >= sh.relicPrice) { S.run.gold -= sh.relicPrice; S.run.relics.push(sh.relic); sh.relicSold = true; if (sh.relic === 'deep-pockets') gainGold(S.run, 60); sfx.coin(); } draw(); },
  'shop-tonic': () => { if (S.run.gold >= 40) { S.run.gold -= 40; S.run.tonics.push('heal'); S.shop.tonicSold = true; sfx.coin(); } draw(); },
  'shop-remove': () => { S.shopMode = S.shopMode === 'remove' ? null : 'remove'; draw(); },
  'event-leave': () => { if (S.run.hp <= 0) { S.run.hp = 0; S.run.over = 'dead'; S.screen = 'recap'; draw(); } else finishNode(); },
  'treasure-take': () => {
    if (S.treasure.relic) { S.run.relics.push(S.treasure.relic); if (S.treasure.relic === 'deep-pockets') gainGold(S.run, 60); }
    gainGold(S.run, S.treasure.gold); sfx.coin(); finishNode();
  },
};
stage.addEventListener('click', ev => {
  const actEl = ev.target.closest('[data-act]');
  if (actEl) return actions[actEl.dataset.act]?.();
  const nodeEl = ev.target.closest('[data-node]');
  if (nodeEl) return enterNode(S.run.map.byId[nodeEl.dataset.node]);
  const draftEl = ev.target.closest('[data-draft]');
  if (draftEl) { S.run.deck.push(S.reward.cards[+draftEl.dataset.draft]); sfx.draft(); return finishNode(); }
  const upEl = ev.target.closest('[data-upgrade]');
  if (upEl) { S.run.deck[+upEl.dataset.upgrade].up = true; sfx.draft(); return finishNode(); }
  const shopEl = ev.target.closest('[data-shop-card]');
  if (shopEl) {
    const it = S.shop.cards[+shopEl.dataset.shopCard];
    if (S.run.gold >= it.price && !it.sold) { S.run.gold -= it.price; it.sold = true; S.run.deck.push(it.inst); sfx.coin(); }
    return draw();
  }
  const remEl = ev.target.closest('[data-remove]');
  if (remEl && S.run.gold >= 60) {
    S.run.gold -= 60; S.run.deck.splice(+remEl.dataset.remove, 1);
    S.shop.removed = true; S.shopMode = null; sfx.card(); return draw();
  }
  const evEl = ev.target.closest('[data-event]');
  if (evEl) { S.event.result = S.event.choices[+evEl.dataset.event].run(S.run); return draw(); }
  const tonicEl = ev.target.closest('[data-tonic]');
  if (tonicEl) { if (useTonic(S.run, S.combat, +tonicEl.dataset.tonic)) sfx.draft(); return draw(); }
  const enemyEl = ev.target.closest('[data-enemy]');
  if (enemyEl && S.combat && S.combat.selected >= 0) return tryPlay(S.combat.selected, +enemyEl.dataset.enemy);
  const cardEl = ev.target.closest('[data-card]');
  if (cardEl && S.screen === 'combat') {
    const i = +cardEl.dataset.card;
    if (S.combat.selected === i) { S.combat.selected = -1; return draw(); }
    return tryPlay(i);
  }
});
// drag a verse onto a beast
let dragIdx = -1;
stage.addEventListener('pointerdown', ev => {
  const cardEl = ev.target.closest('[data-card]');
  dragIdx = cardEl ? +cardEl.dataset.card : -1;
});
stage.addEventListener('pointerup', ev => {
  if (dragIdx < 0 || S.screen !== 'combat' || !S.combat) return;
  const enemyEl = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-enemy]');
  if (enemyEl && needsTarget(cardOf(S.combat.hand[dragIdx] || { id: 'toll-strike' }))) {
    const i = dragIdx; dragIdx = -1;
    // suppress the click that follows a drag-drop
    setTimeout(() => tryPlay(i, +enemyEl.dataset.enemy), 0);
    ev.preventDefault();
  }
  dragIdx = -1;
});
addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (k === 'escape') {
    if (S.overlay) { S.overlay = null; draw(); }
    else if (S.combat?.selected >= 0) { S.combat.selected = -1; draw(); }
    else if (S.run) { S.overlay = 'pause'; draw(); }
    return;
  }
  if (S.overlay) return;
  if (k === 'm') return actions.mute();
  if (k === 'h') return actions.help();
  if (k === 'd') return actions.deck();
  if (S.screen === 'combat' && S.combat && !S.combat.over) {
    if (k === 'e' || k === ' ') { ev.preventDefault(); return actions['end-turn'](); }
    const n = parseInt(k, 10);
    if (n >= 1 && n <= S.combat.hand.length) return tryPlay(n - 1);
  }
  if (S.screen === 'title' && k === 'enter') return actions.start();
});
// deterministic staging for screenshots: ?shot=cover|map|draft|boss
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  Object.assign(S, stageShot(shot));
  stage.classList.add('shot');
  S.hasSave = false;
}
draw();
