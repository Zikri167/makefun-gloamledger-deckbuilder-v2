// Branching map generation: two acts of flooded streets.
// Each node lists the ids it flows into, so the drawn road is always honest.
export const NODE_INFO = {
  battle:  { icon:'⚔', label:'Battle',  color:'#ff8a6b' },
  elite:   { icon:'♛', label:'Elite',   color:'#ffd166' },
  rest:    { icon:'☾', label:'Rest',    color:'#8fd07a' },
  shop:    { icon:'●', label:'Shop',    color:'#f4d35e' },
  event:   { icon:'?', label:'Mystery', color:'#c9a7ff' },
  treasure:{ icon:'✦', label:'Cache',   color:'#7ee0c3' },
  boss:    { icon:'☠', label:'BOSS',    color:'#ff5d5d' },
  start:   { icon:'⚓', label:'Harbor',  color:'#9fd8ff' },
};
const ROW_TYPES = [
  ['battle','battle','battle'],
  ['battle','event','battle','shop'],
  ['battle','elite','rest','battle'],
  ['event','battle','treasure','battle'],
  ['battle','rest','elite','shop'],
  ['battle','battle','event','rest'],
  ['elite','battle','rest','battle'],
];
export function generateAct(rng, act) {
  const rows = [];
  let id = 0;
  const mk = (type, row, col, cols) => ({ id: 'a' + act + 'n' + (id++), type, row, col, cols, next: [], done:false });
  rows.push([mk('start', 0, 1, 3)]);
  ROW_TYPES.forEach((types, r) => {
    const shuffled = rng.shuffle(types);
    const count = r === 0 ? 3 : shuffled.length;
    rows.push(shuffled.slice(0, count).map((t, c) => mk(t, r + 1, c, count)));
  });
  rows.push([mk('boss', ROW_TYPES.length + 1, 1, 3)]);
  // wire edges: each node flows to the nearest one or two nodes above it
  for (let r = 0; r < rows.length - 1; r++) {
    const here = rows[r], above = rows[r + 1];
    for (const node of here) {
      const x = (node.col + 0.5) / node.cols;
      const sorted = above.slice().sort((a, b) =>
        Math.abs((a.col + 0.5) / a.cols - x) - Math.abs((b.col + 0.5) / b.cols - x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // guarantee every node above is reachable from somewhere below
    for (const up of above) {
      if (!here.some(n => n.next.includes(up.id))) {
        const x = (up.col + 0.5) / up.cols;
        const nearest = here.slice().sort((a, b) =>
          Math.abs((a.col + 0.5) / a.cols - x) - Math.abs((b.col + 0.5) / b.cols - x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  const nodes = rows.flat();
  return { act, rows, nodes, byId: Object.fromEntries(nodes.map(n => [n.id, n])) };
}
export function bossReachable(map) {
  const boss = map.nodes.find(n => n.type === 'boss');
  const seen = new Set(); const stack = [map.rows[0][0].id];
  while (stack.length) {
    const cur = stack.pop();
    if (seen.has(cur)) continue; seen.add(cur);
    for (const nx of map.byId[cur].next) stack.push(nx);
  }
  return seen.has(boss.id) && map.nodes.every(n => seen.has(n.id));
}
