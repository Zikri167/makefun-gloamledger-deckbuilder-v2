// Original inline-SVG art: layered constellation-beasts, the captain's
// lantern barge, flooded rooftops, and a small painted scene per card.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function starField(n, w, h, seed = 7) {
  let out = '', x = seed;
  const rnd = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
  for (let i = 0; i < n; i++) {
    const cx = (rnd() * w).toFixed(0), cy = (rnd() * h).toFixed(0), r = (0.8 + rnd() * 1.9).toFixed(1);
    out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff8dc" opacity="${(0.35 + rnd() * 0.65).toFixed(2)}"/>`;
    if (rnd() > 0.82) out += `<path d="M${cx} ${cy - 6} L${+cx + 1.6} ${cy} L${cx} ${+cy + 6} L${cx - 1.6} ${cy} Z" fill="#ffeeb0" opacity=".8"/>`;
  }
  return out;
}
export function backdropSVG() {
  let roofs = '', windows = '', lanterns = '', ripples = '';
  const houses = [[-20,300,150,190],[110,345,120,150],[215,285,105,205],[640,320,130,175],[755,275,115,220],[855,335,140,160],[980,295,120,200],[1085,340,150,155],[1210,300,110,195]];
  houses.forEach(([x,y,w,h], i) => {
    roofs += `<path d="M${x} ${y+h} L${x} ${y+34} L${x+w/2} ${y} L${x+w} ${y+34} L${x+w} ${y+h} Z" fill="${i%2?'#131c3d':'#18234a'}"/>`;
    roofs += `<path d="M${x-6} ${y+38} L${x+w/2} ${y-4} L${x+w+6} ${y+38} L${x+w-8} ${y+38} L${x+w/2} ${y+8} L${x+8} ${y+38} Z" fill="#0b1129"/>`;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      if ((i + r * 3 + c) % 3 !== 0)
        windows += `<rect x="${x+16+c*(w-40)/2}" y="${y+58+r*42}" width="13" height="19" rx="6" fill="${(r+c)%2?'#ffd166':'#ffb703'}" opacity="${0.55+((i+r+c)%4)*0.12}"/>`;
  });
  for (let s = 0; s < 3; s++) {
    const y0 = 118 + s * 44, x0 = 60 + s * 380;
    lanterns += `<path d="M${x0} ${y0} Q ${x0+190} ${y0+52} ${x0+380} ${y0-6}" stroke="#2c3a6e" stroke-width="2.4" fill="none"/>`;
    for (let i = 0; i < 6; i++) {
      const t = i / 5, lx = x0 + t * 380, ly = y0 + Math.sin(t * Math.PI) * 34 - t * 6;
      lanterns += `<line x1="${lx}" y1="${ly}" x2="${lx}" y2="${ly+10}" stroke="#2c3a6e" stroke-width="2"/>
        <ellipse cx="${lx}" cy="${ly+22}" rx="10" ry="13" fill="${i%2?'#ff9e5e':'#ffd166'}" opacity=".95"/>
        <ellipse cx="${lx}" cy="${ly+22}" rx="19" ry="22" fill="#ffb703" opacity=".16"/>
        <path d="M${lx-10} ${ly+22} Q ${lx} ${ly+16} ${lx+10} ${ly+22} M${lx-10} ${ly+22} Q ${lx} ${ly+29} ${lx+10} ${ly+22}" stroke="#b3541e" stroke-width="1.4" fill="none"/>`;
    }
  }
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % 1260 + 8, y = 548 + ((i * 37) % 150), w = 22 + (i * 29) % 64;
    ripples += `<path d="M${x} ${y} q ${w/2} -5 ${w} 0" stroke="${i%4?'#3f7fbf':'#ffd166'}" stroke-width="2.2" fill="none" opacity="${0.16+(i%5)*0.07}" stroke-linecap="round"/>`;
  }
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#070d2b"/><stop offset=".55" stop-color="#12204f"/><stop offset=".78" stop-color="#1d3a6b"/><stop offset="1" stop-color="#0a2e4a"/>
      </linearGradient>
      <radialGradient id="moonGlow"><stop offset="0" stop-color="#fff3c4" stop-opacity=".85"/><stop offset=".4" stop-color="#ffe9a8" stop-opacity=".28"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16406e"/><stop offset="1" stop-color="#06182f"/></linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    ${starField(130, 1280, 430, 12345)}
    <circle cx="1085" cy="112" r="150" fill="url(#moonGlow)"/>
    <circle cx="1085" cy="112" r="54" fill="#fff3c4"/>
    <circle cx="1064" cy="96" r="9" fill="#e8d9a0" opacity=".7"/><circle cx="1102" cy="128" r="7" fill="#e8d9a0" opacity=".6"/><circle cx="1096" cy="88" r="5" fill="#e8d9a0" opacity=".5"/>
    <path d="M0 430 Q 240 390 470 424 T 940 418 T 1280 432 L1280 540 L0 540 Z" fill="#101a3e" opacity=".75"/>
    ${roofs}${windows}${lanterns}
    <rect y="512" width="1280" height="208" fill="url(#water)" opacity=".94"/>
    <path d="M0 512 Q 320 500 640 512 T 1280 512 L1280 528 Q 960 516 640 528 T 0 528 Z" fill="#7ee0c3" opacity=".14"/>
    <ellipse cx="1085" cy="560" rx="70" ry="9" fill="#ffe9a8" opacity=".3"/>
    <ellipse cx="1085" cy="592" rx="46" ry="7" fill="#ffe9a8" opacity=".22"/>
    <ellipse cx="1085" cy="622" rx="28" ry="5" fill="#ffe9a8" opacity=".16"/>
    ${ripples}
    <ellipse cx="300" cy="505" rx="430" ry="42" fill="#bcd8ff" opacity=".07"/>
    <ellipse cx="950" cy="470" rx="480" ry="52" fill="#bcd8ff" opacity=".06"/>
  </svg>`;
}
// ---- creatures: each kind gets a layered body, face, fins/horns/shell ----
function eyes(x1, x2, y, r, accent) {
  return [x1, x2].map(x => `<circle cx="${x}" cy="${y}" r="${r+4.5}" fill="#0a0f24"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${accent}"/>
    <circle cx="${x}" cy="${y}" r="${r*0.45}" fill="#0a0f24"/>
    <circle cx="${x-r*0.3}" cy="${y-r*0.35}" r="${r*0.28}" fill="#fff"/>`).join('');
}
function teeth(x, y, n, w, flip = 1) {
  let s = '';
  for (let i = 0; i < n; i++) s += `<path d="M${x+i*w} ${y} l${w/2} ${11*flip} l${w/2} ${-11*flip} Z" fill="#fff8e6"/>`;
  return s;
}
function scales(cx, cy, rows, cols, hue) {
  let s = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    s += `<path d="M${cx+c*26+(r%2)*13} ${cy+r*20} q13 15 26 0" stroke="${hue}" stroke-width="2.4" fill="none" opacity=".4"/>`;
  return s;
}
const BODIES = {
  eel: (h, a) => `
    <path d="M38 218 C10 160 60 128 96 150 C60 104 96 52 150 66 C196 40 262 66 258 118 C300 108 292 168 248 176 C268 214 214 244 168 226 C120 252 56 252 38 218Z" fill="${h}"/>
    <path d="M52 210 C34 162 74 140 104 156 C76 116 104 74 150 84 C192 60 244 82 242 122 C274 116 272 158 238 164 C252 198 208 222 170 208 C126 230 68 236 52 210Z" fill="#0e2a3a" opacity=".55"/>
    <path d="M96 66 L74 18 L118 48 M150 54 L146 6 L176 44 M206 58 L224 14 L236 62" fill="${a}"/>
    <path d="M60 150 q-42 6 -52 40 q34 4 56 -14 M248 150 q42 2 54 34 q-34 8 -58 -8" fill="${h}" opacity=".85"/>
    ${scales(86, 128, 4, 6, a)}
    <ellipse cx="168" cy="118" rx="62" ry="52" fill="${h}"/>
    <path d="M116 92 q52 -34 104 0 q-14 -44 -52 -46 q-38 2 -52 46Z" fill="${a}" opacity=".8"/>
    ${eyes(140, 198, 112, 10, a)}
    <path d="M126 152 q42 26 84 0 q-6 30 -42 30 q-36 0 -42 -30Z" fill="#40162b"/>${teeth(138, 158, 6, 10)}${teeth(143, 176, 5, 10, -1)}
    <path d="M104 132 q-26 18 -14 42 M232 132 q26 18 14 42" stroke="${a}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="120" cy="140" r="5" fill="#ffeeb0"/><circle cx="216" cy="140" r="5" fill="#ffeeb0"/>`,
  crab: (h, a) => `
    <path d="M70 196 l-44 34 M84 214 l-34 40 M230 196 l44 34 M216 214 l34 40" stroke="${h}" stroke-width="15" stroke-linecap="round"/>
    <path d="M64 150 C20 130 8 74 44 52 C78 32 104 66 96 104 C116 96 128 120 112 140 C96 162 84 158 64 150Z" fill="${h}"/>
    <path d="M236 150 C280 130 292 74 256 52 C222 32 196 66 204 104 C184 96 172 120 188 140 C204 162 216 158 236 150Z" fill="${h}"/>
    <path d="M44 62 q26 18 20 48 M256 62 q-26 18 -20 48" stroke="${a}" stroke-width="6" fill="none"/>
    <ellipse cx="150" cy="158" rx="96" ry="76" fill="${h}"/>
    <path d="M62 140 q88 -58 176 0 q-10 -52 -88 -54 q-78 2 -88 54Z" fill="${a}" opacity=".75"/>
    ${scales(86, 128, 4, 5, '#7a2d1a')}
    <path d="M112 92 l-8 -34 M188 92 l8 -34" stroke="${h}" stroke-width="9" stroke-linecap="round"/>
    ${eyes(104, 196, 50, 11, a)}
    <path d="M104 190 q46 26 92 0" stroke="#40162b" stroke-width="7" fill="none" stroke-linecap="round"/>${teeth(122, 198, 5, 11)}
    <circle cx="150" cy="128" r="17" fill="${a}"/><path d="M150 116 v24 M140 128 h20" stroke="#7a4a00" stroke-width="4"/>
    <path d="M84 108 l-18 -22 M216 108 l18 -22" stroke="${a}" stroke-width="6" stroke-linecap="round"/>`,
  moth: (h, a) => `
    <path d="M138 118 C70 30 8 44 22 108 C32 156 96 158 140 140Z" fill="${h}" opacity=".92"/>
    <path d="M162 118 C230 30 292 44 278 108 C268 156 204 158 160 140Z" fill="${h}" opacity=".92"/>
    <path d="M140 150 C84 150 44 190 66 226 C86 258 136 232 148 192Z" fill="${h}" opacity=".7"/>
    <path d="M160 150 C216 150 256 190 234 226 C214 258 164 232 152 192Z" fill="${h}" opacity=".7"/>
    <circle cx="76" cy="98" r="17" fill="${a}"/><circle cx="76" cy="98" r="8" fill="#2a1650"/>
    <circle cx="224" cy="98" r="17" fill="${a}"/><circle cx="224" cy="98" r="8" fill="#2a1650"/>
    <circle cx="100" cy="196" r="10" fill="${a}" opacity=".8"/><circle cx="200" cy="196" r="10" fill="${a}" opacity=".8"/>
    <path d="M60 70 q40 26 78 34 M240 70 q-40 26 -78 34" stroke="${a}" stroke-width="3" fill="none" opacity=".7"/>
    <ellipse cx="150" cy="160" rx="40" ry="82" fill="#3a2566"/>
    <path d="M118 120 q32 16 64 0 M116 156 q34 16 68 0 M120 192 q30 14 60 0" stroke="${a}" stroke-width="4" fill="none" opacity=".8"/>
    <circle cx="150" cy="76" r="36" fill="#4a2f7d"/>
    <path d="M128 48 q-30 -38 -58 -34 M172 48 q30 -38 58 -34" stroke="${a}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="66" cy="14" r="7" fill="${a}"/><circle cx="234" cy="14" r="7" fill="${a}"/>
    ${eyes(134, 166, 74, 9, a)}
    <path d="M136 100 q14 10 28 0" stroke="${a}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="150" cy="150" rx="15" ry="22" fill="${a}"/><ellipse cx="150" cy="150" rx="26" ry="34" fill="${a}" opacity=".25"/>`,
  wraith: (h, a) => `
    <path d="M150 22 C96 22 66 78 70 140 L56 238 L92 210 L112 246 L136 214 L156 248 L178 212 L202 244 L216 206 L246 236 L232 138 C238 76 204 22 150 22Z" fill="${h}" opacity=".94"/>
    <path d="M150 44 C110 44 88 88 92 140 L84 206 L112 184 L132 214 L152 186 L172 216 L192 184 L216 204 L208 138 C212 86 190 44 150 44Z" fill="#16264f" opacity=".72"/>
    <path d="M84 128 q-52 10 -62 58 q38 10 66 -16 M216 128 q52 10 62 58 q-38 10 -66 -16" fill="${h}" opacity=".85"/>
    <ellipse cx="150" cy="104" rx="48" ry="56" fill="#0d1738"/>
    ${eyes(128, 172, 96, 10, a)}
    <ellipse cx="150" cy="140" rx="13" ry="20" fill="#000"/><path d="M138 126 q12 -8 24 0" stroke="${a}" stroke-width="3" fill="none"/>
    <path d="M104 58 q46 -30 92 0 l-8 -26 q-38 -18 -76 0Z" fill="${a}"/>
    <circle cx="150" cy="30" r="12" fill="${a}"/><path d="M150 18 v-12 M138 24 l-10 -10 M162 24 l10 -10" stroke="${a}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="112" cy="176" r="6" fill="${a}"/><circle cx="188" cy="176" r="6" fill="${a}"/><circle cx="150" cy="196" r="5" fill="${a}"/>`,
  turtle: (h, a) => `
    <path d="M52 206 l-30 26 M248 206 l30 26" stroke="${h}" stroke-width="18" stroke-linecap="round"/>
    <ellipse cx="150" cy="158" rx="112" ry="82" fill="${h}"/>
    <path d="M48 150 q102 -84 204 0 q-16 -74 -102 -76 q-86 2 -102 76Z" fill="#2f5d33"/>
    <polygon points="150,92 196,118 196,168 150,194 104,168 104,118" fill="${a}" opacity=".85"/>
    <polygon points="82,116 118,98 128,138 96,162 66,144" fill="${h}"/>
    <polygon points="218,116 182,98 172,138 204,162 234,144" fill="${h}"/>
    <polygon points="104,196 150,182 196,196 178,224 122,224" fill="${h}"/>
    <circle cx="150" cy="142" r="17" fill="#2f5d33"/><path d="M150 128 v28 M136 142 h28" stroke="${a}" stroke-width="4"/>
    <circle cx="150" cy="58" r="38" fill="${h}"/>
    <path d="M118 40 q32 -24 64 0 q-8 -26 -32 -26 q-24 0 -32 26Z" fill="${a}"/>
    ${eyes(132, 168, 56, 9, a)}
    <path d="M128 84 q22 14 44 0" stroke="#17351c" stroke-width="6" fill="none" stroke-linecap="round"/>${teeth(136, 88, 3, 9)}
    <path d="M96 30 l-14 -22 M204 30 l14 -22" stroke="${a}" stroke-width="6" stroke-linecap="round"/>`,
  octopus: (h, a) => `
    ${[0,1,2,3,4,5].map(i => `<path d="M${66+i*34} 196 q${i%2?26:-26} 34 ${i%2?2:-2} 52 q${i%2?-24:24} 12 ${i%2?-30:30} -6" stroke="${h}" stroke-width="17" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M150 26 C88 26 58 92 66 150 C70 192 104 210 150 210 C196 210 230 192 234 150 C242 92 212 26 150 26Z" fill="${h}"/>
    <path d="M150 48 C106 48 84 96 90 146 C94 178 118 192 150 192 C182 192 206 178 210 146 C216 96 194 48 150 48Z" fill="#2c1650" opacity=".5"/>
    ${scales(96, 58, 3, 5, a)}
    ${eyes(116, 184, 118, 13, a)}
    <path d="M104 92 q12 -12 26 -4 M196 92 q-12 -12 -26 -4" stroke="${a}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="150" cy="162" rx="24" ry="15" fill="#2c0f38"/>${teeth(134, 152, 4, 8)}
    <circle cx="96" cy="150" r="8" fill="${a}" opacity=".8"/><circle cx="204" cy="150" r="8" fill="${a}" opacity=".8"/>
    <path d="M122 34 q28 -22 56 0" stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  crane: (h, a) => `
    <path d="M126 190 l-16 52 M176 190 l18 52" stroke="${a}" stroke-width="8" stroke-linecap="round"/>
    <path d="M150 84 C84 84 48 138 62 188 C74 232 226 232 238 188 C252 138 216 84 150 84Z" fill="${h}"/>
    <path d="M72 150 q78 -44 156 0 q-20 52 -78 52 q-58 0 -78 -52Z" fill="#cfd8dc"/>
    <path d="M52 128 C10 104 4 58 40 40 C76 22 104 66 92 104 C74 92 58 104 52 128Z" fill="${h}"/>
    <path d="M248 128 C290 104 296 58 260 40 C224 22 196 66 208 104 C226 92 242 104 248 128Z" fill="${h}"/>
    <path d="M150 92 C150 52 168 34 196 30" stroke="${h}" stroke-width="26" fill="none" stroke-linecap="round"/>
    <circle cx="204" cy="32" r="27" fill="${h}"/>
    <path d="M226 30 L286 44 L228 54Z" fill="${a}"/>
    <path d="M188 10 q14 -14 30 -6 q-16 4 -20 16Z" fill="#ff5d5d"/>
    ${eyes(198, 198, 30, 8, '#ff5d5d')}
    <circle cx="150" cy="150" r="20" fill="${a}"/><path d="M150 136 v28 M138 150 h24" stroke="#8a5a00" stroke-width="4"/>
    ${scales(96, 118, 3, 5, '#90a4ae')}`,
  knight: (h, a) => `
    <path d="M66 120 L22 210 L70 226 L92 150Z" fill="${a}"/>
    <path d="M234 104 L282 36 L296 52 L252 128Z" fill="#dfe9f5"/><path d="M234 104 l22 18 l-14 16 l-22 -18Z" fill="${h}"/>
    <path d="M92 96 h116 l14 120 q-72 26 -144 0Z" fill="${h}"/>
    <path d="M92 96 h116 l4 36 H88Z" fill="${a}"/>
    ${scales(104, 146, 3, 4, '#7a4a00')}
    <path d="M104 96 C104 44 128 24 150 24 C172 24 196 44 196 96Z" fill="${h}"/>
    <path d="M150 24 q6 -26 34 -30 q-8 22 -24 34Z" fill="#ff5d5d"/>
    <rect x="112" y="62" width="76" height="16" rx="8" fill="#141c38"/>
    ${eyes(132, 168, 70, 7, a)}
    <path d="M126 92 h48 M134 84 v16 M150 84 v16 M166 84 v16" stroke="#141c38" stroke-width="5"/>
    <circle cx="150" cy="158" r="24" fill="${a}"/><path d="M150 140 v36 M134 158 h32" stroke="#7a4a00" stroke-width="5"/>
    <path d="M84 110 q-34 22 -30 62 M216 110 q30 16 34 48" stroke="${h}" stroke-width="20" fill="none" stroke-linecap="round"/>`,
  jelly: (h, a) => `
    ${[0,1,2,3,4].map(i => `<path d="M${84+i*33} 168 q${i%2?22:-22} 30 0 54 q${i%2?-18:18} 18 2 34" stroke="${h}" stroke-width="11" fill="none" stroke-linecap="round" opacity=".9"/>`).join('')}
    <path d="M44 168 C44 76 96 30 150 30 C204 30 256 76 256 168 Q228 146 202 168 Q176 146 150 168 Q124 146 98 168 Q72 146 44 168Z" fill="${h}" opacity=".94"/>
    <path d="M70 156 C72 94 108 56 150 56 C192 56 228 94 230 156 Q204 138 178 156 Q150 138 122 156 Q96 138 70 156Z" fill="#fff" opacity=".28"/>
    ${starField(16, 190, 110, 99).replaceAll('cx="', 'cx="').split('\n').join('')}
    ${eyes(118, 182, 118, 11, a)}
    <ellipse cx="150" cy="148" rx="14" ry="9" fill="#5b2150"/>
    <circle cx="92" cy="140" r="10" fill="${a}" opacity=".75"/><circle cx="208" cy="140" r="10" fill="${a}" opacity=".75"/>
    <path d="M104 52 q46 -26 92 0" stroke="${a}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  choir: (h, a) => `
    ${[0,1,2].map(i => { const x = 78 + i * 72, y = i === 1 ? 36 : 66, s = i === 1 ? 1.15 : 0.92; return `
      <g transform="translate(${x} ${y}) scale(${s})">
      <path d="M0 0 C-34 0 -48 38 -42 84 L-52 150 L-26 128 L-10 158 L4 130 L20 156 L34 126 L54 148 L44 82 C50 36 34 0 0 0Z" fill="${h}" opacity="${i===1?1:0.82}"/>
      <ellipse cx="0" cy="52" rx="27" ry="33" fill="#10204a"/>
      ${eyes(-12, 12, 46, 6, a)}
      <ellipse cx="0" cy="72" rx="8" ry="13" fill="#000"/>
      <path d="M-24 16 q24 -16 48 0" stroke="${a}" stroke-width="5" fill="none"/>
      </g>`; }).join('')}
    <path d="M40 226 q110 -26 220 0" stroke="${a}" stroke-width="4" fill="none" opacity=".7"/>`,
  hound: (h, a) => `
    <path d="M238 140 q52 -30 44 -78 q30 44 -6 92Z" fill="${h}"/>
    <ellipse cx="150" cy="168" rx="104" ry="66" fill="${h}"/>
    <path d="M70 132 q80 -40 160 0 q-14 44 -80 44 q-66 0 -80 -44Z" fill="#2c1650" opacity=".55"/>
    <path d="M84 214 l-12 38 M128 224 l-4 34 M196 220 l8 36 M232 204 l20 34" stroke="${h}" stroke-width="17" stroke-linecap="round"/>
    ${scales(88, 128, 3, 6, a)}
    <path d="M96 118 C60 118 34 84 52 50 C68 20 118 26 134 58 C150 90 130 118 96 118Z" fill="${h}"/>
    <path d="M58 44 L34 4 L78 26 M112 36 L118 -6 L140 34" fill="${a}"/>
    <path d="M44 92 q-26 22 -6 40 q34 18 62 -4 q-28 -6 -56 -36Z" fill="#2c1650"/>
    ${teeth(48, 118, 5, 10)}
    ${eyes(76, 112, 66, 9, a)}
    <circle cx="52" cy="96" r="9" fill="#141c38"/>
    <path d="M120 112 q26 10 30 34" stroke="${a}" stroke-width="8" fill="none"/><circle cx="152" cy="152" r="10" fill="${a}"/>`,
  ray: (h, a) => `
    <path d="M150 238 q-6 22 -30 24 M150 238 q8 20 30 20" stroke="${h}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M150 44 C210 44 286 96 292 140 C240 128 226 176 190 196 C164 210 136 210 110 196 C74 176 60 128 8 140 C14 96 90 44 150 44Z" fill="${h}"/>
    <path d="M150 70 C196 70 248 104 256 132 C214 124 202 158 176 172 C158 182 142 182 124 172 C98 158 86 124 44 132 C52 104 104 70 150 70Z" fill="#0b3550" opacity=".55"/>
    <path d="M104 58 q46 -30 92 0" stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${eyes(122, 178, 104, 11, a)}
    <path d="M112 146 q38 24 76 0" stroke="#06283d" stroke-width="7" fill="none" stroke-linecap="round"/>${teeth(128, 154, 5, 10)}
    <circle cx="84" cy="128" r="7" fill="${a}"/><circle cx="216" cy="128" r="7" fill="${a}"/><circle cx="150" cy="176" r="6" fill="${a}"/>
    <path d="M40 140 q-28 8 -34 30 M260 140 q28 8 34 30" stroke="${h}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  whale: (h, a) => `
    <path d="M252 96 q44 -44 44 -6 q0 34 -40 44Z" fill="${h}"/>
    <path d="M36 150 C36 84 104 40 176 52 C240 62 272 108 260 156 C248 206 180 232 116 220 C62 210 36 192 36 150Z" fill="${h}"/>
    <path d="M52 168 q96 44 196 2 q-18 42 -98 44 q-80 0 -98 -46Z" fill="#eaf6ff" opacity=".9"/>
    <path d="M66 190 q84 26 168 0 M78 204 q72 18 144 0" stroke="#7fb6d9" stroke-width="4" fill="none"/>
    ${starField(22, 220, 110, 4242)}
    <path d="M70 92 q30 -18 58 -8 M150 66 q34 -8 62 12" stroke="${a}" stroke-width="4" fill="none" opacity=".8"/>
    <path d="M104 206 q-16 34 -46 40 q10 -34 30 -52Z" fill="${h}"/>
    ${eyes(96, 96, 128, 11, a)}
    <path d="M52 158 q34 20 74 10" stroke="#0b3550" stroke-width="7" fill="none" stroke-linecap="round"/>${teeth(62, 164, 5, 10)}
    <path d="M150 44 q-4 -30 -28 -40 M168 46 q8 -28 34 -34" stroke="${a}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="118" cy="2" r="7" fill="${a}"/><circle cx="206" cy="10" r="7" fill="${a}"/>`,
  auditor: (h, a) => `
    <path d="M52 240 L84 108 L216 108 L248 240 Q150 214 52 240Z" fill="#1c2447"/>
    <path d="M84 108 L150 240 L216 108 L188 96 L150 190 L112 96Z" fill="${h}"/>
    <path d="M40 150 q-34 34 -22 78 M260 150 q34 34 22 78" stroke="#1c2447" stroke-width="26" fill="none" stroke-linecap="round"/>
    <circle cx="20" cy="234" r="17" fill="${h}"/><circle cx="280" cy="234" r="17" fill="${h}"/>
    <rect x="238" y="168" width="52" height="66" rx="6" fill="#f4e3b2" transform="rotate(10 264 201)"/>
    <path d="M248 188 h34 M248 204 h34 M248 220 h22" stroke="#8a6d2f" stroke-width="4" transform="rotate(10 264 201)"/>
    <ellipse cx="150" cy="74" rx="58" ry="62" fill="#e8dcc0"/>
    <path d="M92 62 q58 -46 116 0 l10 -34 q-68 -30 -136 0Z" fill="#141c38"/>
    <rect x="82" y="52" width="136" height="15" rx="7" fill="${h}"/>
    <circle cx="150" cy="30" r="15" fill="${a}"/><path d="M150 18 v-14 M136 24 l-12 -12 M164 24 l12 -12" stroke="${a}" stroke-width="5" stroke-linecap="round"/>
    ${eyes(124, 176, 76, 11, a)}
    <path d="M104 56 q18 -12 36 -2 M196 56 q-18 -12 -36 -2" stroke="#141c38" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M116 118 q34 22 68 0 q-8 26 -34 26 q-26 0 -34 -26Z" fill="#40162b"/>${teeth(128, 122, 5, 10)}
    <path d="M96 96 q-14 34 4 58 M204 96 q14 34 -4 58" stroke="#c9b98a" stroke-width="9" fill="none"/>
    <circle cx="150" cy="168" r="19" fill="${a}"/><path d="M150 154 v28 M138 168 h24" stroke="#5c1408" stroke-width="5"/>`,
};
export function enemySVG(enemy, cls = '') {
  const body = (BODIES[enemy.kind] || BODIES.eel)(enemy.hue, enemy.accent);
  return `<svg class="creature ${cls}" viewBox="0 0 300 262" role="img" aria-label="${esc(enemy.name)}">
    <defs><radialGradient id="halo-${enemy.id}"><stop offset="0" stop-color="${enemy.accent}" stop-opacity=".34"/><stop offset="1" stop-color="${enemy.accent}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="150" cy="128" r="138" fill="url(#halo-${enemy.id})"/>
    <ellipse cx="150" cy="248" rx="104" ry="13" fill="#02081a" opacity=".55"/>
    <ellipse cx="150" cy="244" rx="78" ry="8" fill="${enemy.hue}" opacity=".28"/>
    ${body}
  </svg>`;
}
export function captainSVG() {
  return `<svg class="captain-art" viewBox="0 0 320 300" role="img" aria-label="The lantern-barge captain">
    <ellipse cx="160" cy="282" rx="128" ry="13" fill="#02081a" opacity=".55"/>
    <ellipse cx="160" cy="276" rx="96" ry="8" fill="#ffd166" opacity=".22"/>
    <path d="M28 238 L292 238 L258 276 L66 276Z" fill="#5b3a24"/>
    <path d="M28 238 L292 238 L282 254 L42 254Z" fill="#8a5a33"/>
    <path d="M60 254 h200 M84 266 h156" stroke="#3d2716" stroke-width="5"/>
    <rect x="36" y="196" width="14" height="46" fill="#3d2716"/><rect x="268" y="196" width="14" height="46" fill="#3d2716"/>
    <ellipse cx="43" cy="188" rx="17" ry="22" fill="#ffd166"/><ellipse cx="43" cy="188" rx="32" ry="38" fill="#ffb703" opacity=".22"/>
    <ellipse cx="275" cy="188" rx="17" ry="22" fill="#ff9e5e"/><ellipse cx="275" cy="188" rx="32" ry="38" fill="#ff9e5e" opacity=".2"/>
    <path d="M112 238 L124 128 L196 128 L208 238Z" fill="#14586b"/>
    <path d="M124 128 L160 238 L196 128 L176 118 L160 196 L144 118Z" fill="#f4e3b2"/>
    <path d="M112 238 L124 128 L144 118 L140 238Z" fill="#0e4252"/>
    <rect x="118" y="196" width="84" height="15" fill="#7a4a1e"/><rect x="150" y="196" width="20" height="15" fill="#ffd166"/>
    <path d="M126 140 q-44 26 -58 74 M194 140 q40 20 62 58" stroke="#14586b" stroke-width="24" fill="none" stroke-linecap="round"/>
    <circle cx="66" cy="218" r="13" fill="#e8b48c"/><circle cx="260" cy="202" r="13" fill="#e8b48c"/>
    <path d="M260 202 L292 128" stroke="#8a5a33" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="296" cy="112" rx="19" ry="25" fill="#ffd166"/><ellipse cx="296" cy="112" rx="38" ry="44" fill="#ffb703" opacity=".26"/>
    <path d="M282 112 h28 M296 90 v44" stroke="#b3541e" stroke-width="3"/>
    <circle cx="160" cy="82" r="46" fill="#e8b48c"/>
    <path d="M114 74 q46 -40 92 0 l8 -30 q-54 -26 -108 0Z" fill="#1d3a6b"/>
    <rect x="104" y="62" width="112" height="16" rx="8" fill="#ffd166"/>
    <circle cx="160" cy="42" r="13" fill="#7ee0c3"/>
    <path d="M116 96 q-8 44 16 66 M204 96 q8 44 -16 66" stroke="#5b3a24" stroke-width="13" fill="none"/>
    ${eyes(142, 178, 82, 7, '#14586b')}
    <path d="M140 110 q20 14 40 0" stroke="#7a3b1e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M126 122 q34 18 68 0 l-6 22 q-28 12 -56 0Z" fill="#ff6b6b"/>
    <circle cx="126" cy="100" r="8" fill="#ff9e8a" opacity=".8"/><circle cx="194" cy="100" r="8" fill="#ff9e8a" opacity=".8"/>
  </svg>`;
}
// ---- card scenes: a little painting, not one lonely glyph ----
const SCENES = {
  hook:'<path d="M60 8 v44 q0 30 -28 30 q-24 0 -24 -22" stroke="#ffe9a8" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M8 60 l16 -4 l-8 14Z" fill="#ffe9a8"/><path d="M0 92 q30 -12 60 0 t60 0" stroke="#7ee0c3" stroke-width="6" fill="none"/>',
  shell:'<path d="M60 96 C18 78 14 30 60 14 C106 30 102 78 60 96Z" fill="#ffd6a5"/><path d="M60 96 V22 M60 96 L28 34 M60 96 L92 34 M60 96 L16 62 M60 96 L104 62" stroke="#b3541e" stroke-width="4"/><circle cx="60" cy="62" r="11" fill="#fff3c4"/>',
  ink:'<path d="M38 34 h44 l8 62 H30Z" fill="#2c1650"/><ellipse cx="60" cy="34" rx="22" ry="8" fill="#0d0a26"/><path d="M60 6 q14 20 0 30 q-14 -10 0 -30Z" fill="#7ee0c3"/><path d="M44 66 q16 -10 32 0" stroke="#c9a7ff" stroke-width="5" fill="none"/>',
  moon:'<path d="M78 8 a44 44 0 1 0 30 72 a36 36 0 1 1 -30 -72Z" fill="#fff3c4"/><circle cx="26" cy="22" r="4" fill="#fff"/><circle cx="104" cy="88" r="3" fill="#fff"/><path d="M92 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z" fill="#ffe66d"/><path d="M0 98 q30 -10 60 0 t60 0" stroke="#7ee0c3" stroke-width="5" fill="none"/>',
  wave:'<path d="M6 78 C26 30 78 22 96 52 C108 72 92 90 74 82 C58 75 64 54 80 56" stroke="#7ee0c3" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M0 98 q30 -10 60 0 t60 0" stroke="#3f7fbf" stroke-width="6" fill="none"/><circle cx="104" cy="30" r="5" fill="#caf0f8"/><circle cx="24" cy="24" r="4" fill="#caf0f8"/>',
  lantern:'<ellipse cx="60" cy="56" rx="34" ry="44" fill="#ffd166"/><ellipse cx="60" cy="56" rx="52" ry="58" fill="#ffb703" opacity=".25"/><path d="M26 56 h68 M60 12 v88 M38 24 q22 14 44 0 M38 88 q22 -14 44 0" stroke="#b3541e" stroke-width="4" fill="none"/><rect x="44" y="4" width="32" height="9" fill="#7a4a1e"/><rect x="44" y="99" width="32" height="9" fill="#7a4a1e"/>',
  flame:'<path d="M60 4 C84 34 98 52 92 78 C86 100 34 100 28 76 C24 58 38 46 46 30 C50 44 58 48 62 40 C66 28 62 14 60 4Z" fill="#ff8a3d"/><path d="M60 46 C74 62 78 74 70 88 C62 98 44 94 44 80 C44 68 54 58 60 46Z" fill="#ffd166"/>',
  feather:'<path d="M92 6 C48 18 24 58 26 100 C66 92 96 56 92 6Z" fill="#f4f1de"/><path d="M30 98 C50 64 70 36 90 12" stroke="#b8a888" stroke-width="5"/><path d="M44 76 h26 M56 54 h24 M68 34 h18" stroke="#cfc4a5" stroke-width="4"/>',
  anchor:'<circle cx="60" cy="18" r="11" fill="none" stroke="#dfe9f5" stroke-width="8"/><path d="M60 29 v62 M28 48 h64 M16 70 q4 30 44 30 q40 0 44 -30" stroke="#dfe9f5" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M16 70 l-6 -18 M16 70 l18 -8 M104 70 l6 -18 M104 70 l-18 -8" stroke="#dfe9f5" stroke-width="8" stroke-linecap="round"/>',
  bell:'<path d="M60 12 a36 36 0 0 1 36 36 c0 26 8 34 14 40 H10 c6 -6 14 -14 14 -40 a36 36 0 0 1 36 -36Z" fill="#ffd166"/><circle cx="60" cy="98" r="10" fill="#b3541e"/><path d="M34 40 q-8 24 2 42 M86 40 q8 24 -2 42" stroke="#fff3c4" stroke-width="5" fill="none"/>',
  quill:'<path d="M96 8 C56 16 30 48 26 92 L14 106 L30 100 C74 94 98 56 96 8Z" fill="#fff8e6"/><path d="M28 94 C48 60 70 34 92 14" stroke="#8a6d2f" stroke-width="4"/><path d="M10 108 q40 -8 80 0" stroke="#7ee0c3" stroke-width="5" fill="none"/>',
  star:'<path d="M60 4 L74 42 L114 44 L82 68 L94 106 L60 84 L26 106 L38 68 L6 44 L46 42Z" fill="#ffe66d"/><circle cx="18" cy="18" r="3" fill="#fff"/><circle cx="104" cy="20" r="4" fill="#fff"/><circle cx="98" cy="96" r="3" fill="#fff"/>',
  eel:'<path d="M8 84 C34 50 58 96 84 58 C96 40 112 44 114 30" stroke="#7ee0c3" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="108" cy="34" r="7" fill="#0a0f24"/><circle cx="108" cy="34" r="3.5" fill="#ffd166"/><path d="M40 52 l-8 -20 M66 66 l2 -22" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/>',
  coin:'<circle cx="60" cy="56" r="44" fill="#ffd166"/><circle cx="60" cy="56" r="34" fill="none" stroke="#b8860b" stroke-width="5"/><path d="M60 32 a24 24 0 1 0 14 40 a19 19 0 1 1 -14 -40Z" fill="#b8860b"/>',
  gate:'<path d="M18 106 V34 M102 106 V34 M8 34 h104" stroke="#8a5a33" stroke-width="11"/><path d="M34 106 V50 M60 106 V50 M86 106 V50" stroke="#5b3a24" stroke-width="8"/><path d="M0 96 q30 -14 60 0 t60 0" stroke="#7ee0c3" stroke-width="8" fill="none"/>',
  book:'<path d="M60 24 C44 10 20 10 8 16 V96 C20 90 44 90 60 104 C76 90 100 90 112 96 V16 C100 10 76 10 60 24Z" fill="#f4e3b2"/><path d="M60 24 v80" stroke="#b8860b" stroke-width="5"/><path d="M18 34 q18 -6 32 2 M18 52 q18 -6 32 2 M70 36 q14 -8 32 -2 M70 54 q14 -8 32 -2" stroke="#8a6d2f" stroke-width="4" fill="none"/>',
  reef:'<path d="M14 106 C20 66 44 54 60 76 C76 50 104 62 106 106Z" fill="#ff8a6b"/><path d="M34 106 q-4 -34 14 -46 M84 106 q2 -30 -12 -42" stroke="#ff6b6b" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="30" cy="34" r="5" fill="#caf0f8"/><circle cx="92" cy="26" r="4" fill="#caf0f8"/>',
  coat:'<path d="M42 14 L18 34 L34 52 L34 104 H86 L86 52 L102 34 L78 14 Q60 28 42 14Z" fill="#ffd166"/><path d="M60 28 v76 M34 76 h52" stroke="#b8860b" stroke-width="5"/>',
  mist:'<path d="M10 40 q26 -16 50 0 t50 0 M4 66 q28 -16 56 0 t56 0 M16 92 q24 -14 46 0 t44 0" stroke="#caf0f8" stroke-width="10" fill="none" stroke-linecap="round" opacity=".9"/>',
  dome:'<path d="M10 100 a50 50 0 0 1 100 0Z" fill="#caf0f8" opacity=".55"/><path d="M10 100 a50 50 0 0 1 100 0" stroke="#e8f6ff" stroke-width="6" fill="none"/><path d="M34 100 a34 34 0 0 1 52 -34 M86 100 a34 34 0 0 0 -8 -30" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/><rect x="4" y="100" width="112" height="8" fill="#8ecae6"/>',
  rain:'<ellipse cx="60" cy="34" rx="42" ry="24" fill="#a2d2ff"/><path d="M28 66 l-8 24 M56 66 l-8 24 M84 66 l-8 24 M100 60 l-8 22" stroke="#7ee0c3" stroke-width="7" stroke-linecap="round"/>',
  hour:'<path d="M30 8 h60 M30 104 h60 M38 8 q0 30 22 44 q22 -14 22 -44 M38 104 q0 -30 22 -44 q22 14 22 44" stroke="#dfe9f5" stroke-width="7" fill="none"/><path d="M44 26 h32 q-4 14 -16 20 q-12 -6 -16 -20Z" fill="#ffd166"/><path d="M46 96 h28 q-4 -12 -14 -16 q-10 4 -14 16Z" fill="#ffd166"/>',
};
const TYPE_BG = { Strike:['#4a1030','#8c2547'], Shelter:['#0b3550','#14586b'], Rite:['#2c1650','#5b2a86'], Power:['#4a3205','#8a6d1e'] };
export function cardArtSVG(card) {
  const [a, b] = TYPE_BG[card.type] || TYPE_BG.Rite;
  const scene = SCENES[card.art] || SCENES.star;
  return `<svg class="card-scene" viewBox="0 0 120 112" aria-hidden="true">
    <defs><linearGradient id="cg-${card.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>
    <rect width="120" height="112" fill="url(#cg-${card.id})"/>
    ${starField(14, 120, 70, card.id.length * 977 + 13)}
    <circle cx="98" cy="18" r="10" fill="#fff3c4" opacity=".9"/>
    <path d="M0 88 L22 66 L44 84 L66 60 L90 82 L120 64 L120 112 L0 112Z" fill="#0a1230" opacity=".55"/>
    ${scene}
    <path d="M0 104 q30 -9 60 0 t60 0" stroke="#7ee0c3" stroke-width="4" fill="none" opacity=".65"/>
  </svg>`;
}
