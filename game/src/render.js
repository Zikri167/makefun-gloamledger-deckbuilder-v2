// Renderer: turns run/combat state into the stage. One job — drawing.
// All decisions live in the engine; clicks are reported through actions.
import { cardOf, STATUS_INFO } from './cards.js';
import { INTENT_LABEL, INTENT_WORD } from './enemies.js';
import { RELIC_BY_ID } from './relics.js';
import { NODE_INFO } from './mapgen.js';
import { TIDE_INFO, tideNow, tideAt, canPlay, previewDamage } from './engine.js';
import { backdropSVG, captainSVG, enemySVG, cardArtSVG } from './art.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function cardHTML(inst, opts = {}) {
  const c = cardOf(inst);
  const rarityGem = { starter:'◆', common:'●', uncommon:'◆', rare:'★' }[c.rarity];
  const rarityColor = { starter:'#8a6d2f', common:'#9e9e9e', uncommon:'#1d7a8c', rare:'#c99700' }[c.rarity];
  const text = esc(c.text).replace(/\d+/g, m => `<b>${m}</b>`);
  const flags = [c.exhaust ? 'EXHAUST' : '', c.retain ? 'RETAIN' : ''].filter(Boolean).join(' · ');
  return `<div class="card ${opts.cls || ''} ${opts.unplayable ? 'unplayable' : ''}" ${opts.attrs || ''}
      style="${opts.style || ''}" title="${esc(c.name)} — ${esc(c.text)}">
    <div class="cost">${c.cost}</div>
    ${c.inkCost ? `<div class="ink-cost">✒ ${c.inkCost} Ink</div>` : ''}
    <div class="cname">${esc(c.name)}</div>
    <div class="art">${cardArtSVG(c)}</div>
    <div class="ribbon ${c.type}">${c.type.toUpperCase()}${inst.up ? ' +' : ''}</div>
    <div class="ctext">${text}</div>
    ${flags ? `<div class="flags">${flags}</div>` : ''}
    <div class="rarity" style="color:${rarityColor}">${rarityGem}</div>
    ${opts.key ? `<div class="key-hint">${opts.key}</div>` : ''}
  </div>`;
}
function statusChips(status) {
  return Object.entries(status || {}).filter(([, n]) => n > 0).map(([k, n]) => {
    const info = STATUS_INFO[k] || { label: k, icon: '•', desc: '' };
    return `<span class="status-chip" title="${esc(info.desc)}">${info.icon} ${info.label} ${n}</span>`;
  }).join('');
}
function topBar(S) {
  const run = S.run;
  const relics = run ? run.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic-chip" title="${esc(r.desc)}"><span class="ric">${r.icon}</span>${esc(r.name)}</span>`;
  }).join('') : '';
  return `<div id="topbar">
    <div class="logo">GLOAMLEDGER II<small>THE DROWNED STAR-MARKET</small></div>
    ${run ? `<span class="pill">Act ${run.act} · Floor ${run.floor}</span>
    <span class="pill hp">♥ ${run.hp}/${run.maxHp}</span>
    <span class="pill gold">● ${run.gold} gold</span>
    <div id="relic-row">${relics}</div>
    <button class="icon-btn" data-act="deck" title="View deck (D)">▤</button>
    ${S.combat ? run.tonics.map((t, i) => `<button class="tonic" data-tonic="${i}" title="Drink tonic">${{ heal:'✚ 14', energy:'✦ +2', ink:'✒ +3' }[t]}</button>`).join('') : ''}` : '<div id="relic-row"></div>'}
    <button class="icon-btn" data-act="help" title="Help (H)">?</button>
    <button class="icon-btn" data-act="mute" title="Sound (M)">${S.muted ? '✕' : '♪'}</button>
    ${run ? '<button class="icon-btn" data-act="pause" title="Pause (Esc)">❚❚</button>' : ''}
  </div>`;
}
function tideGauge(S) {
  const C = S.combat, now = tideNow(C);
  const forecast = [1, 2, 3].slice(0, S.run.relics.includes('tide-clock') ? 3 : 2)
    .map(a => `<span class="fc-chip ${tideAt(C, a)}">→ ${TIDE_INFO[tideAt(C, a)].label}</span>`).join('');
  return `<div id="tide"><span class="now">${TIDE_INFO[now].icon} ${TIDE_INFO[now].label}</span>
    <span class="desc">${TIDE_INFO[now].desc}</span><span class="fc">forecast ${forecast}</span></div>`;
}
function intentHTML(e, run, C) {
  const m = e.intent;
  const incoming = (m.k === 'attack' || m.k === 'charge') ? m.n + (e.status.strength || 0)
    : m.k === 'multi' ? (m.n + (e.status.strength || 0)) * m.hits : 0;
  const lethal = incoming >= run.hp + C.block && incoming > 0;
  return `<div class="intent ${m.k} ${lethal ? 'lethal' : ''}">
    <div class="big">${INTENT_LABEL[m.k](m)}</div><div class="word">${lethal ? '⚠ LETHAL' : INTENT_WORD[m.k]}</div></div>`;
}
function popsHTML(C, side, idx) {
  return C.pops.filter(p => p.side === side && p.idx === idx)
    .map((p, i) => `<div class="pop ${p.cls}" style="left:calc(50% + ${p.dx}px);top:${18 + i * 8}%">${esc(p.text)}</div>`).join('');
}
function combatHTML(S) {
  const { run, combat: C } = S;
  const anyTarget = C.selected >= 0;
  const enemies = C.enemies.map((e, i) => `
    <div class="enemy ${e.boss ? 'boss' : ''} ${e.hp <= 0 ? 'dead' : ''} ${anyTarget && e.hp > 0 ? 'targetable' : ''}"
         data-enemy="${i}">
      ${e.hp > 0 ? intentHTML(e, run, C) : ''}
      <div class="${e.flash ? 'flash' : ''}">${enemySVG(e)}</div>
      <span class="nameplate">${esc(e.name)}${e.elite ? '<span class="phase-tag">ELITE</span>' : ''}${e.boss && e.phase === 2 ? '<span class="phase-tag">PHASE 2</span>' : ''}</span>
      <div class="hpbar"><div class="fill" style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div>
        <span>♥ ${Math.max(0, e.hp)} / ${e.maxHp}</span>
        ${e.block ? `<div class="shield-badge">⛨${e.block}</div>` : ''}</div>
      <div class="status-row">${statusChips(e.status)}</div>
      ${popsHTML(C, 'enemy', i)}
    </div>`).join('');
  const n = C.hand.length;
  const hand = C.hand.map((inst, i) => {
    const c = cardOf(inst);
    const rot = (i - (n - 1) / 2) * 4.6, lift = Math.abs(i - (n - 1) / 2) * 9;
    const raised = C.selected === i;
    return cardHTML(inst, {
      cls: raised ? 'raised' : '', unplayable: !canPlay(run, C, inst),
      attrs: `data-card="${i}"`, key: i + 1,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${raised ? 60 : 20 + i}`,
    });
  }).join('');
  const orbs = Array.from({ length: Math.max(C.maxEnergy, C.energy) }, (_, i) =>
    `<div class="orb ${i < C.energy ? '' : 'spent'}">${i < C.energy ? '✦' : ''}</div>`).join('');
  const powers = C.powers.map(p => `<span class="power-chip">✦ ${{ tideLedger:'Tide Ledger', everlit:'Everlit Lantern', ironKeel:'Iron Keel', hungry:'Hungry Margin', storm:'Storm Choir' }[p] || p}</span>`).join('');
  let arc = '';
  if (anyTarget) {
    const ti = (S.arcTarget != null && C.enemies[S.arcTarget]?.hp > 0) ? S.arcTarget
      : C.enemies.findIndex(e => e.hp > 0);
    const total = C.enemies.length;
    const ex = C.enemies[ti]?.boss ? 1090 : 1280 - 22 - (total - ti) * 244 + 118;
    arc = `<svg id="target-arc" viewBox="0 0 1280 720">
      <path d="M640 500 Q ${(640 + ex) / 2} 250 ${ex} 292" stroke="#ffd166" stroke-width="5"
        stroke-dasharray="13 11" fill="none" stroke-linecap="round"/>
      <circle cx="${ex}" cy="292" r="17" fill="none" stroke="#ff5d5d" stroke-width="6"/>
      <circle cx="${ex}" cy="292" r="5" fill="#ff5d5d"/></svg>
      <div id="hint">Choose a target — click a beast (Esc to cancel)</div>`;
  }
  return `${tideGauge(S)}
  <div id="field">
    <div id="captain">${captainSVG()}${popsHTML(C, 'player', 0)}</div>
    <div id="player-plate">
      <span class="nameplate">⚓ CAPTAIN OF THE LEDGER</span>
      <div class="hpbar"><div class="fill" style="width:${run.hp / run.maxHp * 100}%"></div>
        <span>♥ ${run.hp} / ${run.maxHp}</span>
        ${C.block ? `<div class="shield-badge">⛨${C.block}</div>` : ''}</div>
      <div class="status-row">${statusChips(C.status)}</div>
      ${powers ? `<div class="power-row">${powers}</div>` : ''}
    </div>
    <div id="enemies">${enemies}</div>
    ${anyTarget ? '' : `<div id="combat-log">${C.log.map(l => `<div>${esc(l)}</div>`).join('')}</div>`}
  </div>
  ${arc}
  <div id="hand-zone">
    <div class="pile" id="draw-pile"><div class="stack">≋</div><div class="count">${C.drawPile.length}</div><div class="plabel">DRAW DECK</div></div>
    <div id="energy"><div class="orbs">${orbs}</div><div class="enum">${C.energy} / ${C.maxEnergy} ENERGY</div>
      <div id="ink-meter">✒ ${C.ink} INK banked</div></div>
    <div id="hand">${hand}</div>
    <button id="end-turn" class="${C.confirmEnd ? 'confirm' : ''}" data-act="end-turn">
      ${C.confirmEnd ? `End with ${C.energy}⚡ left?` : 'END TURN ▸'}</button>
    <div class="pile discard" id="discard-pile"><div class="stack">✒</div><div class="count">${C.discard.length}</div><div class="plabel">DISCARD</div></div>
  </div>`;
}
function mapHTML(S) {
  const { run } = S, map = run.map;
  const pos = n => {
    const x = n.cols === 4 ? 340 + n.col * 200 : n.cols === 3 ? 440 + n.col * 200 : 640;
    const y = 622 - n.row * 63 - (n.type === 'boss' ? 14 : 0);
    return [x, y];
  };
  const available = new Set(map.byId[run.nodeId].next);
  let edges = '';
  for (const n of map.nodes) for (const nx of n.next) {
    const [x1, y1] = pos(n), [x2, y2] = pos(map.byId[nx]);
    const my = (y1 + y2) / 2;
    const traveled = run.path.includes(n.id) && run.path.includes(nx) &&
      Math.abs(run.path.indexOf(n.id) - run.path.indexOf(nx)) === 1;
    const open = n.id === run.nodeId;
    edges += `<path d="M${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}" fill="none"
      stroke="${traveled ? '#ffd166' : open ? '#ffe9a8' : '#4a6bb5'}"
      stroke-width="${traveled ? 6 : open ? 4.5 : 3}" ${open ? 'stroke-dasharray="10 8"' : ''}
      opacity="${traveled || open ? 1 : 0.34}" stroke-linecap="round"/>`;
  }
  const nodes = map.nodes.map(n => {
    const [x, y] = pos(n), info = NODE_INFO[n.type];
    const cls = n.id === run.nodeId ? 'current' : n.done ? 'done' : available.has(n.id) ? 'available' : 'locked';
    return `<div class="map-node ${cls} ${n.type === 'boss' ? 'boss-node' : ''}" style="left:${x}px;top:${y}px"
        ${available.has(n.id) ? `data-node="${n.id}"` : ''} title="${info.label}">
      ${n.id === run.nodeId ? '<div class="here">⚓ HERE</div>' : ''}
      <div class="disc" style="color:${cls === 'available' || cls === 'current' ? '' : info.color}">${n.done && n.id !== run.nodeId ? '✓' : info.icon}</div>
      <div class="nlabel">${info.label.toUpperCase()}</div></div>`;
  }).join('');
  const legend = ['battle','elite','rest','shop','event','treasure','boss']
    .map(t => `<div><span style="color:${NODE_INFO[t].color}">${NODE_INFO[t].icon}</span> ${NODE_INFO[t].label}</div>`).join('');
  return `<div id="map-wrap">
    <div id="map-title"><div class="t">ACT ${run.act} — ${run.act === 1 ? 'THE FLOODED MARKET' : 'THE AUDITOR’S STAIR'}</div>
    <div class="s">Choose your road. Every road ends at the boss — the ledger always collects.</div></div>
    <svg style="position:absolute;inset:0" viewBox="0 0 1280 666">${edges}</svg>
    ${nodes}
    <div id="map-legend"><b>THE ROAD</b>${legend}</div>
    <div id="map-side"><b>Your ledger</b><br>Deck: ${run.deck.length} verses · Relics: ${run.relics.length}<br>
      Seed: ${esc(run.seed)}${run.ascension ? ` · Ascension ${run.ascension}` : ''}<br>
      <span style="color:#a7fff2">Gold discs pulse — click one to sail there. The dashed road is open now.</span></div>
  </div>`;
}
function deckStrip(S, label = 'YOUR DECK SO FAR') {
  return `<div class="strip-label">${label} · ${S.run.deck.length} VERSES</div>
    <div class="deck-strip">${S.run.deck.map(inst => cardHTML(inst, { cls: 'mini' })).join('')}</div>`;
}
function draftHTML(S) {
  const r = S.reward;
  return `<div class="screen"><div class="panel" style="width:1180px">
    <h2 class="screen-title">✦ VICTORY ✦</h2>
    <div class="reward-banner">Spoils: <span class="gold-gain">+${r.gold} gold</span>
      ${r.relic ? ` · Relic: <span class="relic-gain">${RELIC_BY_ID[r.relic].icon} ${esc(RELIC_BY_ID[r.relic].name)}</span> — ${esc(RELIC_BY_ID[r.relic].desc)}` : ''}</div>
    <div class="screen-sub">Draft one verse into your ledger — or skip and keep the deck lean.</div>
    <div class="draft-cards">${r.cards.map((inst, i) => cardHTML(inst, { cls: 'giant', attrs: `data-draft="${i}"` })).join('')}</div>
    <button class="ghost-btn" data-act="skip-draft">Skip — take no verse</button>
    ${deckStrip(S)}
  </div></div>`;
}
function titleHTML(S) {
  return `<div class="screen">
    <h1 class="title">GLOAMLEDGER II</h1>
    <div class="subtitle">Keep the night ledger of a drowned star-market. Pay every toll in verses — or join the ledger.</div>
    <div class="howto">
      <div class="h"><h3>≋ Read the Tide</h3><p>FLOOD empowers Strikes, EBB empowers Shelters, SLACK grants Ink. The forecast shows what is coming — plan two turns deep.</p></div>
      <div class="h"><h3>⚔ Mind the Intent</h3><p>Every beast telegraphs its next move in a giant bubble: attack, multi-hit, block, buff, curse, summon. No surprises, only arithmetic.</p></div>
      <div class="h"><h3>✒ Bank your Ink</h3><p>Ink carries between turns and fights. Draft verses, pin relic marginalia, cross two acts, face what audits the flood.</p></div>
    </div>
    <div>
      <input class="seed" id="seed-input" value="${esc(S.seedText)}" maxlength="24" aria-label="Run seed">
      <button class="ghost-btn" data-act="ascension">Ascension: ${S.ascension} ${S.ascension ? '(harder)' : ''}</button>
    </div>
    <div>
      <button class="big-btn" data-act="start">⚓ BEGIN THE RUN</button>
      ${S.hasSave ? '<button class="big-btn" data-act="continue">CONTINUE SAVED RUN</button>' : ''}
    </div>
    <div style="font-size:14.5px;color:#9fd8ff">Keys 1–9 play verses · E ends turn · D deck · H help · M mute · Permadeath: the ledger closes.</div>
  </div>`;
}
function restHTML(S) {
  const heal = Math.floor(S.run.maxHp * 0.3);
  if (S.restMode === 'upgrade') return `<div class="screen"><div class="panel" style="width:1120px">
    <h2 class="screen-title">☾ REWRITE A VERSE</h2><div class="screen-sub">Choose one verse to upgrade forever.</div>
    <div class="deck-grid">${S.run.deck.map((inst, i) => inst.up ? '' : cardHTML(inst, { attrs: `data-upgrade="${i}"` })).join('')}</div>
    <button class="ghost-btn" data-act="rest-back">Back</button></div></div>`;
  return `<div class="screen"><div class="panel" style="width:760px">
    <h2 class="screen-title">☾ LANTERN REST</h2>
    <div class="event-text">A dry rooftop, a kettle, one un-flooded page. The tide cannot reach you here — briefly.</div>
    <button class="choice-btn" data-act="rest-heal"><b>Sleep</b> — heal ${heal} HP (now ${S.run.hp}/${S.run.maxHp}).</button>
    <button class="choice-btn" data-act="rest-upgrade"><b>Rewrite</b> — upgrade one verse in your deck.</button>
  </div></div>`;
}
function shopHTML(S) {
  const sh = S.shop;
  const items = sh.cards.map((it, i) => `<div class="shop-item">
    ${cardHTML(it.inst, { cls: 'giant', unplayable: it.sold })}
    <div class="price">${it.sold ? 'SOLD' : `● ${it.price} gold`}</div>
    ${it.sold ? '' : `<button class="ghost-btn" data-shop-card="${i}" ${S.run.gold < it.price ? 'disabled' : ''}>Buy verse</button>`}
  </div>`).join('');
  return `<div class="screen"><div class="panel" style="width:1180px;padding-top:18px">
    <h2 class="screen-title" style="font-size:36px">● THE TOLL-KEEPER’S STALL</h2>
    <div class="screen-sub">“Verses for gold, captain. Gold for verses. The ledger loves a tidy exchange.” — you hold ● ${S.run.gold}</div>
    <div class="shop-grid">${items}</div>
    <div>
      ${sh.relic && !sh.relicSold ? `<button class="ghost-btn" data-act="shop-relic" ${S.run.gold < sh.relicPrice ? 'disabled' : ''}>${RELIC_BY_ID[sh.relic].icon} ${esc(RELIC_BY_ID[sh.relic].name)} — ${esc(RELIC_BY_ID[sh.relic].desc)} (● ${sh.relicPrice})</button>` : ''}
      ${!sh.tonicSold ? `<button class="ghost-btn" data-act="shop-tonic" ${S.run.gold < 40 ? 'disabled' : ''}>✚ Healing tonic (● 40)</button>` : ''}
      ${!sh.removed ? `<button class="ghost-btn" data-act="shop-remove" ${S.run.gold < 60 ? 'disabled' : ''}>✕ Strike a verse from the ledger (● 60)</button>` : ''}
      <button class="big-btn" data-act="shop-leave">SAIL ON ▸</button>
    </div>
    ${S.shopMode === 'remove' ? `<div class="deck-grid">${S.run.deck.map((inst, i) => cardHTML(inst, { attrs: `data-remove="${i}"` })).join('')}</div>` : ''}
  </div></div>`;
}
function eventHTML(S) {
  const ev = S.event;
  return `<div class="screen"><div class="panel" style="width:820px">
    <h2 class="screen-title" style="font-size:38px">${esc(ev.title)}</h2>
    <div class="event-text">${esc(ev.text)}</div>
    ${ev.result ? `<div class="event-text" style="color:#ffe9a8">${esc(ev.result)}</div>
      <button class="big-btn" data-act="event-leave">SAIL ON ▸</button>`
    : ev.choices.map((c, i) => `<button class="choice-btn" data-event="${i}"><b>${esc(c.label)}</b> — ${esc(c.desc)}</button>`).join('')}
  </div></div>`;
}
function treasureHTML(S) {
  const t = S.treasure;
  return `<div class="screen"><div class="panel" style="width:700px">
    <h2 class="screen-title">✦ SUNKEN CACHE</h2>
    <div class="event-text">A toll-box chained to a rooftop gargoyle, still dry inside.
      ${t.relic ? `Within: <b style="color:#e0aaff">${RELIC_BY_ID[t.relic].icon} ${esc(RELIC_BY_ID[t.relic].name)}</b> — ${esc(RELIC_BY_ID[t.relic].desc)}` : ''}
      And <b style="color:#ffd166">● ${t.gold} gold</b>.</div>
    <button class="big-btn" data-act="treasure-take">TAKE IT ALL ▸</button>
  </div></div>`;
}
function recapHTML(S) {
  const run = S.run, won = run.over === 'won';
  return `<div class="screen"><div class="panel" style="width:1120px">
    <h2 class="screen-title">${won ? '✦ THE LEDGER BALANCES ✦' : '☠ THE LEDGER CLOSES'}</h2>
    <div class="screen-sub">${won
      ? 'Both acts crossed, the Auditor audited. The star-market owes YOU a toll now.'
      : `The flood keeps your verses, captain. Act ${run.act}, floor ${run.floor} — seed “${esc(run.seed)}” remembers.`}</div>
    <div class="recap-stats">
      <div class="stat"><div class="v">${run.stats.fights}</div><div class="k">FIGHTS WON</div></div>
      <div class="stat"><div class="v">${run.stats.elites}</div><div class="k">ELITES</div></div>
      <div class="stat"><div class="v">${run.stats.cardsPlayed}</div><div class="k">VERSES PLAYED</div></div>
      <div class="stat"><div class="v">${run.stats.dmgDealt}</div><div class="k">DAMAGE DEALT</div></div>
      <div class="stat"><div class="v">${run.deck.length}</div><div class="k">FINAL DECK</div></div>
      <div class="stat"><div class="v">${run.relics.length}</div><div class="k">RELICS</div></div>
    </div>
    ${deckStrip(S, 'THE FINAL LEDGER')}
    <div style="margin-top:18px"><button class="big-btn" data-act="again">⚓ NEW RUN</button></div>
  </div></div>`;
}
function overlayHTML(S) {
  if (!S.overlay) return '';
  if (S.overlay === 'deck') return `<div class="overlay"><div class="panel" style="width:1120px">
    <h2 class="screen-title" style="font-size:34px">▤ YOUR LEDGER — ${S.run.deck.length} VERSES</h2>
    <div class="deck-grid">${S.run.deck.map(inst => cardHTML(inst)).join('')}</div>
    <button class="big-btn" data-act="close-overlay">CLOSE</button></div></div>`;
  if (S.overlay === 'pause') return `<div class="overlay"><div class="panel" style="width:560px">
    <h2 class="screen-title">❚❚ PAUSED</h2>
    <div class="event-text">The tide waits. It is good at that.<br>Seed: ${esc(S.run.seed)} · Act ${S.run.act} · Floor ${S.run.floor}</div>
    <button class="big-btn" data-act="close-overlay">RESUME</button>
    <button class="ghost-btn" data-act="save-quit">Save &amp; title</button>
    <button class="ghost-btn" data-act="abandon">Abandon run</button></div></div>`;
  return `<div class="overlay"><div class="panel" style="width:900px">
    <h2 class="screen-title" style="font-size:34px">? HOW TO KEEP THE LEDGER</h2>
    <div class="help-cols"><div>
      <b>Goal</b> — cross 2 acts of branching roads, draft verses, beat each act’s boss.<br>
      <b>Tide</b> — FLOOD: Strikes +3 · EBB: Shelters +4 Block · SLACK: +1 Ink. Forecast is honest.<br>
      <b>Ink</b> — second resource, banked between turns and fights (max 3 carried).<br>
      <b>Intent</b> — the bubble over each beast is its next move. Red = lethal. Plan around it.<br>
    </div><div>
      <b>Statuses</b> — Soaked +2/hit · Kindled burns · Marked +4 first hit · Brittle halves Block · Weak/Frail −25%.<br>
      <b>Keys</b> — 1–9 play · E end turn · D deck · H help · M mute · Esc cancel/pause.<br>
      <b>Mouse</b> — click a verse, then click its target. Drag works too.<br>
      <b>Death</b> — permadeath. The run summary is your epitaph.
    </div></div>
    <button class="big-btn" data-act="close-overlay">BACK TO THE WATER</button></div></div>`;
}
export function render(S, root) {
  let body = '';
  if (S.screen === 'title') body = titleHTML(S);
  else if (S.screen === 'map') body = mapHTML(S);
  else if (S.screen === 'combat') body = combatHTML(S);
  else if (S.screen === 'draft') body = draftHTML(S);
  else if (S.screen === 'rest') body = restHTML(S);
  else if (S.screen === 'shop') body = shopHTML(S);
  else if (S.screen === 'event') body = eventHTML(S);
  else if (S.screen === 'treasure') body = treasureHTML(S);
  else if (S.screen === 'recap') body = recapHTML(S);
  root.innerHTML = `${backdropSVG()}${topBar(S)}${body}${overlayHTML(S)}`;
}
