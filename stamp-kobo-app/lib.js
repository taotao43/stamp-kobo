// 絵の部品集 v2: キャラ × 画風 × 色 × 性格 × 小物 × ポーズ。CFG={sp,st,v,mood,acc,flip,custom} を先頭に付けてワーカーで動かす。
const HX = /^#[0-9a-f]{6}$/i, hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const gray = c => { const [r, g, b] = hx(c), v = Math.round(.35 * r + .5 * g + .15 * b).toString(16).padStart(2, '0'); return '#' + v + v + v; };
const V = CFG.v || 0, GE = CFG.g || {}; // GE: 1セットごとの作り分け(体形、耳、顔の配置、服、背景、色)
// 手づくりモード: CFG.h(種)ごとに「描いた人」を1人決める。目、頬、口、線の途切れ、色の癖が、その人なりにそろう
const H = CFG.h | 0, hr = k => rnd(H * 7.31 + k * 3.7), hp = (k, a) => a[Math.floor(hr(k) * a.length) % a.length];
const A = H ? { eye: hp(1, ['tiny', 'bead', 'tall', 'dash', 'uneven', 'bead', 'tiny']), cheek: hp(2, ['none', 'hatch', 'none', 'soft', 'dot']), smile: hp(3, ['w', 'flat', 'curve', 'side', 'curve']), gap: hr(4) < .7, warp: 1.5 + 1.5 * hr(5), lw: .72 + .42 * hr(6), spread: .86 + .3 * hr(7), drop: 3.5 * hr(8) - 1, reg: [2.2 * hr(9) - 1.1, 2 * hr(10) - .7], sat: .62 + .28 * hr(11), tone: hp(12, ['#d8b98a', '#c9c2b0', '#e0a98a', '#b9c3b2', '#d9c6a0', '#c2b4bd']), mixT: .1 + .12 * hr(13), stick: hr(14) < .34 && !['paper', 'felt', 'clay', 'flat'].includes(CFG.st), bx: .92 + .15 * hr(15), by: .93 + .12 * hr(16) } : null;
const H0 = curve; if (H) { const base = curve, W = q => [q[0] + A.warp * (Math.sin(q[1] * .052 + H) + .6 * Math.sin(q[0] * .083 + q[1] * .03 + H * 2.1)), q[1] + A.warp * .8 * (Math.sin(q[0] * .047 + H * 1.7) + .5 * Math.sin(q[1] * .09 - H))]; curve = (p, c, k) => base(p.map(W), c, k || (p.length > 14 ? 6 : 9)); }
// m: 塗り方 / tint: 色の変え方
const STYLE = {
  brush:  { ink: '#2b2724', w: 6.4, min: .5, wob: 1.3, m: 'cel' },
  pen:    { ink: '#2d3c72', w: 3.7, min: .7, wob: 1.6, m: 'hatch', tint: c => mix(c, '#ffffff', .22), twice: 1 },
  retro:  { ink: '#46291f', w: 4.8, min: .85, wob: .5, m: 'dots', shift: 1 },
  crayon: { ink: '#4a342a', w: 7.4, min: .5, wob: 3, m: 'scribble', own: .68, rough: 1 },
  wood:   { ink: '#1d1a18', w: 8.6, min: .7, wob: .8, m: 'carve' },
  paper:  { ink: '#40342e', w: 0, min: .8, wob: 0, m: 'paper' },
  water:  { ink: '#6b5548', w: 2.6, min: .4, wob: 2.4, m: 'wash', tint: c => mix(c, '#ffffff', .2) },
  pencil: { ink: '#5a4538', w: 3.2, min: .4, wob: 2.6, m: 'scribble', own: .55, twice: 1, fine: 1, tint: c => mix(c, '#ffffff', .12) },
  marker: { ink: '#222222', w: 5.4, min: .95, wob: .4, m: 'streak' },
  clay:   { ink: '#4b3a34', w: 0, min: .9, wob: 0, m: 'clay' },
  felt:   { ink: '#4a3a34', w: 0, min: .9, wob: 0, m: 'felt' },
  mono:   { ink: '#1c1c1c', w: 5, min: .5, wob: .8, m: 'dots', tint: c => mix(gray(c), '#ffffff', .55) },
  sumi:   { ink: '#33363a', w: 7, min: .3, wob: 2.2, m: 'wash', tint: c => mix(gray(c), '#e9e6df', .4) },
  stamp:  { ink: ['#b23a2c', '#2c4f7c', '#4d6b35'][V % 3], w: 5.6, min: .7, wob: 1.8, m: 'grain', tint: c => (hx(c)[0] * .35 + hx(c)[1] * .5 + hx(c)[2] * .15 < 130 ? mix(['#b23a2c', '#2c4f7c', '#4d6b35'][V % 3], '#fff6e6', .25) : '#fff6e6') },
  pop:    { ink: '#141414', w: 7.4, min: .6, wob: .4, m: 'dots', tint: c => sat(c, 1.45) },
  pastel: { ink: '#8a6f7c', w: 4.6, min: .85, wob: .5, m: 'cel', own: .4, tint: c => mix(c, '#fff4f7', .42) },
  pixel:  { ink: '#2a2430', w: 6.4, min: 1, wob: 0, m: 'cel' },
  stain:  { ink: '#26232b', w: 7.6, min: .95, wob: .2, m: 'glass', tint: c => sat(c, 1.3) },
  flat:   { ink: '#3b332f', w: 0, min: 1, wob: 0, m: 'flat' },
  doodle: { ink: '#2d2a2a', w: 3, min: .9, wob: 2.2, m: 'line', tint: c => mix(c, '#ffffff', .72) },
};
function sat(c, k) { const x = hx(c), a = (x[0] + x[1] + x[2]) / 3; return '#' + x.map(v => Math.max(0, Math.min(255, Math.round(a + (v - a) * k))).toString(16).padStart(2, '0')).join(''); }
function hue(c, dh, dl) { let [r, g, b] = hx(c).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + dh + 360) % 360; l = Math.max(.08, Math.min(.97, l + dl)); const k = (1 - Math.abs(2 * l - 1)) * s, x = k * (1 - Math.abs(h / 60 % 2 - 1)), q = l - k / 2, a = [[k, x, 0], [x, k, 0], [0, k, x], [0, x, k], [x, 0, k], [k, 0, x]][Math.floor(h / 60) % 6]; return '#' + a.map(v => Math.round((v + q) * 255).toString(16).padStart(2, '0')).join(''); }
// ---- 画風 v2 (CFG.q=2): 画風ごとに、色の数・線・塗り・目・手足をまるごと変える。前に作った作品は q がないので、前の絵のまま ----
const Q2 = CFG.q === 2, lum = c => { const [r, g, b] = hx(c); return .3 * r + .59 * g + .11 * b; };
const near = (c, pal) => { const x = hx(c); let b = pal[0], m = 1e9; for (const p of pal) { const y = hx(p), d = 2 * (x[0] - y[0]) ** 2 + 3 * (x[1] - y[1]) ** 2 + 2 * (x[2] - y[2]) ** 2; if (d < m) { m = d; b = p; } } return b; };
const sp2 = (c, pal, k) => mix(c, near(c, pal), k), warm = c => { const [r, g, b] = hx(c); return r - Math.max(g, b) > 45 && r > 150 && g < 190; };
const SI = ['#b52a22', '#23498c', '#2f6b4a', '#7a3b76'][(CFG.h | 0) % 4];
const STYLE2 = {
  brush:  { ink: '#1c1816', w: 8.4, min: .16, wob: 2.2, m: 'ink', eye: 'dash', cheek: 'dot', gap: 1, warp: 2.2, tint: c => mix(sat(c, 1.05), '#f1e4c8', .14) },
  pen:    { ink: '#2446b0', w: 2.9, min: .6, wob: 2, m: 'cross', eye: 'sketch', cheek: 'hatch', twice: 1, warp: 1.6, stick: 1, tint: c => warm(c) ? mix('#ffffff', '#dc3b34', .3 + .6 * (1 - lum(c) / 255)) : mix('#ffffff', '#2446b0', Math.min(.82, (1 - lum(c) / 255) * .95)) },
  retro:  { ink: '#173a5e', w: 4.2, min: .9, wob: .3, m: 'riso', eye: 'pie', cheek: 'soft', warp: .6, tint: c => near(c, ['#ee5a3a', '#f4b83f', '#2f9a94', '#173a5e', '#fbf0d8', '#f7ab8e', '#f4cf7e', '#8fc7bd']) },
  crayon: { ink: '#5a3a2c', w: 10.5, min: .5, wob: 3.4, m: 'wax', own: .34, eye: 'blob', cheek: 'scrub', warp: 3, tint: c => sat(c, 1.5) },
  wood:   { ink: '#15110e', w: 10, min: .72, wob: 1.5, m: 'block', eye: 'slit', cheek: 'none', warp: 1, tint: c => sp2(c, ['#274a80', '#b23b28', '#d8a03c', '#66844a', '#f1e5c8', '#8a6647', '#e39f86', '#34302e', '#82a6b6', '#c9ab7a'], .9) },
  paper:  { ink: '#2f2a33', w: 0, min: .9, wob: 0, m: 'cut', eye: 'cut', cheek: 'soft', warp: 0, facet: 1, tint: c => sat(c, 1.28) },
  water:  { ink: '#5a4b5e', w: 2.4, min: .4, wob: 2.6, m: 'wet', eye: 'bead', cheek: 'bleed', warp: 2.4, tint: c => mix(sat(c, 1.5), '#ffffff', .22) },
  pencil: { ink: '#54443c', w: 2.5, min: .3, wob: 2.8, m: 'lead', own: .42, twice: 1, eye: 'lash', cheek: 'hatch', warp: 1.8, tint: c => sat(c, 1.25) },
  marker: { ink: '#0f0f12', w: 6.4, min: .7, wob: .3, m: 'copic', eye: 'anime', cheek: 'soft', warp: .5, tint: c => sat(c, 1.45) },
  clay:   { ink: '#3d2a30', w: 0, min: .9, wob: 0, m: 'clay2', eye: 'gloss', cheek: 'soft', warp: 1, tint: c => mix(sat(c, 1.35), '#fff3e6', .1) },
  felt:   { ink: '#3f3038', w: 0, min: .9, wob: 0, m: 'wool', eye: 'button', cheek: 'soft', warp: .8, tint: c => mix(sat(c, .95), '#a08c7c', .1) },
  mono:   { ink: '#0a0a0a', w: 5.6, min: .22, wob: .6, m: 'tone', eye: 'manga', cheek: 'hatch', warp: .5, tint: c => { const l = lum(c); return l > 190 ? '#ffffff' : l > 140 ? '#c4c4c4' : l > 85 ? '#8e8e8e' : '#141414'; } },
  sumi:   { ink: '#26272b', w: 7.5, min: .1, wob: 2.6, m: 'bleed', eye: 'dash', cheek: 'red', gap: 1, warp: 2.6, tint: c => warm(c) ? mix('#c53a26', '#ffffff', .15) : mix('#ffffff', '#3b3d44', Math.min(.86, (1 - lum(c) / 255) * .8 + .06)) },
  stamp:  { ink: SI, w: 4.6, min: .8, wob: 2, m: 'cutout', eye: 'tiny', cheek: 'none', warp: 1.6, tint: c => lum(c) > 178 ? '#fff7e8' : SI },
  pop:    { ink: '#0a0a0c', w: 9.4, min: .5, wob: .3, m: 'benday', eye: 'comic', cheek: 'none', warp: .3, tint: c => sp2(sat(c, 1.5), ['#ffd21a', '#ea2f2c', '#1d7be0', '#ff8db0', '#34b04a', '#ffffff', '#1a1a20', '#ff962a', '#8b4fd2', '#ffc38a', '#a9712f'], .8) },
  pastel: { ink: '#a97fc0', w: 4, min: .85, wob: .3, m: 'dream', eye: 'sparkle', cheek: 'big', warp: .6, tint: c => mix(sp2(sat(c, 1.2), ['#ffb3d1', '#c9b6ff', '#aee6e0', '#ffe3a8', '#ffffff', '#b9dcff', '#ffc9b5', '#b98fd0'], .62), '#ffffff', .12) },
  pixel:  { ink: '#1a1430', w: 9, min: 1, wob: 0, m: 'bit', eye: 'block', cheek: 'soft', warp: 0, tint: c => sat(c, 1.4) },
  stain:  { ink: '#131118', w: 7.4, min: .95, wob: .2, m: 'pane', eye: 'almond', cheek: 'none', warp: .4, tint: c => { const d = sat(c, 2.1); return lum(d) > 225 ? '#fbf1d6' : d; } },
  flat:   { ink: '#26242e', w: 0, min: 1, wob: 0, m: 'solid', eye: 'tiny', cheek: 'soft', warp: 0, tint: c => sp2(sat(c, 1.35), ['#ffcf4a', '#ff7f5c', '#3f8ef0', '#22b59a', '#ffffff', '#2e2b3a', '#f5b7a6', '#b57b4f', '#f4e3cf', '#9aa3b2', '#f28fb0'], .6) },
  doodle: { ink: '#17171a', w: 3.3, min: .8, wob: 2.6, m: 'scrib', eye: 'pin', cheek: 'none', twice: 0, warp: 3.4, stick: 1, tint: c => lum(c) < 70 ? '#3a3a40' : warm(c) && sat(c, 1) && lum(c) < 150 ? '#f0705f' : '#ffffff' },
};
if (Q2 && H) { const D = STYLE2[CFG.st] || STYLE2.brush; Object.assign(A, { sat: 1, mixT: 0, warp: D.warp * (.8 + .4 * hr(5)), stick: !!D.stick, gap: !!D.gap, cheek: 'q', lw: .9 + .22 * hr(6), reg: [0, 0], smile: { wood: 'flat', flat: 'curve', doodle: 'side', pop: 'side', mono: 'w', marker: 'w', pastel: 'w', stamp: 'curve', clay: 'curve', brush: 'curve', sumi: 'curve' }[CFG.st] || A.smile }); }
const SOLID = Q2 && CFG.st === 'stamp'; // はんこ: 体が濃い色なら、線と顔は白く彫る
const STY = Q2 ? { ...(STYLE2[CFG.st] || STYLE2.brush) } : STYLE[CFG.st] || STYLE.brush, T0 = STY.tint || (c => c), T = Q2 ? T0 : H ? c => T0(mix(sat(c, A.sat), A.tone, A.mixT)) : T0; if (H) STY.w *= A.lw;
let INK = STY.ink; const PRP = [['#d2452a', '#e8a92f', '#3f78ad', '#ef9f98', '#6f9a48'], ['#e0705f', '#f0c25e', '#6fa3cf', '#f2b1b8', '#8fb86a'], ['#b63a3a', '#c98b2b', '#2f5f86', '#d98089', '#55803f'], ['#ea5a6e', '#f6bd3c', '#4fa9d8', '#f79cb6', '#66b58b'], ['#b8573a', '#cf9b4a', '#5b7f8f', '#dda08f', '#86915a']][GE.pr | 0] || [], [RED, GOLD, BLUE, PINK, GREEN] = PRP.map(T), WHITE = '#fffdf8', BROWN = T('#8a5a3a');
let uid = 0;
const box = p => { const X = p.map(q => q[0]), Y = p.map(q => q[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y); return { a, b, c, d, x: (a + b) / 2, y: (c + d) / 2, w: b - a, h: d - c }; };
function paint(pts, col0, { seed = 1, lw = 1, shade = 1, gloss = 0, inner = '' } = {}) {
  if (Q2) return paint2(pts, col0, { seed, lw, shade, gloss, inner });
  const id = 'c' + (uid++), d = 'M' + P(curve(pts, true)) + 'Z', B = box(pts), M = STY.m, big = Math.min(B.w, B.h) > 22, sh = big && shade, col = T(col0);
  const clip = s => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
  const gl = !H && gloss && !['line', 'grain', 'felt', 'wash'].includes(M) ? `<ellipse cx="${B.x - B.w * .2}" cy="${B.c + B.h * .15}" rx="${B.w * .15}" ry="${B.h * .06}" fill="#fff" opacity="${M === 'flat' ? .35 : .75}" transform="rotate(-22 ${B.x - B.w * .2} ${B.c + B.h * .15})"/>` : '';
  const ink = STY.own ? mix(col, '#3b2418', STY.own) : INK, W = STY.w * lw;
  // 人の線は、閉じきらない所や重なる所がある
  const open = () => { const c = curve(pts, true, 5), n = c.length, a = Math.floor(rnd(seed + H) * n), m = Math.round(n * (big ? .965 : 1.02)), o = []; for (let i = 0; i <= m; i += big ? 4 : 3) o.push(c[(a + i) % n]); const K = curve; curve = H0; const z = brush(o, { w: W * (STY.rough ? .8 : 1) * 1.06, color: ink, seed, wob: STY.wob, min: STY.min }); curve = K; return z; };
  const edge = !W ? '' : (H && A.gap && Math.max(B.w, B.h) > 16 ? open() : brush(pts, { w: W * (STY.rough ? .8 : 1), color: ink, closed: true, seed, wob: STY.wob, min: STY.min }))
    + (STY.twice ? brush(pts, { w: W * .5, color: ink, closed: true, seed: seed + 50, wob: 3.4, min: .5 }) : '') + (STY.rough ? '<g opacity=".55">' + brush(pts, { w: W * .5, color: ink, closed: true, seed: seed + 9, wob: 6, min: .3 }) + '</g>' : '');
  const low = (c, o = 1) => `<g opacity="${o}"><path d="${d}" fill="${c}"/><ellipse cx="${B.x - B.w * .05}" cy="${B.y - B.h * .13}" rx="${B.w * .55}" ry="${B.h * .55}" fill="${col}"/></g>`;
  let h = '';
  if (M === 'paper' || M === 'felt' || M === 'clay' || M === 'flat') {
    const e = mix(col, '#4a3a30', .5);
    if (M === 'flat') return `<path d="${d}" fill="${col}"/>` + clip((sh ? low(mix(col, '#5b5470', .13)) : '') + inner + gl) + `<path d="${d}" fill="none" stroke="${mix(col, '#4a3a40', .2)}" stroke-width="1.4"/>`;
    if (M === 'clay') return `<radialGradient id="g${id}" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="${mix(col, '#ffffff', .42)}"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="${mix(col, '#4a2f4a', .36)}"/></radialGradient><path d="${d}" fill="#2a1c24" opacity=".22" transform="translate(1.4 2.6)"/><path d="${d}" fill="url(#g${id})"/>` + clip(inner + `<path d="${d}" fill="none" stroke="${mix(col, '#3a2434', .5)}" stroke-width="2.6" opacity=".45"/>` + (big ? `<ellipse cx="${B.x + B.w * .12}" cy="${B.d}" rx="${B.w * .5}" ry="${B.h * .17}" fill="#3a2434" opacity=".13"/>` : '') + gl);
    if (M === 'felt') { const c = mix(col, '#7a6a5a', .08); if (sh) for (let i = 0; i < 46; i++) { const x = B.a + B.w * rnd(seed + i), y = B.c + B.h * rnd(seed + i + 90); h += `<path d="M${x} ${y}l${3 * rnd(i) - 1.5} ${3 * rnd(i + 5) - 1.5}" stroke="${i % 2 ? '#fff' : '#3a2a20'}" stroke-width=".9" opacity=".3"/>`; }
      return `<path d="${d}" fill="#2a1c14" opacity=".28" transform="translate(1.2 2.4)"/><path d="${d}" fill="${c}"/>` + clip(inner + h + `<path d="${d}" fill="none" stroke="${e}" stroke-width="2.4" opacity=".7"/>`) + (big ? `<g transform="translate(${B.x} ${B.y}) scale(${1 - 9 / B.w} ${1 - 9 / B.h}) translate(${-B.x} ${-B.y})"><path d="${d}" fill="none" stroke="${mix(col, '#ffffff', .6)}" stroke-width="2" stroke-dasharray="5.5 4" stroke-linecap="round"/></g>` : ''); }
    return `<path d="${d}" fill="#2a1c14" opacity=".3" transform="translate(1.8 3.2)"/><path d="${d}" fill="${col}"/>` + clip(inner + `<path d="${d}" fill="none" stroke="#fff" stroke-width="3.4" opacity=".55" transform="translate(.8 1.4)"/><path d="${d}" fill="none" stroke="${e}" stroke-width="2.6" opacity=".75"/>`);
  }
  if (M === 'hatch' && sh) { for (let i = 0; i < 16; i++) { const x = B.a + B.w * (.02 + i * .075); h += brush([[x, B.d + 2], [x + B.h * .2, B.d - B.h * (.15 + .13 * rnd(seed + i))]], { w: 1.7, color: ink, seed: seed + i }); } h = `<g opacity=".5">${h}</g>`; }
  if (M === 'dots' && sh) { for (let y = 0; y < 9; y++) for (let x = 0; x < 26; x++) { const X = B.a + x * 4.6 + (y % 2) * 2.3, Y = B.d - y * 3.9; if (X < B.b + 3) h += `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${(1.75 - y * .17).toFixed(2)}"/>`; } h = `<g fill="${CFG.st === 'mono' ? '#555' : mix(col, CFG.st === 'pop' ? '#101040' : '#7a2f1c', .5)}">${h}</g>`; }
  if (M === 'scribble' && big) { const c1 = mix(col, '#ffffff', .45), c2 = mix(col, '#5b3a4a', .3), n = Math.max(3, Math.round(B.h / (STY.fine ? 4 : 6.5))); for (let i = 0; i < n; i++) { const y = B.c + (i + .5) * B.h / n; h += '<g opacity=".5">' + brush([[B.a - 2, y + (STY.fine ? 9 : 4)], [B.x, y - 2 + 3 * rnd(seed + i)], [B.b + 2, y - (STY.fine ? 11 : 5)]], { w: STY.fine ? 2.2 : 3.6, color: i > n * .62 ? c2 : c1, seed: seed + i, wob: 3, min: .3 }) + '</g>'; } }
  if (M === 'carve' && sh) { for (let i = 0; i < 9; i++) { const y = B.d - 3 - i * B.h * .062, a = B.b - B.w * (.42 - i * .026); h += brush([[a, y + 2], [(a + B.b) / 2, y], [B.b + 2, y - 3]], { w: 2.5, color: ink, seed: seed + i, min: .4 }); } h = `<g opacity=".8">${h}</g>`; }
  if (M === 'streak' && big) { for (let i = 0; i < 7; i++) { const x = B.a + B.w * i / 6; h += `<path d="M${x} ${B.c - 4}L${x - B.w * .16} ${B.d + 4}" stroke="${i % 2 ? '#fff' : mix(col, '#40304a', .5)}" stroke-width="${B.w * .09}" opacity=".16"/>`; } }
  if (M === 'grain' && sh) { for (let i = 0; i < 30; i++) h += `<circle cx="${B.a + B.w * rnd(seed + i)}" cy="${B.c + B.h * rnd(seed + i + 70)}" r="${.6 + rnd(i) * .9}" fill="${ink}" opacity=".45"/>`; }
  if (M === 'wash' && big) h = `<radialGradient id="g${id}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${mix(col, '#40304a', .5)}" stop-opacity=".5"/></radialGradient><path d="${d}" fill="url(#g${id})"/>` + [0, 1, 2, 3].map(i => `<ellipse cx="${B.a + B.w * rnd(seed + i * 3)}" cy="${B.c + B.h * rnd(seed + i * 5 + 2)}" rx="${B.w * .2}" ry="${B.h * .13}" fill="${i % 2 ? '#fff' : mix(col, '#40304a', .4)}" opacity=".17"/>`).join('') + `<path d="${d}" fill="none" stroke="${mix(col, '#40304a', .5)}" stroke-width="3.6" opacity=".35"/>`;
  if (M === 'glass' && big) h = [[0, 0, .5, .45, '#fff', .28], [.5, 0, 1, .4, '#fff', .1], [0, .5, .45, 1, '#201040', .12], [.5, .55, 1, 1, '#201040', .24]].map(([a, b, c, e, f, o]) => `<path d="M${B.a + B.w * a} ${B.c + B.h * b}L${B.a + B.w * c} ${B.c + B.h * b}L${B.a + B.w * (c - .1)} ${B.c + B.h * e}L${B.a + B.w * a} ${B.c + B.h * e}Z" fill="${f}" opacity="${o}"/>`).join('');
  const cel = M === 'cel' && sh ? low(mix(col, '#5b5470', .24)) : '';
  const body = fill(pts, col) + clip(cel + (M === 'cel' || M === 'glass' || M === 'streak' || M === 'wash' ? (M === 'cel' ? '' : h) + inner + gl : inner + h + gl));
  if (H && !STY.shift && big && W) return fill(pts, mix(col, '#fffaf0', .82)) + `<g transform="translate(${A.reg[0]} ${A.reg[1]})">${body}</g>` + edge;
  return (STY.shift ? fill(pts, '#fff8e8') + `<g transform="translate(1.8 1.5)">${body}</g>` : body) + edge;
}
// 画風 v2 の塗り
function paint2(pts, col0, { seed, lw, shade, gloss, inner }) {
  const m = STY.m, K = curve; if (STY.facet) curve = (p, c) => { const q = K(p, c, 4), o = []; for (let i = 0; i < q.length; i += p.length > 20 ? 4 : 3) o.push(q[i]); return o; };
  const id = 'd' + (uid++), C0 = curve(pts, true), d = 'M' + P(C0) + 'Z', B = box(pts), col = T(col0), big = Math.min(B.w, B.h) > 22, sh = big && shade, mid = Math.min(B.w, B.h) > 12, W = STY.w * lw * (big ? 1 : .86), ink = STY.own ? CFG.st === 'crayon' && lum(col) > 196 ? ['#e0703c', '#3f84c8', '#8a5a3a', '#d8568a'][(H + (H >> 3)) % 4] : mix(mix(sat(col, 1.2), '#2c1a12', STY.own), '#2c1a12', lum(col) > 205 ? .3 : 0) : INK;
  const path = (f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, rim = (c, w, o = 1, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linejoin="round" ${x}/>`, clip = x => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${x}</g>`, dk = (k, c = '#2b1a45') => mix(col, c, k), lt = k => mix(col, '#ffffff', k);
  const open = (w, part, sd = seed) => { const c = K === curve ? curve(pts, true, 5) : C0, n = c.length, a = Math.floor(rnd(sd + H) * n), L = Math.round(n * part), o = [], e = Math.max(1, Math.min(big ? 4 : 2, Math.floor(L / 3))); for (let i = 0; i <= Math.max(3, L); i += e) o.push(c[(a + i) % n]); const q = curve; curve = H0; const z = brush(o, { w, color: ink, seed: sd, wob: STY.wob, min: STY.min }); curve = q; return z; };
  const edge = (w = W) => w ? brush(pts, { w, color: ink, closed: true, seed, wob: STY.wob, min: STY.min }) + (STY.twice && mid ? brush(pts, { w: w * .55, color: ink, closed: true, seed: seed + 50, wob: 4.4, min: .4 }) : '') : '';
  const moon = (c, o = 1, sx = -.1, sy = -.14) => `<path fill-rule="evenodd" opacity="${o}" fill="${c}" d="M${B.a - 20} ${B.c - 20}H${B.b + 20}V${B.d + 20}H${B.a - 20}Z${d.replace(/Z$/, 'Z')}" transform="translate(${B.w * sx} ${B.h * sy})"/>`;
  const dots = (c, step, r0, from) => { let h = ''; for (let y = 0; B.d - y * step * .87 > B.c + B.h * from; y++) for (let x = -1; x * step < B.w + step; x++) { const k = 1 - y * step * .87 / (B.h * (1 - from)), rr = r0 * Math.sqrt(Math.max(.04, k)); h += `<circle cx="${(B.a + x * step + (y % 2) * step / 2).toFixed(1)}" cy="${(B.d - y * step * .87).toFixed(1)}" r="${rr.toFixed(2)}"/>`; } return `<g fill="${c}">${h}</g>`; };
  let g = '';
  if (m === 'ink') g = path('#fffaf0') + clip(`<g transform="translate(${big ? 4 : 1.5} ${big ? 5 : 1.5})">` + fill(pts.map(([x, y], i) => [B.x + (x - B.x) * (.97 - .1 * rnd(seed + i * 3)), B.y + (y - B.y) * (.97 - .1 * rnd(seed + i * 5))]), col) + '</g>' + (big ? `<ellipse cx="${B.x + B.w * .2}" cy="${B.d - B.h * .12}" rx="${B.w * .42}" ry="${B.h * .2}" fill="${dk(.4, '#1c1816')}" opacity=".28"/>` : '') + inner) + open(W * 1.15, big ? .93 : .98) + (big ? open(W * .6, .32, seed + 7) : '');
  else if (m === 'cross') { const t = 1 - lum(col0) / 255, n = t > .62 ? 3 : t > .32 ? 2 : t > .1 ? 1 : 0, red = warm(col0) ? '#dc3b34' : ink, hat = (a, gap, w) => { const R = Math.hypot(B.w, B.h) / 2 + 4; let h = ''; for (let q = -R, i = 0; q < R; q += gap * (.8 + .4 * rnd(seed + i)), i++) { const j = 2.5 * (rnd(seed + i * 7) - .5); h += `M${(-R).toFixed(1)} ${(q + j).toFixed(1)}L${R.toFixed(1)} ${(q - j).toFixed(1)}`; } return `<path transform="translate(${B.x} ${B.y}) rotate(${a})" d="${h}" stroke="${red}" stroke-width="${w}" fill="none" opacity=".8"/>`; }; g = path('#ffffff') + clip((n ? hat(-52, n > 2 ? 2.7 : 4.4, 1.15) : '') + (n > 1 ? hat(38, n > 2 ? 3 : 6, 1) : '') + (n > 2 ? hat(-8, 3.6, 1) : '') + (sh ? `<g>${`<clipPath id="s${id}"><path fill-rule="evenodd" clip-rule="evenodd" d="M${B.a - 30} ${B.c - 30}H${B.b + 30}V${B.d + 30}H${B.a - 30}Z${d}" transform="translate(${-B.w * .14} ${-B.h * .12})"/></clipPath>`}<g clip-path="url(#s${id})">${hat(-20, 3.4, 1.1)}</g></g>` : '') + inner) + edge(); }
  else if (m === 'riso') g = path('#fbf0d8') + `<g transform="translate(${-2.6 * lw} ${-1.8 * lw})">` + path(col) + clip((sh ? dots(col === '#173a5e' ? '#2f9a94' : mix(col, '#173a5e', .62), 5.6, 2.9, .45) : '') + inner) + '</g>' + edge();
  else if (m === 'wax') { const n = big ? 11 : mid ? 4 : 0; let h = ''; for (let i = 0; i < n; i++) { const y = B.c + (i + .5) * B.h / n; h += brush([[B.a - 3, y + B.h * .09 + 4 * rnd(seed + i)], [B.x, y + 3 * rnd(seed + i + 4)], [B.b + 3, y - B.h * .09]], { w: B.h / n * (1 + .5 * rnd(seed + i)), color: i % 3 === 0 ? lt(.3) : i > n * .6 ? dk(.24, '#7a2a10') : col, seed: seed + i, wob: 5, min: .55 }); } g = path(lt(.16)) + clip(h + inner) + edge() + (big ? '<g opacity=".7">' + brush(pts, { w: W * .45, color: ink, closed: true, seed: seed + 9, wob: 9, min: .3 }) + '</g>' : ''); }
  else if (m === 'block') g = path(col) + clip((sh ? `<linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".42" stop-color="${mix(col, '#274a80', .7)}" stop-opacity="0"/><stop offset="1" stop-color="${mix(col, '#1a2c50', .62)}" stop-opacity=".95"/></linearGradient>${path(`url(#b${id})`)}` : '') + inner) + edge();
  else if (m === 'cut') g = `<g opacity=".16" transform="translate(${big ? 4.6 : 2.6} ${big ? 7 : 4})">${path('#1d1230')}</g><g opacity=".3" transform="translate(${big ? 2.2 : 1.4} ${big ? 3.4 : 2.2})">${path('#1d1230')}</g>` + path(col) + clip((sh ? `<path d="M${B.a - 5} ${B.y + B.h * .22}L${B.b + 5} ${B.y - B.h * .05}V${B.d + 9}H${B.a - 5}Z" fill="${dk(.18)}" opacity=".75"/><path d="M${B.a - 5} ${B.y + B.h * .22}L${B.b + 5} ${B.y - B.h * .05}" stroke="#fff" stroke-width="1.5" opacity=".6"/>` : '') + inner + rim('#ffffff', 2.8, .7, 'transform="translate(1.100 1.300)"'));
  else if (m === 'wet') g = path(lt(.45)) + clip(`<radialGradient id="w${id}" cx="${(.3 + .3 * rnd(seed)).toFixed(2)}" cy=".25" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="${col}" stop-opacity=".55"/><stop offset="1" stop-color="${sat(dk(.16, '#3a3a90'), 1.3)}" stop-opacity=".95"/></radialGradient>${path(`url(#w${id})`)}` + (big ? [0, 1, 2, 3, 4].map(i => `<ellipse cx="${B.a + B.w * rnd(seed + i * 3)}" cy="${B.c + B.h * (.35 + .65 * rnd(seed + i * 5 + 2))}" rx="${B.w * (.12 + .16 * rnd(seed + i))}" ry="${B.h * .13}" fill="${i % 2 ? '#ffffff' : hue(col, i ? 28 : -24, -.06)}" opacity=".34"/>`).join('') : '') + inner + rim(sat(dk(.3, '#2a2a70'), 1.3), 3.4, .6));
  else if (m === 'lead') { const n = Math.round((B.w + B.h) / 3.1); let h1 = '', h2 = ''; if (mid) for (let i = 0; i < n; i++) { const x = B.a - B.h * .6 + i * 3.1 + 1.6 * rnd(seed + i), j = B.h * (.1 * rnd(seed + i + 50)); h1 += `M${x.toFixed(1)} ${(B.d + 3 - j).toFixed(1)}L${(x + B.h * .62).toFixed(1)} ${(B.c - 3 + j).toFixed(1)}`; if (i % 2 && x > B.x - B.h * .6) h2 += `M${(x + 1).toFixed(1)} ${(B.d + 3).toFixed(1)}L${(x + B.h * .36).toFixed(1)} ${(B.y + B.h * .1).toFixed(1)}`; } g = path(mid ? mix(col, '#ffffff', .62) : lt(.15)) + clip(`<path d="${h1}" stroke="${col}" stroke-width="2.300" fill="none"/>` + (sh ? `<path d="${h2}" stroke="${dk(.38, '#4a2b60')}" stroke-width="2" fill="none" opacity=".75"/>` : '') + inner) + edge(); }
  else if (m === 'copic') g = path(col) + clip((sh ? moon(hue(dk(.12), lum(col) > 200 ? 0 : 12, -.09), 1) + moon(dk(.34), .55, -.045, -.06) : '') + (big ? [0, 1, 2].map(i => `<path d="M${B.a + B.w * (.18 + i * .2)} ${B.c - 5}L${B.a + B.w * (.06 + i * .2)} ${B.d + 5}" stroke="#fff" stroke-width="${B.w * (.09 - i * .02)}" opacity=".17"/>`).join('') : '') + inner + (gloss || big && shade ? `<ellipse cx="${B.x - B.w * .24}" cy="${B.c + B.h * .15}" rx="${B.w * .12}" ry="${B.h * .055}" fill="#fff" opacity=".95" transform="rotate(-28 ${B.x - B.w * .24} ${B.c + B.h * .15})"/><circle cx="${B.x - B.w * .38}" cy="${B.c + B.h * .28}" r="${B.w * .022}" fill="#fff"/>` : '')) + edge();
  else if (m === 'clay2') g = `<g opacity=".28" transform="translate(1.6 ${big ? 4 : 2.6})">${path('#3a1a2c')}</g><radialGradient id="g${id}" cx=".36" cy=".24" r=".92"><stop offset="0" stop-color="${lt(.5)}"/><stop offset=".34" stop-color="${lt(.1)}"/><stop offset=".72" stop-color="${dk(.16, '#7a2a4a')}"/><stop offset="1" stop-color="${dk(.5, '#4a1a3a')}"/></radialGradient>${path(`url(#g${id})`)}` + clip(`<g opacity=".93">${inner}</g>` + (big ? `<ellipse cx="${B.x + B.w * .1}" cy="${B.d + B.h * .02}" rx="${B.w * .46}" ry="${B.h * .2}" fill="#4a1a3a" opacity=".2"/>` : '') + rim('#ffffff', 2.4, .35, 'transform="translate(1.500 2)"') + rim(dk(.6, '#3a1028'), 2, .35, 'transform="translate(-1 -1.500)"') + (mid ? `<ellipse cx="${B.x - B.w * .2}" cy="${B.c + B.h * .17}" rx="${B.w * .17}" ry="${B.h * .075}" fill="#fff" opacity=".8" transform="rotate(-24 ${B.x - B.w * .2} ${B.c + B.h * .17})"/><circle cx="${B.x + B.w * .02}" cy="${B.c + B.h * .11}" r="${Math.min(2.2, B.w * .03)}" fill="#fff" opacity=".85"/>` : ''));
  else if (m === 'wool') g = `<g opacity=".34" transform="translate(1.8 3.6)">${path('#20120c')}</g>` + path(col) + clip((sh ? moon(dk(.3, '#2a1a20'), .5, -.07, -.1) : '') + inner + rim(dk(.34, '#2a1a20'), 2.2, .6)) + (mid ? `<g transform="translate(${B.x} ${B.y}) scale(${1 - 10 / B.w} ${1 - 10 / B.h}) translate(${-B.x} ${-B.y})"><path d="${d}" fill="none" stroke="${lum(col) > 165 ? dk(.55, '#6a3a30') : lt(.78)}" stroke-width="${big ? 2.7 : 2}" stroke-dasharray="${big ? '7 4.500' : '4 3'}" stroke-linecap="round"/></g>` : '');
  else if (m === 'tone') g = path(col) + clip((sh ? moon(lum(col) > 200 ? '#bdbdbd' : lum(col) > 100 ? '#6a6a6a' : '#141414', 1, -.13, -.16) : '') + inner) + edge() + (sh && lum(col) < 60 ? `<path d="M${B.a + B.w * .2} ${B.c + B.h * .2}q${B.w * .1} ${-B.h * .12} ${B.w * .28} ${-B.h * .13}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>` : '');
  else if (m === 'bleed') g = path('#ffffff') + clip(`<radialGradient id="w${id}" cx=".34" cy=".24" r=".95"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${mix(col, '#ffffff', .55)}"/><stop offset="1" stop-color="${mix(col, '#26272b', .5)}"/></radialGradient>${path(`url(#w${id})`)}` + (big ? [0, 1, 2].map(i => `<ellipse cx="${B.a + B.w * (.15 + .8 * rnd(seed + i * 3))}" cy="${B.d - B.h * .25 * rnd(seed + i)}" rx="${B.w * .26}" ry="${B.h * .2}" fill="#26272b" opacity=".2"/>`).join('') : '') + inner) + open(W * (big ? 1.15 : .9), big ? .44 : .62) + (big ? open(W * .7, .2, seed + 21) : '');
  else if (m === 'cutout') { const solid = col === SI; g = path(col) + clip((solid && sh ? [0, 1, 2, 3].map(i => brush([[B.b - B.w * (.34 - i * .06), B.d - 5 - i * 8], [B.b + 3, B.d - 13 - i * 8]], { w: 2.6, color: '#fff7e8', seed: seed + i, min: .3 })).join('') : !solid && sh ? [0, 1, 2, 3, 4].map(i => brush([[B.b - B.w * (.36 - i * .05), B.d - 4 - i * 6], [B.b + 3, B.d - 12 - i * 6]], { w: 2.4, color: SI, seed: seed + i, min: .3 })).join('') : '') + inner) + (solid ? brush(pts, { w: W, color: '#fff7e8', closed: true, seed, wob: STY.wob, min: .7 }) : brush(pts, { w: W * 1.1, color: SI, closed: true, seed, wob: STY.wob, min: .7 })); }
  else if (m === 'benday') g = path(col) + clip((sh ? dots(lum(col) > 235 ? '#8fd0ff' : lum(col) < 60 ? '#3a4cc0' : hue(dk(.24, '#c01030'), 0, -.06), 7.4, 3.5, .3) + moon('#0a0a0c', .92, -.05, -.055) : '') + inner + (sh ? `<path d="M${B.a + B.w * .15} ${B.c + B.h * .36}q${B.w * .03} ${-B.h * .18} ${B.w * .2} ${-B.h * .24}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>` : '')) + edge();
  else if (m === 'dream') g = `<linearGradient id="p${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${lt(.45)}"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="${mix(col, rnd(seed + H) < .5 ? '#c3a8ff' : '#9fe0ea', .6)}"/></linearGradient>${path(`url(#p${id})`)}` + clip((sh ? [[.16, .74, .9], [.84, .3, .7], [.76, .84, 1]].map(([x, y, k]) => `<path transform="translate(${B.a + B.w * x} ${B.c + B.h * y}) scale(${k})" d="M0 -6Q.8 -.8 6 0Q.8 .8 0 6Q-.8 .8 -6 0Q-.8 -.8 0 -6Z" fill="#fff"/>`).join('') : '') + inner + rim('#ffffff', 5, .55)) + edge();
  else if (m === 'bit') g = path(col) + clip((sh ? moon(dk(.34), 1, -.1, -.13) + `<rect x="${B.a + B.w * .2}" y="${B.c + B.h * .12}" width="${B.w * .14}" height="5" fill="#fff"/>` : '') + inner) + edge();
  else if (m === 'pane') { let h = '', l = ''; if (big) { const cx = B.x + B.w * .08 * (rnd(seed) - .5), cy = B.y + B.h * .08, n = sh ? 9 : 5; for (let i = 0; i < n; i++) { const a = (i + .5 * rnd(seed + i)) / n * PI2, b = (i + 1 + .5 * rnd(seed + (i + 1) % n)) / n * PI2, R = B.w + B.h, t = rnd(seed + i * 11); h += `<path d="M${cx} ${cy}L${cx + R * C(a)} ${cy + R * S(a)}L${cx + R * C(b)} ${cy + R * S(b)}Z" fill="${hue(sat(lum(col) > 190 ? near(hue('#e8b04a', 360 * t, 0), ['#ffd86b', '#ffe9a8', '#bfe3f5', '#f9c0b0', '#d3efbf', '#fff6dc']) : t < .5 ? lt(.4 * t) : dk(.34 * t, '#2a0a50'), 1.35), lum(col) > 190 ? 0 : 90 * (t - .5), 0)}"/>`; l += `M${cx + B.w * .31 * C(a)} ${cy + B.h * .31 * S(a)}L${cx + R * C(a)} ${cy + R * S(a)}`; } h += `<radialGradient id="l${id}" cx=".4" cy=".34" r=".62"><stop offset="0" stop-color="#fffbe0" stop-opacity=".72"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></radialGradient>${path(`url(#l${id})`)}`; } g = path(col) + clip(h + inner + (l ? `<path d="${l}" stroke="${ink}" stroke-width="3" fill="none"/>` : '')) + edge(); }
  else if (m === 'solid') g = path(col) + clip(inner);
  else { const z = sat(col0, 1.5), full = lum(col0) < 236 || !big; let h = ''; if (sh && full) { const n = 9, a = []; for (let i = 0; i < n * 2; i++) a.push([B.a + B.w * (i % 2 ? .92 : .1) + 9 * rnd(seed + i), B.c + B.h * (.14 + .8 * i / n / 2)]); h = `<g transform="translate(7 5)">` + brush(a, { w: 5.4, color: z, seed, wob: 2, min: .6 }) + '</g>'; } g = path(big || col !== '#ffffff' ? col : '#ffffff') + (sh ? `<g opacity=".8">${h}</g>` : mid && full ? clip(`<path d="M${B.a} ${B.d}L${B.b} ${B.c}M${B.a + 6} ${B.d + 2}L${B.b + 6} ${B.c + 2}" stroke="${z}" stroke-width="3" opacity=".7"/>`) : '') + clip(inner) + edge() + (big ? '<g opacity=".8">' + open(W * .8, .3, seed + 5) + '</g>' : ''); }
  curve = K; return g;
}
// 画風 v2 の目。X,Y=位置 s=左右 c=色
function eye2(X, Y, s, c, lite) { const k = STY.eye, w = lite ? '#1b1620' : '#ffffff', O = (x, y, a, b, f, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" transform="rotate(${r} ${x} ${y})"/>`;
  if (lite && ['anime', 'gloss', 'manga', 'sparkle', 'pie'].includes(k)) return O(X, Y, 10.6, 12.6, '#fffdf8') + eye2(X, Y, s, '#1b1620', 0);
  if (k === 'dash') return brush([[X - s, Y - 7], [X + .6 * s, Y], [X, Y + 6]], { w: 7, color: c, seed: 5 + s, min: .6 });
  if (k === 'sketch') return `<ellipse cx="${X}" cy="${Y}" rx="5.600" ry="7" fill="#fff" stroke="${c}" stroke-width="1.800"/>` + O(X + 1, Y + 1.4, 3.2, 4.2, c) + O(X + 2.2, Y - .6, 1.1, 1.3, '#fff');
  if (k === 'pie') return O(X, Y, 6.4, 9, c) + `<path d="M${X} ${Y}L${X + 8} ${Y - 7}L${X + 9} ${Y + .5}Z" fill="${lite ? '#173a5e' : '#fbf0d8'}"/>`;
  if (k === 'blob') return fill(ring(X, Y, 5.4, 6.8, 7), c) + O(X + 1.6, Y - 2.4, 1.7, 1.9, w);
  if (k === 'slit') return brush([[X - s * 9, Y - 1], [X, Y - 4.5], [X + s * 9, Y + 1.5]], { w: 4.4, color: c, seed: 3, min: .5 }) + O(X, Y + .6, 3.6, 4, c);
  if (k === 'cut') return O(X + .8, Y + 1.4, 8, 8.4, '#1d1230').replace('<ellipse', '<ellipse opacity=".25"') + O(X, Y, 7.8, 8.2, '#ffffff') + O(X - s * 1.2, Y + .6, 4.8, 5.2, lite ? '#2f2a33' : c) + O(X - s * 1.2 + 1.6, Y - 1.4, 1.5, 1.5, '#fff');
  if (k === 'bead') return O(X, Y, 5, 6.2, c) + O(X + .5, Y + 1.6, 3.2, 3.2, mix(c, '#8f9fe0', .45)) + O(X + 1.6, Y - 2.2, 1.7, 1.9, w);
  if (k === 'lash') return O(X, Y, 4.6, 6.2, c) + O(X + 1.5, Y - 2.1, 1.5, 1.7, w) + [[-1, -6], [3, -6.5], [6, -4]].map(([a, b]) => line([[X + s * a * .8, Y + b + 1], [X + s * (a + 3), Y + b - 4]], 1.9, c)).join('');
  if (k === 'anime') { const q = ['#3f8ef0', '#2fa37a', '#c8542e', '#8a55d8', '#d48a1c'][(CFG.h | 0) % 5]; return O(X, Y, 8.6, 11, '#0f0f12') + O(X, Y + 2, 6.6, 7.6, q) + O(X, Y + 5, 5, 4, mix(q, '#ffffff', .5)) + O(X, Y, 3, 4, '#0f0f12') + O(X + 2.8, Y - 4.4, 3.1, 3.6, '#fff') + O(X - 3, Y + 4.4, 1.6, 1.8, '#fff') + line([[X - s * 7, Y - 9], [X, Y - 11.5], [X + s * 10, Y - 6]], 4, '#0f0f12'); }
  if (k === 'gloss') return O(X, Y + 1.5, 7, 7.4, '#3a1028').replace('<ellipse', '<ellipse opacity=".25"') + O(X, Y, 6.2, 7, '#1d1218') + O(X, Y + 2.6, 4, 3, '#6a4a5c') + O(X + 1.9, Y - 2.6, 2.4, 2.4, '#fff') + O(X - 2.2, Y + 2.8, 1.1, 1.1, '#fff');
  if (k === 'button') return O(X + .6, Y + 1.6, 7.4, 7.4, '#20120c').replace('<ellipse', '<ellipse opacity=".4"') + O(X, Y, 7.2, 7.2, lite ? '#e9dcc8' : '#33262c') + `<circle cx="${X}" cy="${Y}" r="5.200" fill="none" stroke="${lite ? '#8a7560' : '#7d6a70'}" stroke-width="1.300"/><path d="M${X - 2.2} ${Y - 2.2}L${X + 2.2} ${Y + 2.2}M${X + 2.2} ${Y - 2.2}L${X - 2.2} ${Y + 2.2}" stroke="${lite ? '#b5432f' : '#f3e6d2'}" stroke-width="1.500" stroke-linecap="round"/>`;
  if (k === 'manga') return O(X, Y, 8.4, 12, '#0a0a0a') + O(X, Y + 5, 5.6, 5, '#8e8e8e') + O(X + 2.6, Y - 5, 3.2, 4, '#fff') + O(X - 3, Y + 5, 1.8, 2, '#fff') + line([[X - s * 8, Y - 9], [X + s * 2, Y - 13], [X + s * 11, Y - 7]], 4.4, '#0a0a0a') + line([[X - s * 6, Y - 18], [X + s * 7, Y - 19]], 2.4, '#0a0a0a');
  if (k === 'comic') return `<ellipse cx="${X}" cy="${Y - 1}" rx="9.400" ry="12" fill="#fff" stroke="#0a0a0c" stroke-width="3.400"/>` + O(X - s * 2, Y + 1.5, 4.4, 5.8, '#0a0a0c') + O(X - s * 2 + 1.6, Y - 1, 1.5, 1.9, '#fff');
  if (k === 'sparkle') return O(X, Y, 8.4, 10, '#7a4fa0') + O(X, Y + 3, 6.2, 6.2, '#c58be0') + O(X, Y + 5.4, 4, 3, '#ffd3ee') + `<path transform="translate(${X + 2.4} ${Y - 3.6})" d="M0 -5Q.7 -.7 5 0Q.7 .7 0 5Q-.7 .7 -5 0Q-.7 -.7 0 -5Z" fill="#fff"/>` + O(X - 3, Y + 4, 1.5, 1.5, '#fff') + line([[X + s * 7, Y - 5], [X + s * 11.5, Y - 8]], 2.4, '#7a4fa0') + line([[X + s * 8, Y - 1], [X + s * 12.5, Y - 2]], 2.4, '#7a4fa0');
  if (k === 'block') return `<rect x="${X - 4.5}" y="${Y - 7}" width="9" height="14" fill="${c}"/><rect x="${X}" y="${Y - 7}" width="4.500" height="4.700" fill="${w}"/>`;
  if (k === 'almond') return fill([[X - s * 8.5, Y - 1], [X, Y - 7], [X + s * 9, Y + 1], [X, Y + 6]], lite ? '#fbf1d6' : '#131118') + O(X, Y - .6, 2.8, 3.2, lite ? '#131118' : '#ffe27a');
  if (k === 'pin') return O(X, Y, 2.6, 2.9, c);
  return lite ? O(X, Y, 5, 5.6, c) : O(X, Y, 3.8, 4.4, c); }
// 画風 v2 のほお
function cheek2(s, x, y) { const k = STY.cheek, shy = CFG.mood === 'shy', E = (a, b, f, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${a * (shy ? 1.3 : 1)}" ry="${b * (shy ? 1.3 : 1)}" fill="${f}" opacity="${o}"/>`; if (k === 'none' && !shy) return '';
  if (k === 'dot') return E(5, 4.6, '#d8452c', .8); if (k === 'red') return E(8, 6.5, '#d2412a', .5); if (k === 'scrub') return brush([[x - 7, y + 2], [x - 2, y - 3], [x + 1, y + 3], [x + 7, y - 2]], { w: 4.6, color: '#f2604e', seed: 7, wob: 3 }); if (k === 'bleed') return `<radialGradient id="ck${uid}"><stop offset=".2" stop-color="#ff6f7a" stop-opacity=".8"/><stop offset="1" stop-color="#ff6f7a" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="12" ry="9" fill="url(#ck${uid++})"/>`; if (k === 'hatch') return [-4, 0, 4].map(q => line([[x + q + 1.5, y - 4], [x + q - 1.5, y + 4]], 2, CFG.st === 'mono' ? '#0a0a0a' : '#e0463c', 3 + q)).join(''); if (k === 'big') return E(10, 7, '#ff9cc4', .85) + `<ellipse cx="${x - 3}" cy="${y - 2}" rx="2.400" ry="1.600" fill="#fff" opacity=".9"/>`; return E(7.6, 5, PINK, .9); }
const line = (pts, w = 4.6, color = INK, seed = 3) => brush(pts, { w: ['pen', 'pencil', 'water', 'doodle'].includes(CFG.st) ? Math.max(2.6, w * .8) : w, color, seed, min: .75 });
const at = (x, y, s, inner, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;
const oval = (x, y, a, b, f, r = 0) => H && a > 4 && a < 60 ? `<g transform="rotate(${r} ${x} ${y})">${fill(ring(x, y, a, b, 8), f)}</g>` : `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" transform="rotate(${r} ${x} ${y})"/>`;
const both = f => [-1, 1].map(f).join('');

// ---- キャラの部品 ----
const mir = h => [...h, ...h.slice(1, -1).reverse().map(p => [-p[0], p[1]])]; // 右半分の点から左右対称の形を作る
const BODY = {
  round: mir([[0, -46], [25, -42], [44, -22], [50, 6], [44, 31], [24, 45], [0, 47]]),
  boxy: mir([[0, -44], [26, -43], [40, -32], [44, -6], [50, 22], [41, 43], [18, 47], [0, 47]]),
  pear: mir([[0, -47], [22, -43], [36, -25], [39, -4], [49, 18], [45, 37], [24, 46], [0, 47]]),
  mochi: mir([[0, -34], [26, -31], [45, -13], [54, 14], [50, 36], [28, 46], [0, 47]]),
  ghost: mir([[0, -48], [26, -43], [42, -22], [45, 8], [47, 36], [38, 48], [27, 40], [14, 49], [0, 41]]),
  tri: mir([[0, -46], [12, -42], [30, -14], [48, 20], [50, 38], [36, 46], [0, 47]]),
  square: mir([[0, -42], [32, -43], [43, -38], [44, -20], [44, 24], [44, 40], [36, 46], [0, 47]]),
  toast: mir([[0, -45], [30, -46], [48, -36], [48, -20], [40, -10], [42, 20], [41, 42], [28, 46], [0, 46]]),
  tall: mir([[0, -52], [20, -48], [31, -30], [34, 0], [35, 26], [30, 43], [14, 47], [0, 47]]),
  trap: mir([[0, -38], [26, -38], [33, -32], [40, 0], [48, 36], [42, 45], [20, 47], [0, 47]]),
  drop: mir([[0, -56], [9, -42], [30, -20], [46, 6], [47, 28], [30, 44], [0, 47]]),
  star: mir([[0, -52], [13, -24], [48, -20], [27, 6], [36, 42], [10, 33], [0, 32]]),
  cloud: mir([[0, -40], [16, -44], [32, -34], [36, -20], [52, -10], [56, 12], [46, 30], [26, 38], [0, 36]]),
  egg: mir([[0, -50], [18, -45], [34, -22], [43, 6], [40, 30], [22, 45], [0, 47]]),
  octo: mir([[0, -48], [28, -42], [45, -18], [42, 8], [38, 22], [52, 36], [44, 47], [30, 38], [18, 48], [8, 38], [0, 44]]),
  wide: mir([[0, -28], [34, -28], [54, -8], [54, 16], [38, 36], [0, 42]]),
  heart: mir([[0, -30], [18, -44], [42, -38], [52, -14], [40, 14], [18, 36], [0, 47]]),
};
const EAR = {
  bear: (K, i) => both(s => paint(ring(s * 32, -38, 12, 12, 9), i && i === K.d ? i : K.c, { seed: 21, shade: 0, inner: oval(s * 32, -36, 6.6, 6.6, i || K.d) })),
  small: K => both(s => paint(ring(s * 32, -36, 8, 8, 8), K.c, { seed: 21, shade: 0, inner: oval(s * 32, -34, 4, 4, K.d) })),
  mouse: (K, i) => both(s => paint(ring(s * 36, -42, 19, 19, 11), K.c, { seed: 21, shade: 0, inner: oval(s * 36, -40, 12, 12, i || PINK) })),
  cat: (K, i) => both(s => paint([[s * 13, -40], [s * 32, -63], [s * 38, -60], [s * 44, -24]], K.c, { seed: 22, shade: 0, inner: fill([[s * 23, -40], [s * 32, -54], [s * 38, -32]], i || PINK) })),
  fox: (K, i) => both(s => paint([[s * 12, -40], [s * 34, -72], [s * 40, -68], [s * 45, -24]], K.c, { seed: 22, shade: 0, inner: fill([[s * 24, -42], [s * 34, -60], [s * 40, -34]], i || WHITE) + fill([[s * 26, -62], [s * 35, -76], [s * 45, -60], [s * 36, -56]], K.d) })),
  rabbit: (K, i) => both(s => paint([[s * 8, -38], [s * 8, -68], [s * 16, -84], [s * 26, -78], [s * 27, -56], [s * 28, -36]], K.c, { seed: 23, shade: 0, inner: oval(s * 17.5, -60, 5, 17, i || PINK, s * 5) })),
  lop: (K, i) => both(s => paint([[s * 24, -42], [s * 42, -42], [s * 57, -20], [s * 58, 2], [s * 47, 9], [s * 38, -6]], i || K.d, { seed: 24, shade: 0 })),
  koala: K => both(s => paint([[s * 30, -40], [s * 40, -54], [s * 57, -50], [s * 66, -36], [s * 60, -20], [s * 46, -14]], K.c, { seed: 29, shade: 0, inner: oval(s * 51, -33, 9, 11, '#f3dcd8') })),
  red: K => both(s => paint([[s * 18, -38], [s * 34, -60], [s * 45, -50], [s * 45, -26]], K.c, { seed: 27, shade: 0, inner: oval(s * 36, -42, 7, 10, WHITE, s * 20) })),
  leaf: K => both(s => paint([[s * 20, -40], [s * 28, -62], [s * 38, -60], [s * 34, -36]], K.c, { seed: 33, shade: 0, inner: oval(s * 30, -48, 3.6, 8, PINK, s * 12) })),
  side: K => both(s => paint([[s * 34, -30], [s * 50, -40], [s * 66, -34], [s * 60, -20], [s * 42, -16]], K.c, { seed: 25, shade: 0, inner: oval(s * 52, -28, 9, 5, PINK, s * -12) })),
  cow: K => EAR.side(K) + both(s => paint([[s * 16, -40], [s * 22, -56], [s * 32, -62], [s * 34, -50], [s * 30, -38]], '#efe2c4', { seed: 26, shade: 0, lw: .8 })),
  goat: K => EAR.side(K) + both(s => paint([[s * 10, -40], [s * 14, -60], [s * 28, -70], [s * 24, -54], [s * 24, -40]], '#cdb68c', { seed: 26, shade: 0, lw: .8 })),
  deer: K => both(s => line([[s * 16, -42], [s * 20, -60], [s * 14, -72]], 6, BROWN) + line([[s * 20, -58], [s * 32, -70]], 5.4, BROWN)) + EAR.leaf(K),
  giraffe: K => both(s => line([[s * 12, -42], [s * 13, -60]], 5.4, K.d) + oval(s * 13, -62, 5.4, 5, K.d)) + EAR.side(K),
  elephant: K => both(s => paint([[s * 36, -34], [s * 56, -44], [s * 74, -28], [s * 72, 0], [s * 56, 14], [s * 42, 4]], K.c, { seed: 28, shade: 0, inner: oval(s * 57, -14, 11, 18, PINK) })),
  owl: K => both(s => paint([[s * 16, -40], [s * 36, -60], [s * 42, -30]], K.c, { seed: 22, shade: 0 })),
  tuft: K => line([[-1, -44], [-8, -58], [-2, -61]], 5) + line([[2, -44], [7, -60], [14, -58]], 5),
  comb: () => paint([[-14, -40], [-15, -54], [-6, -52], [0, -61], [6, -52], [15, -54], [14, -40]], RED, { seed: 31, shade: 0 }),
  crest: K => paint([[-6, -42], [-14, -62], [0, -54], [6, -68], [12, -52], [22, -56], [12, -38]], K.d, { seed: 31, shade: 0 }),
  fin: K => paint([[-12, -40], [-4, -62], [10, -68], [12, -52], [18, -38]], K.c, { seed: 35, shade: 0 }),
  frog: K => both(s => paint(ring(s * 24, -39, 15, 14, 10), K.c, { seed: 36, shade: 0 })),
  gill: () => both(s => [-26, -12, 2].map((y, i) => paint([[s * 40, y], [s * 58, y - 12 + i * 5], [s * 69, y - 6 + i * 7], [s * 58, y + 4 + i * 4], [s * 42, y + 7]], '#e8788c', { seed: 37 + i, shade: 0, lw: .7 })).join('')),
  bug: K => both(s => line([[s * 10, -42], [s * 16, -58], [s * 26, -62]], 4) + oval(s * 27, -63, 5, 5, K.d)),
  alien: K => both(s => line([[s * 14, -40], [s * 20, -60]], 4.4, K.d) + paint(ring(s * 21, -65, 7, 7, 8), GOLD, { seed: 38, shade: 0, lw: .7 })),
  oni: () => both(s => paint([[s * 12, -40], [s * 20, -66], [s * 30, -38]], '#f3d98a', { seed: 39, shade: 0, inner: line([[s * 13, -48], [s * 28, -46]], 2.6, '#c79c3c') })),
  devil: () => both(s => paint([[s * 14, -38], [s * 18, -54], [s * 34, -66], [s * 34, -50], [s * 32, -34]], '#5c3b6e', { seed: 39, shade: 0 })),
  halo: () => `<ellipse cx="0" cy="-60" rx="22" ry="6" fill="none" stroke="${INK}" stroke-width="8"/><ellipse cx="0" cy="-60" rx="22" ry="6" fill="none" stroke="${GOLD}" stroke-width="4.4"/>`,
  horn: K => paint([[-8, -40], [0, -76], [9, -40]], '#f5d982', { seed: 39, shade: 0, inner: line([[-8, -50], [8, -54]], 2.4, '#d6a93c') + line([[-6, -60], [6, -64]], 2.4, '#d6a93c') }) + EAR.leaf(K),
  dragon: K => both(s => paint([[s * 16, -40], [s * 24, -60], [s * 36, -66], [s * 34, -50], [s * 34, -34]], '#e6cf8f', { seed: 39, shade: 0 })) + paint([[-7, -42], [0, -58], [7, -42]], K.d, { seed: 40, shade: 0 }),
  spike: K => [[-30, -38], [-15, -50], [0, -55], [15, -50], [30, -38]].map(([x, y], i) => paint([[x - 9, y + 12], [x * 1.15, y - 13], [x + 9, y + 12]], K.d, { seed: 40 + i, shade: 0, lw: .8 })).join(''),
  quill: K => paint(Array.from({ length: 26 }, (_, i) => { const a = Math.PI * (.93 + i / 25 * 1.14), r = i % 2 ? 50 : 66; return [r * C(a), -2 + r * S(a)]; }).concat([[40, 30], [-40, 30]]), K.d, { seed: 41 }),
  mane: K => paint(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * PI2, r = i % 2 ? 53 : 65; return [r * C(a), -8 + r * .92 * S(a)]; }), K.d, { seed: 42 }) + EAR.small(K),
  wool: K => paint(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * PI2, r = i % 2 ? 52 : 61; return [r * C(a), 0 + r * .94 * S(a)]; }), K.c, { seed: 43 }) + EAR.side({ ...K, c: K.f || K.d }),
  leaves: () => [-1, 0, 1].map(i => paint([[i * 4 - 5, -40], [i * 14 - 8, -62], [i * 20, -76 + Math.abs(i) * 9], [i * 14 + 8, -60], [i * 4 + 5, -40]], '#6f9a48', { seed: 44 + i, shade: 0, lw: .8 })).join(''),
  stem: () => paint([[-5, -40], [-6, -54], [4, -60], [9, -56], [4, -40]], '#7d6a3c', { seed: 45, shade: 0, lw: .8 }) + paint([[4, -50], [16, -62], [30, -58], [18, -46]], '#6f9a48', { seed: 46, shade: 0, lw: .8 }),
  calyx: () => paint([[-28, -34], [-14, -44], [-18, -56], [-4, -48], [0, -62], [5, -48], [18, -56], [14, -44], [28, -34], [10, -36], [0, -28], [-10, -36]], '#6f9a48', { seed: 47, shade: 0, lw: .8 }),
  orange: () => paint([[-11, -30], [-12, -41], [0, -47], [12, -41], [11, -30], [0, -27]], '#ee9a3a', { seed: 37, shade: 0 }) + paint([[4, -45], [14, -57], [26, -52], [17, -43]], '#6f9a48', { seed: 38, shade: 0, lw: .8 }),
  cap: K => paint(mir([[0, -62], [30, -54], [58, -28], [56, -12], [26, -18], [0, -20]]), K.d, { seed: 48, inner: [[-28, -40, 9], [4, -48, 10], [34, -34, 8]].map(([x, y, r]) => oval(x, y, r, r * .8, WHITE)).join('') }),
  dish: () => paint([[-34, -34], [-20, -40], [-24, -46], [0, -50], [24, -46], [20, -40], [34, -34], [16, -30], [0, -34], [-16, -30]], '#4f7a4a', { seed: 49, shade: 0 }) + oval(0, -43, 17, 5, '#bfe6f2'),
  cream: () => paint(mir([[0, -72], [9, -62], [8, -56], [20, -52], [18, -44], [32, -36], [24, -26], [0, -28]]), '#fff6e4', { seed: 50, shade: 0 }),
  cherry: () => paint(mir([[0, -42], [22, -40], [34, -30], [24, -22], [12, -28], [0, -22]]), '#8a4a24', { seed: 50, shade: 0 }) + paint(ring(0, -50, 9, 9, 9), '#d2452a', { seed: 51, shade: 0, lw: .8, gloss: 1 }) + line([[1, -58], [8, -68]], 3.4, '#6f9a48'),
  bucket: () => paint([[-20, -38], [-15, -62], [15, -62], [20, -38]], '#4b78b0', { seed: 52, shade: 0, inner: '<rect x="-24" y="-48" width="48" height="5" fill="#d2452a"/>' }),
  tie: () => both(s => paint([[0, -48], [s * 10, -58], [s * 16, -50], [s * 10, -42]], RED, { seed: 53, shade: 0, lw: .75 })) + oval(0, -49, 4, 4, RED),
  bolt: K => line([[0, -42], [0, -58]], 5) + paint(ring(0, -62, 6.5, 6.5, 8), RED, { seed: 54, shade: 0, lw: .75 }) + both(s => paint([[s * 43, -16], [s * 53, -16], [s * 53, 4], [s * 43, 4]], K.d, { seed: 55, shade: 0, lw: .75 })),
  shell: K => paint(ring(18, -16, 42, 40, 14), K.d, { seed: 56, inner: `<path d="M18 -16m-6 0a10 10 0 1 1 14 8a20 20 0 1 1 -28 -14a30 30 0 1 1 46 26" fill="none" stroke="${INK}" stroke-width="3.6" opacity=".6"/>` }),
  turtle: K => paint(ring(0, 4, 60, 48, 14), K.d, { seed: 56, inner: both(s => oval(s * 50, 4, 8, 13, K.b)) }),
  wings: () => both(s => paint([[s * 38, -16], [s * 64, -40], [s * 78, -26], [s * 68, -4], [s * 46, 4]], '#dff0f6', { seed: 57, shade: 0, lw: .7 })) + EAR.bug({ d: INK }),
  bat: K => both(s => paint([[s * 38, -10], [s * 62, -30], [s * 82, -12], [s * 74, 6], [s * 64, 0], [s * 56, 14], [s * 44, 8]], K.d, { seed: 57, shade: 0 })) + EAR.cat(K, K.d),
  claw: K => both(s => line([[s * 48, -8], [s * 62, -28]], 6, K.d) + paint([[s * 56, -32], [s * 54, -52], [s * 66, -46], [s * 74, -58], [s * 82, -40], [s * 72, -26]], K.c, { seed: 58, shade: 0 })),
  curl: K => paint([[-26, -34], [-30, -50], [-14, -56], [0, -62], [15, -56], [30, -50], [26, -34], [12, -28], [0, -32], [-12, -28]], mix(K.c, '#ffffff', .22), { seed: 34, shade: 0 }),
  poodle: K => EAR.lop(K, K.c) + EAR.curl(K),
  nori: () => '', none: () => '',
};
const FACE = {
  none: () => '',
  muz: K => oval(0, 6, 18, 13, K.m),
  wide: K => fill([[0, -8], [20, -4], [29, 10], [20, 22], [0, 24], [-20, 22], [-29, 10], [-20, -4]], K.m) + whisk(),
  capy: K => fill([[0, -12], [19, -9], [25, 6], [23, 20], [0, 25], [-23, 20], [-25, 6], [-19, -9]], K.d) + line([[0, 8], [0, 14]], 3),
  tanuki: K => fill([[0, -20], [16, -26], [34, -18], [39, 2], [22, 20], [0, 24], [-22, 20], [-39, 2], [-34, -18], [-16, -26]], K.m) + both(s => oval(s * 22, -8, 13, 11, T('#5a4437'), s * 24)),
  panda: () => both(s => oval(s * 22, -9, 12, 13.5, T('#33302f'), s * 28)),
  red: () => both(s => oval(s * 21, -23, 8, 5, WHITE, s * -14) + oval(s * 33, 2, 11, 9, WHITE, s * 24)) + oval(0, 7, 17, 13, WHITE),
  heart: K => fill([[0, -14], [16, -30], [35, -22], [39, 2], [24, 20], [0, 23], [-24, 20], [-39, 2], [-35, -22], [-16, -30]], K.m),
  puff: K => oval(-9, 8, 11, 8.5, K.m) + oval(9, 8, 11, 8.5, K.m) + whisk(),
  dog: K => fill([[0, -34], [6, -12], [22, 0], [44, -4], [44, 14], [24, 24], [0, 26], [-24, 24], [-44, 14], [-44, -4], [-22, 0], [-6, -12]], K.m) + both(s => oval(s * 20, -25, 5.4, 3.6, K.m)),
  fox: K => fill([[0, 2], [20, -8], [46, -4], [44, 16], [22, 26], [0, 28], [-22, 26], [-44, 16], [-46, -4], [-20, -8]], K.m),
  whisk: () => whisk(),
  round: K => oval(0, 2, 32, 24, K.m),
  sloth: K => oval(0, -4, 36, 25, K.m) + both(s => oval(s * 24, -6, 15, 6, T('#6b523f'), s * 18)),
  monkey: K => both(s => oval(s * 17, -10, 18, 17, K.m)) + oval(0, 8, 25, 15, K.m),
  hippo: K => oval(0, 9, 32, 18, K.m),
  sheep: K => paint(mir([[0, -30], [20, -26], [30, -8], [26, 14], [12, 25], [0, 26]]), K.f || '#f4e0cc', { seed: 71, shade: 0, lw: .8 }),
  hyrax: K => oval(0, 6, 22, 15, K.m) + both(s => oval(s * 21, -23, 8, 4.4, K.m, s * -12)),
  gill: () => both(s => [0, 7, 14].map(d => line([[s * 41, -2 + d], [s * 36, 2 + d]], 2.6)).join('')),
  bean: K => oval(0, 0, 38, 27, K.m),
};
const MARK = {
  spots: K => [[-30, -28, 8], [26, -34, 6], [36, 14, 7], [-36, 20, 6], [30, 34, 5]].map(([x, y, r]) => oval(x, y, r, r * .85, K.d)).join(''),
  cow: K => oval(-32, -24, 21, 17, K.d, 20) + oval(36, 18, 14, 17, K.d) + oval(-30, 38, 14, 9, K.d),
  calico: K => oval(-30, -30, 25, 19, '#e59a45', 18) + oval(32, -34, 19, 17, '#4a3d38', -16) + oval(38, 26, 14, 16, '#e59a45'),
  tiger: K => [[0, -40, 0], [-9, -36, 14], [9, -36, -14]].map(([x, y, r]) => oval(x, y, 2.8, 8, K.d, r)).join('') + both(s => [4, 15, 26].map(y => oval(s * 45, y, 9, 2.8, K.d, s * -8)).join('')),
  stripe: K => [-16, 4, 24, 42].map(y => `<rect x="-60" y="${y - 38}" width="120" height="9" fill="${K.d}"/>`).join(''),
  bee: K => `<rect x="-60" y="14" width="120" height="11" fill="${K.d}"/><rect x="-60" y="33" width="120" height="10" fill="${K.d}"/>`,
  back: K => [-14, 0, 14].map(x => oval(x, -38, 3.4, 9, K.d)).join(''),
  dots: K => [-12, 0, 12].map((x, i) => oval(x, -24 - (i % 2) * 3, 2.4, 1.9, K.d)).join(''),
  seed: K => [[-30, -14], [30, -16], [-36, 12], [36, 10], [-22, 30], [22, 30], [0, 38], [-12, -32], [14, -30]].map(([x, y]) => oval(x, y, 1.9, 3, K.d)).join(''),
  giraffe: K => [[-30, -30, 11], [14, -38, 8], [36, -14, 10], [-42, 4, 9], [38, 22, 11], [-28, 34, 10], [10, 40, 9]].map(([x, y, r]) => oval(x, y, r, r * .85, K.d, x)).join(''),
  half: K => `<rect x="-60" y="-60" width="120" height="38" fill="${K.d}"/>`,
  low: K => `<rect x="-60" y="14" width="120" height="50" fill="${K.d}"/>`,
  nori: () => paint([[-19, 16], [19, 16], [20, 50], [-20, 50]], '#2f3a35', { seed: 72, shade: 0, lw: .6 }),
  rib: K => [-26, -9, 9, 26].map(x => `<path d="M${x * .5} -60Q${x * 1.7} 0 ${x * .7} 60" fill="none" stroke="${K.d}" stroke-width="3" opacity=".55"/>`).join(''),
  grid: K => [-24, 0, 24].map(x => `<path d="M${x - 40} -50L${x + 40} 50M${x + 40} -50L${x - 40} 50" stroke="${K.d}" stroke-width="2.6" opacity=".5"/>`).join(''),
  prick: K => [[-24, -26], [22, -30], [-28, 14], [27, 16], [-14, 36], [16, 38], [0, -40]].map(([x, y]) => line([[x - 4, y - 3], [x, y], [x + 4, y - 3]], 2.4, WHITE)).join(''),
  yolk: () => paint(ring(0, 4, 32, 29, 12), '#f7c33c', { seed: 73, gloss: 1, lw: .7 }),
  daruma: () => oval(0, -4, 33, 27, '#fff3e0') + line([[-16, 30], [0, 36], [16, 30]], 4, GOLD) + line([[-10, 40], [10, 40]], 4, GOLD),
  hole: K => [[-28, -26, 8], [30, 20, 9], [-32, 28, 6], [24, -32, 5]].map(([x, y, r]) => oval(x, y, r, r, K.d)).join(''),
  crust: K => `<path d="M-60 -60H60V60H-60Z" fill="none" stroke="${K.d}" stroke-width="2"/>` + oval(0, 2, 36, 36, K.m),
  panel: K => paint([[-22, 20], [22, 20], [22, 40], [-22, 40]], K.m, { seed: 74, shade: 0, lw: .6, inner: oval(-10, 30, 4, 4, RED) + oval(2, 30, 4, 4, GOLD) + oval(14, 30, 4, 4, GREEN) }),
  crescent: K => oval(0, 40, 26, 9, K.d),
  scale: K => [0, 1, 2].map(r => [-2, -1, 0, 1, 2].map(i => `<path d="M${i * 16 - 8 + (r % 2) * 8} ${26 + r * 9}q8 9 16 0" fill="none" stroke="${K.d}" stroke-width="2.4" opacity=".7"/>`).join('')).join(''),
};
const FOLD = (K, i) => paint([[-8, -38], [-8, -68], [-16, -84], [-26, -78], [-27, -56], [-28, -36]], K.c, { seed: 23, shade: 0, inner: oval(-17.5, -60, 5, 17, i || PINK, -5) }) + paint([[8, -38], [10, -62], [22, -72], [40, -62], [50, -42], [42, -36], [30, -48], [28, -36]], K.c, { seed: 24, shade: 0, inner: oval(37, -54, 9, 4, i || PINK, 48) });
const TAIL = {
  thick: K => paint([[30, 32], [46, 34], [62, 24], [72, 12], [77, 18], [70, 36], [52, 49], [32, 48]], K.c, { seed: 22 }),
  bushy: K => paint([[34, 26], [52, 18], [70, 22], [77, 36], [66, 48], [44, 48], [32, 42]], K.c, { seed: 26, inner: oval(70, 34, 12, 20, K.d) }),
  white: K => paint([[34, 30], [48, 14], [68, 2], [82, 12], [78, 34], [58, 48], [34, 46]], K.c, { seed: 26, inner: oval(77, 8, 15, 15, WHITE) }),
  ring: K => paint([[34, 28], [52, 22], [70, 8], [81, 14], [78, 32], [58, 47], [34, 46]], K.c, { seed: 28, inner: [[52, 34], [65, 24], [76, 12]].map(p => oval(p[0], p[1], 4.4, 17, K.m, 42)).join('') }),
  big: K => paint([[34, 34], [46, 8], [50, -22], [68, -38], [88, -24], [84, 10], [68, 40], [40, 48]], K.c, { seed: 28, inner: brush([[50, 34], [64, 4], [70, -22]], { w: 11, color: K.d, seed: 4 }) }),
  thin: K => brush([[36, 36], [56, 38], [68, 24], [64, 6], [72, -4]], { w: 12, color: INK, seed: 23, taper: false, min: .9 }) + brush([[36, 36], [56, 38], [68, 24], [64, 6], [72, -3]], { w: 6.6, color: T(K.c), seed: 23, taper: false, min: .9 }),
  curly: K => brush([[42, 30], [56, 30], [62, 20], [54, 14], [50, 22], [62, 30], [72, 22]], { w: 5.6, color: K.d, seed: 24, taper: false, min: .9 }),
  stub: K => paint(ring(50, 30, 11, 10, 9), K.b, { seed: 25, shade: 0 }),
  spitz: K => paint([[34, 18], [46, -6], [66, -10], [74, 8], [62, 26], [40, 34]], K.c, { seed: 25, inner: oval(56, 14, 9, 11, K.m) }),
  fish: K => paint([[36, 34], [54, 30], [72, 8], [76, 28], [82, 48], [60, 44], [38, 46]], K.c, { seed: 36 }),
  flip: K => paint([[38, 38], [54, 32], [66, 20], [74, 26], [70, 36], [77, 44], [66, 49], [44, 48]], K.c, { seed: 31 }),
  liz: K => paint([[30, 28], [50, 32], [68, 22], [84, 24], [72, 40], [50, 49], [30, 48]], K.c, { seed: 32 }),
  bird: K => paint([[30, 26], [46, 34], [66, 50], [71, 60], [62, 60], [42, 48], [26, 40]], K.d, { seed: 33, shade: 0 }),
  imp: () => line([[40, 34], [60, 34], [70, 18]], 5, T('#5c3b6e')) + fill([[62, 20], [72, 2], [80, 20], [71, 16]], T('#5c3b6e')),
};
function whisk() { return both(s => line([[s * 27, 6], [s * 41, 3]], 2.2) + line([[s * 27, 12], [s * 41, 14]], 2.2)); }
const SPS = {

  otter: { b: 'pear', c: ['#9a7355', '#6f5a4c', '#b98d62'], y: '#f0dfc6', e: 'small', m: 'wide', n: 'wide', t: 'thick' },
  sea: { b: 'pear', c: ['#7d6a5c', '#5f5650', '#a08468'], y: '#e9d8bf', mc: '#efe2cd', e: 'small', m: 'round', n: 'wide' },
  capybara: { b: 'boxy', c: ['#b98a5a', '#a4774d', '#c99c6b'], y: '#d3ab7c', e: 'small', m: 'capy', n: 'nostril' },
  tanuki: { b: 'round', c: ['#a87f5b', '#8e7565', '#c2925f'], y: '#f3e3c8', d: '#4d3a30', e: 'bear', m: 'tanuki', ec: '#fff8ec', t: 'bushy' },
  redpanda: { b: 'round', c: ['#c9643a', '#b5532f', '#d9804a'], y: '#5a3428', d: '#5a3428', mc: '#f0c896', e: 'red', m: 'red', t: 'ring', limb: '#5a3428' },
  panda: { b: 'round', c: ['#fdfbf6', '#f6efe4', '#fdf4f4'], d: '#33302f', e: 'bear', i: '#33302f', m: 'panda', ec: '#ffffff', limb: '#3b3735', foot: '#3b3735' },
  bear: { b: 'round', c: ['#a5744a', '#7c5a43', '#c69559'], y: '#e8cfa6', e: 'bear', i: '#e8cfa6', m: 'muz', n: 'wide' },
  polar: { b: 'round', c: ['#f7f5f1', '#e8eff4', '#f9efe6'], d: '#b9c4cc', e: 'bear', m: 'muz', mc: '#ffffff', n: 'wide' },
  koala: { b: 'round', c: ['#a3abb5', '#8f97a6', '#b7b0ad'], y: '#f0efec', e: 'koala', n: 'big' },
  sloth: { b: 'pear', c: ['#a8917a', '#8f8272', '#b89e83'], y: '#d8c5ac', mc: '#eddcc4', m: 'sloth', n: 'wide', ec: '#fff8ec' },
  shiba: { b: 'round', c: ['#d99650', '#c27f42', '#3d3936'], y: '#fbf1e0', e: 'cat', i: '#fbe6cf', m: 'dog', t: 'spitz' },
  corgi: { b: 'mochi', c: ['#e0a35c', '#d08a45', '#e9bb7d'], y: '#fffaf0', e: 'fox', i: '#fbdcc6', m: 'dog', ey: -4 },
  poodle: { b: 'round', c: ['#c08a5c', '#f1e6d8', '#8d6a52'], e: 'poodle', m: 'muz', n: 'wide', t: 'stub' },
  dachs: { b: 'mochi', c: ['#8f5b3a', '#4c3a33', '#b57a4b'], y: '#e2b684', e: 'lop', m: 'muz', n: 'wide', t: 'thin', ey: -3 },
  whitedog: { b: 'round', c: ['#fbf8f2', '#f3e9da', '#eeeeef'], d: '#d8cfc2', e: 'lop', i: '#e9ddc9', n: 'wide', t: 'spitz' },
  cat: { b: 'round', c: ['#f0b465', '#c9c3bd', '#f7efe2'], d: '#b87a35', y: '#fdf6e8', e: 'cat', m: 'whisk', k: 'tiger', n: 'tri', t: 'thin' },
  blackcat: { b: 'round', c: ['#46424a', '#3c4150', '#54474a'], d: '#2d2a30', e: 'cat', m: 'whisk', ec: '#f7d468', n: 'tri', t: 'thin', mk: '#efe7e7' },
  calico: { b: 'round', c: ['#fffaf1', '#fdf3e4', '#f7f4f0'], d: '#d9a86c', e: 'cat', m: 'whisk', k: 'calico', n: 'tri', t: 'thin' },
  hachi: { b: 'round', c: ['#fdfbf7', '#f8f3ec', '#f4f5f8'], d: '#48434a', e: 'cat', m: 'whisk', k: 'half', kc: '#4a454c', n: 'tri', t: 'thin', ec: '#fffdf8' },
  rabbit: { b: 'round', c: ['#fbf7f3', '#d9c3a8', '#f3cdd0'], e: 'rabbit', n: 'tri', t: 'stub' },
  loprabbit: { b: 'round', c: ['#e7d2b6', '#b9aba4', '#fbf4ea'], y: '#fffaf0', e: 'lop', n: 'tri', t: 'stub' },
  hamster: { b: 'mochi', c: ['#f0bd7c', '#d9d2cc', '#fff2dd'], y: '#fffaf0', e: 'small', m: 'round', n: 'tri', ey: -3 },
  mouse: { b: 'round', c: ['#c3bdc3', '#e5d3c6', '#a9aab5'], y: '#f7f1ef', e: 'mouse', n: 'dot', nc: '#e8788c', t: 'thin' },
  squirrel: { b: 'pear', c: ['#c47c45', '#a86a44', '#d99a5e'], y: '#fbeeda', e: 'cat', i: '#8a5230', n: 'tri', t: 'big' },
  hedgehog: { b: 'mochi', c: ['#f6dfc0', '#f3e6d8', '#eccfae'], d: '#8a6a53', e: 'quill', n: 'wide', ey: 0 },
  mole: { b: 'mochi', c: ['#6d5f66', '#5b5762', '#857066'], m: 'none', n: 'snout', ey: -4, foot: '#f0b8b0', limb: '#f0b8b0' },
  fox: { b: 'round', c: ['#e88a3c', '#d4733a', '#f0a85a'], y: '#fffaf0', d: '#5a3a2c', e: 'fox', m: 'fox', t: 'white' },
  whitefox: { b: 'round', c: ['#fcfaf6', '#eef3f6', '#fbf0ea'], d: '#c9543c', e: 'fox', i: '#f5c9c2', n: 'dot', t: 'white' },
  pig: { b: 'round', c: ['#f6bfc0', '#f3cdb9', '#eaa9b4'], e: 'leaf', n: 'snout', t: 'curly' },
  boar: { b: 'mochi', c: ['#b07c4d', '#97694a', '#c8955f'], d: '#6f4a2f', y: '#e6c89c', e: 'small', k: 'back', kc: '#f0d8ae', n: 'snout', nc: '#d99a86', ey: -3 },
  cow: { b: 'boxy', c: ['#fdfbf7', '#f8efe2', '#fbf6f6'], d: '#47403e', e: 'cow', k: 'cow', m: 'hippo', mc: '#f6c6bd', n: 'nostril' },
  sheep: { b: 'round', c: ['#fdf8ee', '#f4e8ee', '#e6ebf2'], f: '#f3dcc4', e: 'wool', m: 'sheep', n: 'tri' },
  blacksheep: { b: 'round', c: ['#fbf6ec', '#d8d3d6', '#f1e4d2'], f: '#4d4648', d: '#4d4648', e: 'wool', m: 'sheep', n: 'tri', ec: '#fffdf8', mk: '#f3e9e4', foot: '#4d4648', limb: '#4d4648' },
  goat: { b: 'pear', c: ['#f8f4ec', '#d8cfc4', '#b9a48c'], e: 'goat', m: 'muz', n: 'tri' },
  alpaca: { b: 'pear', c: ['#f3e6d2', '#d9b48c', '#e8cfd0'], e: 'leaf', m: 'round', mc: '#fffdf8', n: 'tri', ey: -6 },
  deer: { b: 'pear', c: ['#c48a55', '#ad7750', '#d6a470'], y: '#fbeeda', e: 'deer', k: 'dots', kc: '#f8e8cd', m: 'muz', n: 'wide' },
  giraffe: { b: 'tall', c: ['#f3cd7a', '#eebf63', '#f7dba0'], d: '#a8703a', e: 'giraffe', k: 'giraffe', m: 'hippo', mc: '#fbe7bd', n: 'nostril' },
  horse: { b: 'pear', c: ['#a96f47', '#f4efe8', '#5f4a42'], d: '#4a3730', e: 'leaf', m: 'hippo', n: 'nostril', t: 'bushy' },
  lion: { b: 'round', c: ['#f2c069', '#e9b058', '#f7d38c'], d: '#b0672e', e: 'mane', m: 'muz', n: 'wide', t: 'thin' },
  tiger: { b: 'round', c: ['#f2a23e', '#e8913a', '#fbf6ea'], d: '#3f3330', y: '#fffaf0', e: 'bear', k: 'tiger', m: 'muz', n: 'wide', t: 'thin' },
  elephant: { b: 'round', c: ['#a9b6c4', '#9aa3b5', '#c9b9c8'], e: 'elephant', n: 'trunk', t: 'thin' },
  hippo: { b: 'boxy', c: ['#a898b4', '#94a0ae', '#c0a0ae'], e: 'small', m: 'hippo', n: 'nostril' },
  monkey: { b: 'round', c: ['#a8734c', '#8b6450', '#c08c5e'], mc: '#f8dcbd', e: 'mouse', i: '#f8dcbd', m: 'monkey', n: 'nostril', t: 'thin' },
  hyrax: { b: 'mochi', c: ['#b79a7c', '#a08872', '#c9ad8c'], mc: '#f0e2cc', e: 'small', m: 'hyrax', n: 'wide', ey: -3 },
  bat: { b: 'round', c: ['#6e5f86', '#5a5a78', '#8a6f7c'], d: '#4b3f62', e: 'bat', n: 'dot', teeth: 1, ec: '#fff8ec', mk: '#f6eef6', nofoot: 1 },
  okojo: { b: 'tall', c: ['#fffdf8', '#c99a68', '#f4efe8'], y: '#ffffff', d: '#4a4040', e: 'small', m: 'whisk', n: 'dot', t: 'thick' },
  meerkat: { b: 'tall', c: ['#d8b487', '#c69c6e', '#e6c79f'], y: '#f7e6cc', d: '#6b5140', e: 'small', m: 'muz', n: 'dot', t: 'thin' },
  seal: { b: 'mochi', c: ['#e9e7e4', '#c5ced8', '#f3ebdf'], y: '#ffffff', d: '#8f98a3', e: 'none', m: 'puff', k: 'dots', ey: -4, t: 'flip' },
  walrus: { b: 'mochi', c: ['#b58a78', '#a07f74', '#c49c86'], y: '#d9b7a5', e: 'none', m: 'puff', mc: '#ecd3c4', n: 'wide', teeth: 1, ey: -5, t: 'flip' },
  penguin: { b: 'round', c: ['#3f5570', '#37414f', '#5b7f9f'], y: '#fffdf8', e: 'none', m: 'heart', n: 'beak', foot: '#e8a92f' },
  babypenguin: { b: 'pear', c: ['#a9b2ba', '#b9a99c', '#8f9fb0'], y: '#c9d0d6', mc: '#fffdf8', e: 'none', m: 'heart', n: 'beak', nc: '#4a4a50', foot: '#4a4a50' },
  chick: { b: 'round', c: ['#f6cf4a', '#f3b63c', '#f7e08a'], y: '#fff0b0', e: 'tuft', n: 'beak', foot: '#e58a2c' },
  chicken: { b: 'pear', c: ['#fdf8ee', '#c98a55', '#f3e3cf'], e: 'comb', n: 'beak', foot: '#e8a92f', t: 'bushy', d: '#d8c7ab' },
  owl: { b: 'egg', c: ['#a98160', '#8b7f78', '#d8bf9e'], y: '#f3e2c4', mc: '#f7ead3', e: 'owl', m: 'heart', n: 'beak', foot: '#e8a92f' },
  duck: { b: 'pear', c: ['#fbf6e6', '#f6d95a', '#8fae78'], e: 'none', n: 'bill', foot: '#ee9134', t: 'stub' },
  tit: { b: 'round', c: ['#fffdf9', '#f6f2ee', '#eef2f5'], d: '#3a3432', e: 'none', n: 'beak', nc: '#3a3432', t: 'bird', limb: '#4a3f3b', foot: '#3a3432' },
  sparrow: { b: 'round', c: ['#fbf1df', '#f6e8d2', '#efe0cb'], d: '#96603c', e: 'none', k: 'half', kc: '#a56a42', n: 'beak', nc: '#4a4040', t: 'bird', limb: '#96603c' },
  buncho: { b: 'round', c: ['#fdfbf8', '#aeb9c6', '#f1dcd6'], d: '#8a93a0', e: 'none', n: 'beak', nc: '#ee6f6a', foot: '#ee8f86', t: 'bird' },
  budgie: { b: 'pear', c: ['#8fce5a', '#7fc4e8', '#f6e05e'], d: '#4f8a3a', mc: '#fdf3a8', e: 'none', m: 'heart', n: 'beak', t: 'bird' },
  cockatiel: { b: 'pear', c: ['#f8edb0', '#b8bcc4', '#fdfaf0'], d: '#eec84a', e: 'crest', n: 'beak', nc: '#c9b8a8', t: 'bird' },
  crow: { b: 'round', c: ['#4a4a5e', '#3f4550', '#5a4a5c'], d: '#33333f', e: 'none', n: 'beak', nc: '#8a8a96', ec: '#ffffff', t: 'bird' },
  flamingo: { b: 'egg', c: ['#f6a9b4', '#f28a9c', '#fbc9c6'], e: 'tuft', n: 'bill', nc: '#4a4048', foot: '#ee7f8c' },
  shark: { b: 'round', c: ['#6f9dbb', '#8296a8', '#9d8fc0'], y: '#fffdf8', e: 'fin', m: 'gill', n: 'none', teeth: 1, t: 'fish' },
  whale: { b: 'mochi', c: ['#5b8fc0', '#7fa6c9', '#6a79b0'], y: '#eaf3f8', e: 'none', n: 'none', t: 'fish', ey: 2 },
  dolphin: { b: 'round', c: ['#7fb2d6', '#94b8c9', '#a7a3d6'], y: '#f4fafc', e: 'fin', n: 'none', t: 'fish' },
  orca: { b: 'round', c: ['#38404e', '#2f3a52', '#4a4552'], y: '#fffdf8', mc: '#fffdf8', e: 'fin', m: 'none', n: 'none', t: 'fish', ec: '#ffffff', mk: '#ffffff', teeth: 1 },
  puffer: { b: 'round', c: ['#f0c65a', '#8fc0b8', '#d9a86a'], y: '#fffaf0', d: '#c08a34', e: 'spike', k: 'spots', n: 'none', t: 'fish' },
  octopus: { b: 'octo', c: ['#e5604a', '#f08c78', '#b8688c'], d: '#c04434', e: 'none', k: 'spots', n: 'none' },
  jelly: { b: 'ghost', c: ['#bcd8f2', '#e6c4e8', '#c6ebdf'], d: '#8fb4dc', e: 'none', k: 'dots', n: 'none' },
  crab: { b: 'wide', c: ['#e8604a', '#f08a4a', '#c94a55'], e: 'claw', n: 'none', d: '#b83c2c' },
  axolotl: { b: 'round', c: ['#fbd3d6', '#f7efe6', '#c9b3d6'], y: '#fff1f0', e: 'gill', n: 'none', t: 'liz' },
  goldfish: { b: 'round', c: ['#f0683a', '#f6a03c', '#fff6ee'], y: '#fff3e0', d: '#c9462a', e: 'fin', k: 'scale', n: 'none', t: 'fish' },
  shrimp: { b: 'tall', c: ['#f4a07c', '#f0b48c', '#e88468'], d: '#d2603f', e: 'bug', k: 'stripe', n: 'none', t: 'fish' },
  frog: { b: 'mochi', c: ['#86b957', '#9cc46a', '#6fae94'], y: '#eef4c8', e: 'frog', n: 'none', ey: -8 },
  turtle: { b: 'round', c: ['#a9cc7a', '#8fc0a0', '#c6d088'], d: '#7a8a4a', y: '#f3edc4', e: 'turtle', n: 'nostril' },
  dino: { b: 'round', c: ['#7fc09a', '#8fb8d8', '#d8a0b4'], y: '#f6efcf', d: '#e08a4a', e: 'spike', n: 'nostril', t: 'liz' },
  croc: { b: 'boxy', c: ['#7da35c', '#6b9a78', '#93ab58'], y: '#eee8bb', d: '#557a3e', e: 'spike', m: 'hippo', mc: '#93b872', n: 'nostril', teeth: 1, t: 'liz' },
  chameleon: { b: 'round', c: ['#8cc66a', '#f0a85a', '#7fb8d0'], y: '#f6efc0', d: '#4f9a6a', e: 'crest', k: 'stripe', n: 'nostril', t: 'curly' },
  snail: { b: 'pear', c: ['#f3ddb0', '#e8d6c8', '#d8e0b8'], d: '#c08a5a', e: 'shell', n: 'none' },
  bee: { b: 'egg', c: ['#f7cf4a', '#f5bd3a', '#fbe08a'], d: '#4a3b2c', e: 'wings', k: 'bee', n: 'none' },
  ladybug: { b: 'round', c: ['#e0503a', '#ee8a3a', '#d84a66'], d: '#2f2a2c', e: 'bug', k: ['half', 'spots'], kc: '#33292b', n: 'none', ec: '#ffffff', ey: -14, my: 12 },
  // 食べもの・植物
  mochi: { b: 'mochi', c: ['#fbf7ef', '#f6c9cb', '#c6d9a5'], e: 'orange', ey: 0, n: 'none' },
  onigiri: { b: 'tri', c: ['#fffdf7', '#f6e7cc', '#fbeef0'], e: 'none', k: 'nori', n: 'none', ey: -2 },
  toast: { b: 'toast', c: ['#f8e2b4', '#f6d59a', '#fbeccd'], d: '#c98a45', mc: '#fdf0cf', e: 'none', k: 'crust', n: 'none' },
  pudding: { b: 'trap', c: ['#f8d77a', '#f6e2a8', '#c6dca0'], e: 'cherry', n: 'none', ey: 0 },
  shortcake: { b: 'square', c: ['#fffaf0', '#fde6e8', '#8a5a40'], d: '#f2b8bc', e: 'cherry', k: 'low', kc: '#f6d59a', n: 'none' },
  egg: { b: 'cloud', c: ['#fffefb', '#fffaf2', '#fdf8f8'], d: '#e8e0d4', e: 'none', k: 'yolk', n: 'none', ey: 0, ex: 14 },
  melonpan: { b: 'mochi', c: ['#f0d78c', '#d5dc92', '#f2c9a0'], d: '#c9a24a', e: 'none', k: 'grid', n: 'none', ey: 0 },
  icecream: { b: 'trap', c: ['#e8b878', '#e0a868', '#d8a878'], d: '#b87f42', e: 'cream', k: 'grid', n: 'none', ey: 2 },
  tofu: { b: 'square', c: ['#fffdf6', '#f6f2e6', '#eef4ea'], e: 'none', n: 'none' },
  cheese: { b: 'square', c: ['#f8cf52', '#f6e08a', '#f3b84a'], d: '#d9a030', e: 'none', k: 'hole', n: 'none' },
  sushi: { b: 'mochi', c: ['#fffdf8', '#fffaf2', '#fdf8f0'], d: '#f08a5c', e: 'none', k: 'half', kc: '#f28f62', n: 'none', ey: 4 },
  potato: { b: 'egg', c: ['#dcb87c', '#e8cb98', '#b88a8a'], d: '#a8823f', e: 'none', k: 'dots', n: 'none' },
  strawberry: { b: 'heart', c: ['#e8503f', '#f0868c', '#fbe9e4'], d: '#f8dc8a', e: 'calyx', k: 'seed', n: 'none' },
  peach: { b: 'heart', c: ['#fbc4b8', '#f9d8b8', '#f5aab0'], e: 'stem', n: 'none' },
  lemon: { b: 'egg', c: ['#f8dc4a', '#d9dc5a', '#f6b83c'], e: 'stem', k: 'dots', kc: '#d9b428', n: 'none' },
  tomato: { b: 'round', c: ['#e5533c', '#f0a03c', '#c9464a'], e: 'calyx', n: 'none' },
  avocado: { b: 'pear', c: ['#6f8f45', '#5a7a4a', '#86a05a'], mc: '#ecf0b4', e: 'none', m: 'bean', n: 'none', y: '#a8703f' },
  eggplant: { b: 'egg', c: ['#6b4f8c', '#7f5a94', '#54497c'], e: 'calyx', n: 'none', ec: '#fffdf8', mk: '#fffdf8' },
  daikon: { b: 'tall', c: ['#fffdf6', '#f6f0e0', '#fbe6ea'], e: 'leaves', n: 'none' },
  carrot: { b: 'drop', c: ['#f0893a', '#f3a04a', '#e07048'], d: '#c9642a', e: 'leaves', n: 'none' },
  pumpkin: { b: 'wide', c: ['#ee9434', '#d97f34', '#7f9a50'], d: '#b9651f', e: 'stem', k: 'rib', n: 'none', ey: 4 },
  mushroom: { b: 'trap', c: ['#fdf3df', '#f6e6d0', '#fbf0ee'], d: '#d9493a', e: 'cap', n: 'none', ey: 6 },
  cactus: { b: 'tall', c: ['#7fae6a', '#6b9f7c', '#a0b868'], d: '#4f7a45', e: 'flowerTop', k: ['rib', 'prick'], n: 'none' },
  acorn: { b: 'egg', c: ['#c98f52', '#b87a48', '#dcaa6c'], d: '#8a5a34', e: 'none', k: 'half', kc: '#7d5a3a', n: 'none', ey: 0 },
  // ふしぎ・もの
  ghost: { b: 'ghost', c: ['#f6f3f7', '#dcd6ef', '#d3e8e6'], e: 'none', n: 'none' },
  teru: { b: 'ghost', c: ['#fffefa', '#fbeef0', '#eaf3f8'], e: 'tie', n: 'none' },
  oni: { b: 'round', c: ['#e8705c', '#6f9ec4', '#8fb868'], e: 'oni', n: 'none', teeth: 1, y: '#f8e0c8' },
  kappa: { b: 'round', c: ['#8fc07a', '#7fb89c', '#a8c86a'], y: '#f3efc4', e: 'dish', n: 'beak', nc: '#f0c040', foot: '#6fa05c' },
  devil: { b: 'round', c: ['#8a6aa8', '#c0506a', '#5a5a86'], e: 'devil', n: 'none', teeth: 1, t: 'imp' },
  angel: { b: 'round', c: ['#fffaf0', '#fdeef0', '#eef4fb'], e: 'halo', n: 'none' },
  dragon: { b: 'round', c: ['#6fae8a', '#d8604a', '#6f8fc8'], y: '#f8edc0', d: '#e8a040', e: 'dragon', n: 'nostril', teeth: 1, t: 'liz' },
  unicorn: { b: 'pear', c: ['#fffafc', '#f3eafb', '#eaf6fb'], d: '#e8a0c4', e: 'horn', m: 'muz', n: 'nostril', t: 'bushy' },
  alien: { b: 'egg', c: ['#a8d07a', '#9cc8d8', '#c8a8d8'], e: 'alien', n: 'none', ex: 19 },
  robot: { b: 'square', c: ['#b9c6d0', '#e8d9b8', '#a8c8c0'], d: '#6f7f8c', mc: '#f3f6f8', e: 'bolt', k: 'panel', n: 'none' },
  slime: { b: 'drop', c: ['#7fc8e0', '#9ad88a', '#e8a0c0'], e: 'none', n: 'none', nofoot: 1 },
  snowman: { b: 'pear', c: ['#fdfefe', '#eef5fa', '#fdf6f6'], e: 'bucket', n: 'dot', nc: '#ee8a34' },
  daruma: { b: 'round', c: ['#d5432f', '#f0e6d0', '#e0a83a'], e: 'none', k: 'daruma', n: 'none', nofoot: 1 },
  star: { b: 'star', c: ['#f8d04a', '#f6a8b8', '#a8d0f0'], e: 'none', n: 'none' },
  cloud: { b: 'cloud', c: ['#fdfeff', '#d8e2ea', '#fbe4ea'], e: 'none', n: 'none' },
  sunny: { b: 'round', c: ['#f8b83c', '#f07a4a', '#f8d862'], d: '#ee8a34', e: 'mane', n: 'none', nofoot: 1 },
  heartman: { b: 'heart', c: ['#ea6a74', '#f3a4b0', '#d8505a'], e: 'none', n: 'none' },
  drop: { b: 'drop', c: ['#8fc8ea', '#a8dce0', '#b8b8f0'], e: 'none', n: 'none' },
};
EAR.flowerTop = () => at(0, -54, .9, [0, 1, 2, 3, 4].map(i => paint(ring(9 * S(i * PI2 / 5), -9 * C(i * PI2 / 5), 7, 7, 7), '#ef9f98', { seed: 60 + i, shade: 0, lw: .6 })).join('') + oval(0, 0, 5, 5, GOLD));

const SP = { ...(CFG.custom || SPS[CFG.sp] || SPS.otter) }; if (GE.b) SP.b = GE.b; if (GE.k && !SP.k) SP.k = GE.k; if (GE.c) { const f = c => hue(c, GE.c[0], GE.c[1]); SP.c = SP.c.map(f); for (const k of ['d', 'y', 'mc', 'kc']) if (HX.test(SP[k])) SP[k] = f(SP[k]); }
const COL = SP.c[V % SP.c.length], KK = { c: COL, d: SP.d || mix(COL, '#4a2f24', .3), b: SP.y || mix(COL, '#ffffff', .5), m: SP.mc || SP.y || mix(COL, '#ffffff', .6), f: SP.f }; if (SOLID && lum(T(COL)) < 200) INK = '#fff7e8';
const pick = (o, k) => typeof o[k] === 'function' ? o[k] : () => '';
// 小物(いつも身につける物)。top: 頭にのる物は、ポーズの帽子と重なるときは描かない
const ACC = {
  scarf: () => paint([[-41, 17], [0, 25], [41, 17], [42, 28], [0, 36], [-42, 28]], (GE.a || '#d2452a'), { seed: 84, shade: 0, lw: .8 }) + paint([[14, 29], [28, 28], [30, 48], [17, 49]], (GE.a || '#d2452a'), { seed: 85, shade: 0, lw: .8 }),
  bow: () => both(s => paint([[0, 25], [s * 15, 16], [s * 17, 34]], (GE.a || '#3f78ad'), { seed: 86, shade: 0, lw: .75 })) + paint(ring(0, 25, 4.4, 4.8, 7), (GE.a || '#3f78ad'), { seed: 87, shade: 0, lw: .7 }),
  tie: () => paint([[-5, 20], [5, 20], [3, 26], [8, 42], [0, 48], [-8, 42], [-3, 26]], (GE.a || '#2f4f7c'), { seed: 86, shade: 0, lw: .7 }),
  bib: () => paint([[-26, 18], [0, 24], [26, 18], [22, 36], [0, 44], [-22, 36]], '#fff3d6', { seed: 86, shade: 0, lw: .75, inner: oval(0, 34, 5, 5, PINK) }),
  bell: () => brush([[-36, 20], [0, 28], [36, 20]], { w: 6.4, color: RED, taper: false, min: .9 }) + paint(ring(0, 31, 6.6, 6.6, 8), '#e8a92f', { seed: 87, shade: 0, lw: .7 }) + oval(0, 33, 1.6, 2.2, INK),
  glasses: () => both(s => `<circle cx="${s * 21}" cy="-9" r="13.5" fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="3.6"/>`) + line([[-8, -10], [8, -10]], 3.6),
  shades: () => both(s => paint([[s * 6, -18], [s * 37, -18], [s * 34, -2], [s * 20, 2], [s * 9, -4]], '#2a2a33', { seed: 88, shade: 0, lw: .6, inner: oval(s * 16, -14, 5, 2, '#8fa0b8', -20) })) + line([[-8, -15], [8, -15]], 4),
  ribbon: { top: 1, f: () => at(27, -40, 1, both(s => paint([[0, 0], [s * 16, -12], [s * 18, 9]], (GE.a || '#e8788c'), { seed: 89, shade: 0, lw: .8 })) + paint(ring(0, 0, 5, 5.4, 7), (GE.a || '#e8788c'), { seed: 90, shade: 0, lw: .75 }), 14) },
  flower: { top: 1, f: () => at(-27, -37, .9, [0, 1, 2, 3, 4].map(i => oval(9 * S(i * PI2 / 5), -9 * C(i * PI2 / 5), 7, 7, PINK)).join('') + oval(0, 0, 5, 5, GOLD)) },
  crown: { top: 1, f: () => paint([[-20, -40], [-23, -62], [-10, -52], [0, -67], [10, -52], [23, -62], [20, -40]], '#e8a92f', { seed: 91, shade: 0, inner: oval(0, -46, 3.6, 3.6, RED) }) },
  beret: { top: 1, f: () => paint([[-36, -36], [-34, -52], [-8, -62], [24, -56], [36, -42], [20, -36], [0, -40]], (GE.a || '#b8433a'), { seed: 92 }) + line([[-4, -61], [-2, -68]], 4.4) },
  straw: { top: 1, f: () => paint([[-54, -34], [-24, -44], [-22, -62], [0, -66], [22, -62], [24, -44], [54, -34], [20, -28], [0, -32], [-20, -28]], '#e9cf8a', { seed: 93, inner: `<path d="M-30 -46H30" stroke="#d2452a" stroke-width="6"/>` }) },
  beanie: { top: 1, f: () => paint([[-37, -30], [-34, -54], [0, -66], [34, -54], [37, -30], [0, -38]], (GE.a || '#4b78b0'), { seed: 94, shade: 0 }) + brush([[-38, -31], [0, -40], [38, -31]], { w: 11, color: INK, taper: false, min: .95 }) + brush([[-37, -31.5], [0, -40], [37, -31.5]], { w: 6.4, color: WHITE, taper: false, min: .95 }) + paint(ring(0, -68, 8, 8, 8), '#fffdf8', { seed: 95, shade: 0, lw: .75 }) },
  phones: { top: 1, f: () => brush([[-47, -16], [-36, -44], [0, -55], [36, -44], [47, -16]], { w: 7, color: INK, taper: false, min: .95 }) + both(s => paint(ring(s * 47, -10, 9, 13, 9), (GE.a || '#d2452a'), { seed: 96, shade: 0, lw: .8 })) },
  cap: { top: 1, f: () => paint([[-34, -34], [-32, -54], [0, -64], [32, -54], [34, -34], [0, -42]], (GE.a || '#d2452a'), { seed: 97, shade: 0 }) + paint([[-6, -40], [34, -36], [58, -28], [40, -24], [0, -32]], (GE.a ? mix(GE.a, '#2b1a14', .22) : '#a83420'), { seed: 98, shade: 0, lw: .8 }) },
  leaf: { top: 1, f: () => paint([[-2, -40], [-20, -54], [-14, -68], [6, -64], [10, -48]], '#7fa64a', { seed: 99, shade: 0, inner: line([[-1, -42], [-6, -62]], 2.4, '#4d6b35') }) },
};
// 服: 体の形で切り抜いて重ねる。W1が地の色、W2が柄や縁の色
const W1 = GE.w?.[0] || '#d2452a', W2 = GE.w?.[1] || '#fffdf8';
const WY = Math.max(20, (SP.b === 'mochi' || SP.b === 'wide' ? 24 : 20)), cloth = (c, y = WY) => `<path d="M-72 ${y - 5}Q0 ${y + 7} 72 ${y - 5}V64H-72Z" fill="${T(c)}"/>`, hem = (y = WY, w = 2.6, c = INK) => line([[-56, y - 3], [-28, y + 1], [0, y + 2], [28, y + 1], [56, y - 3]], w, c, 211), rows = (c, h = 4.4) => [6, 14, 22].map(q => `<path d="M-72 ${WY + q - 5}Q0 ${WY + q + 7} 72 ${WY + q - 5}" fill="none" stroke="${T(c)}" stroke-width="${h}"/>`).join(''), vee = (c, w = 13, d = 15) => `<path d="M${-w} ${WY - 3}L0 ${WY + d}L${w} ${WY - 3}Z" fill="${T(c)}"/>`;
const WEAR = {
  tee: () => cloth(W1) + hem(WY + 3, 3.4, T(W2)) + hem(), stripe: () => cloth(W2) + rows(W1) + hem(),
  polka: () => cloth(W1) + [-38, -23, -8, 8, 23, 38].map((x, i) => oval(x, WY + (i % 2 ? 9 : 18), 3, 3, T(W2))).join('') + hem(),
  check: () => cloth(W1) + `<g opacity=".55" stroke="${T(W2)}" stroke-width="5">` + [-40, -20, 0, 20, 40].map(x => `<path d="M${x} 10V60"/>`).join('') + `<path d="M-60 ${WY + 8}H60M-60 ${WY + 19}H60"/></g>` + hem(),
  overall: () => cloth(W2, WY - 2) + cloth(W1, WY + 11) + `<path d="M-15 ${WY + 5}H15V60H-15Z" fill="${T(W1)}"/>` + both(s => line([[s * 13, WY + 7], [s * 24, WY - 6]], 5, T(W1)) + oval(s * 12, WY + 8, 2.4, 2.4, T('#e8a92f'))) + line([[-15, WY + 5], [15, WY + 5]], 2.4) + hem(WY - 2),
  hoodie: () => cloth(W1) + `<path d="M-72 ${WY - 8}Q0 ${WY + 16} 72 ${WY - 8}V${WY - 14}H-72Z" fill="${T(mix(W1, '#ffffff', .28))}"/>` + both(s => line([[s * 6, WY + 4], [s * 7, WY + 15]], 2.6, T(W2))) + line([[-14, WY + 19], [0, WY + 17], [14, WY + 19]], 2.6) + hem(WY + 4),
  sailor: () => cloth(W2) + `<path d="M-60 ${WY - 8}H60L30 ${WY + 6}L0 ${WY + 14}L-30 ${WY + 6}Z" fill="${T(W1)}"/>` + line([[-34, WY + 1], [0, WY + 10], [34, WY + 1]], 2, T(W2)) + both(s => fill([[0, WY + 12], [s * 12, WY + 8], [s * 10, WY + 19]], T('#d2452a'))),
  kimono: () => cloth(W1) + `<path d="M-60 ${WY + 14}H60V${WY + 24}H-60Z" fill="${T(W2)}"/>` + line([[-18, WY - 3], [0, WY + 8], [8, WY + 14]], 4.6, T(W2)) + line([[18, WY - 3], [0, WY + 8], [-4, WY + 12]], 4.6, T(W2)) + [-34, 34].map(x => oval(x, WY + 7, 3, 3, T(W2))).join('') + line([[-52, WY + 14], [52, WY + 14]], 2),
  apron: () => paint([[-24, WY - 1], [24, WY - 1], [29, 52], [-29, 52]], W1, { seed: 212, shade: 0, lw: .7 }) + line([[-60, WY + 8], [-26, WY + 9]], 3, T(W1)) + line([[60, WY + 8], [26, WY + 9]], 3, T(W1)) + `<path d="M-10 ${WY + 11}H10V${WY + 20}H-10Z" fill="${T(W2)}"/>`,
  vest: () => cloth(W2) + `<path d="M-72 0H-20L-3 ${WY + 26}V64H-72ZM72 0H20L3 ${WY + 26}V64H72Z" fill="${T(W1)}"/>` + both(s => line([[s * 19, WY - 4], [s * 3, WY + 24]], 2.4)) + [9, 17].map(y => oval(0, WY + y, 1.8, 1.8, INK)).join(''),
  heart: () => cloth(W1) + `<path transform="translate(0 ${WY + 14}) scale(.85)" d="M0 10C-16 -1 -11 -12 -4 -10C-1 -9 0 -6 0 -5C0 -6 1 -9 4 -10C11 -12 16 -1 0 10Z" fill="${T(W2)}"/>` + hem(),
  star: () => cloth(W1) + `<path transform="translate(0 ${WY + 14})" d="M0 -10L3 -3L10 -3L4.600 1.600L6.600 9L0 4.800L-6.600 9L-4.600 1.600L-10 -3L-3 -3Z" fill="${T(W2)}"/>` + hem(),
  rain: () => cloth(W1) + line([[0, WY], [0, 50]], 2.4) + [8, 17].map(y => oval(5, WY + y, 2.2, 2.2, T(W2))).join('') + hem(WY + 1, 6, T(mix(W1, '#ffffff', .4))) + hem(WY + 4, 2),
  knit: () => cloth(W1) + [-40, -30, -20, -10, 0, 10, 20, 30, 40].map(x => line([[x - 5, WY + 8], [x, WY + 13], [x + 5, WY + 8]], 2.6, T(W2))).join('') + hem(WY + 19, 3, T(W2)) + hem(WY, 5, T(mix(W1, '#ffffff', .25))) + hem(WY + 3, 2),
  suit: () => cloth('#fffdf8') + `<path d="M-72 0H-22L0 ${WY + 20}V64H-72ZM72 0H22L0 ${WY + 20}V64H72Z" fill="${T(mix(W1, '#2b2f3a', .45))}"/>` + fill([[-3, WY], [3, WY], [4, WY + 13], [0, WY + 18], [-4, WY + 13]], T(W2 === '#fffdf8' ? '#b5432f' : W2)) + both(s => line([[s * 21, WY - 4], [0, WY + 19]], 2.4)),
  happi: () => cloth(W1) + vee(mix(COL, '#ffffff', .4), 11, 20) + both(s => line([[s * 13, WY - 4], [s * 2, WY + 28]], 5, T(W2))) + both(s => oval(s * 32, WY + 14, 6, 6, T(W2)) + oval(s * 32, WY + 14, 3, 3, T(W1))),
};
// 後ろの飾り: セットの中で形をそろえ、色は1個ごとに順に変える
function BACK(i) { const cs = GE.bc || ['#f7e3c8'], c = cs[i % cs.length], c2 = cs[(i + 1) % cs.length], q = { shade: 0, lw: .55 };
  const F = { disc: () => paint(ring(0, 72, 92, 88, 18), c, { ...q, seed: 301 }), ringed: () => paint(ring(0, 72, 94, 90, 18), c2, { ...q, seed: 301 }) + paint(ring(0, 72, 80, 76, 18), c, { ...q, seed: 302, lw: .35 }),
    blob: () => paint([[-84, 40], [-52, -4], [4, -16], [62, -6], [96, 42], [82, 104], [36, 140], [-34, 134], [-90, 100]], c, { ...q, seed: 303 + i }), card: () => `<g transform="rotate(${i % 2 ? 4 : -4} 0 70)">` + paint([[-86, -12], [0, -14], [86, -12], [88, 66], [86, 146], [0, 148], [-86, 146], [-88, 66]], c, { ...q, seed: 304, inner: `<rect x="-90" y="116" width="180" height="40" fill="${T(c2)}"/>` }) + '</g>',
    stripes: () => paint(ring(0, 72, 94, 88, 18), c, { ...q, seed: 305, inner: [-80, -48, -16, 16, 48, 80].map(x => `<path d="M${x - 40} 180L${x + 40} -40" stroke="${T(c2)}" stroke-width="13"/>`).join('') }), dots: () => paint([[-88, 0], [0, -10], [88, 0], [94, 70], [86, 140], [0, 148], [-86, 140], [-94, 70]], c, { ...q, seed: 306, inner: Array.from({ length: 30 }, (_, k) => `<circle cx="${-90 + (k % 6) * 36 + (Math.floor(k / 6) % 2) * 18}" cy="${2 + Math.floor(k / 6) * 34}" r="6" fill="${T(c2)}"/>`).join('') }),
    sun: () => `<g>` + Array.from({ length: 14 }, (_, k) => `<path transform="translate(0 72) rotate(${k * 360 / 14 + 6 * (i % 3)})" d="M-9 -78L0 -108L9 -78Z" fill="${T(c2)}"/>`).join('') + '</g>' + paint(ring(0, 72, 78, 76, 18), c, { ...q, seed: 307 }), cloud: () => paint([[-60, 128], [-96, 104], [-88, 66], [-62, 58], [-56, 16], [-14, -6], [22, 6], [54, 4], [74, 40], [100, 68], [92, 112], [58, 130], [0, 134]], c, { ...q, seed: 308 }),
    bubble: () => paint([[-92, 0], [0, -14], [92, 0], [98, 64], [86, 122], [30, 134], [14, 160], [-2, 135], [-86, 122], [-98, 64]], c, { ...q, seed: 309 }), brushy: () => [8, 34, 60, 86, 112].map((y, k) => brush([[-86 + 12 * rnd(k + i), y], [0, y - 5], [86 - 12 * rnd(k + i + 9), y - 2]], { w: 25, color: T(k % 2 ? c2 : c), seed: 310 + k, taper: false, min: .8, wob: 3 })).join(''),
    scatter: () => Array.from({ length: 11 }, (_, k) => { const a = k / 11 * PI2 + .3 * rnd(k + i), r = 92 + 12 * rnd(k + i + 5), x = r * C(a), y = 62 + r * .84 * S(a); return k % 3 === 0 ? spark(x, y, 1, T(c)) : k % 3 === 1 ? oval(x, y, 6, 6, T(c)) : oval(x, y, 4, 4, T(c2)); }).join(''), petal: () => Array.from({ length: 9 }, (_, k) => `<g transform="rotate(${k * 40 + 10 * (i % 4)} 0 72)">` + fill([[0, 30], [24, 0], [16, -24], [0, -30], [-16, -24], [-24, 0]], T(k % 2 ? c2 : c)) + '</g>').join('') + oval(0, 72, 58, 56, T(c)) };
  return F[GE.bg] ? '<g>' + F[GE.bg]() + '</g>' : ''; }
// 向き: u=顔の左右(-1〜1)、k=顔の上下(-1で見上げる)。1個ごとに engine.js が決める
let CAM = {}, cn = 0;
function chara(o = {}) {
  if (CFG.photo) { const { x = 0, y = 76, sx = 1, sy = 1, rot = 0, front = '' } = o, f = CFG.photo, k = Math.min(104 / f.w, 104 / f.h), w = f.w * k, h = f.h * k; return `<g transform="translate(${x} ${y}) rotate(${rot}) translate(0 50) scale(${sx} ${sy}) translate(0 -50)"><image href="${f.src}" x="${-w / 2}" y="${50 - h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/></g>`; }
  const { x = 0, y = 76, sx = 1, sy = 1, rot = 0, mouth: mo = 'smile', al = 0, ar = 0, front = '', back = '', hat = '', flip = CFG.flip ? -1 : 1, legs = 0, tail = 0 } = o;
  const noU = SP.e === 'frog' || SP.n === 'trunk' || CFG.photo, U = noU ? 0 : o.u ?? CAM.u ?? 0, LK = noU ? 0 : o.k ?? CAM.k ?? 0, BK = o.b;
  let eye = o.eye || 'dot', mouth = mo, blush = o.blush ?? 1; if (H && A.cheek === 'none' && CFG.mood !== 'shy') blush = 0; const mood = CFG.mood;
  // 性格: ふだんの顔だけを変える。泣く・怒るなど気持ちがはっきりした顔はそのまま
  if (mood === 'cool' && eye === 'dot') eye = 'half'; if (mood === 'sleepy' && (eye === 'dot' || eye === 'star')) eye = 'droopy'; if (mood === 'fire' && eye === 'dot') eye = 'firm'; if (mood === 'kira' && eye === 'dot') eye = 'star';
  if (H && eye === 'star' && mood !== 'kira') eye = 'dot'; const weep = H && eye === 'cry'; if (weep) eye = hr(17) < .5 ? 'close' : 'worry';
  if (mood === 'poker') { if (['dot', 'happy', 'star', 'close'].includes(eye)) eye = 'tiny'; if (['smile', 'open'].includes(mouth)) mouth = 'flat'; } if (mood === 'cool' && mouth === 'open' && eye !== 'happy') mouth = 'flat'; if (mood === 'imp' && mouth === 'smile') mouth = 'fang';
  const B = SP.b || 'round', low = B === 'mochi' || B === 'wide' ? 8 : 0, dy0 = SP.ey ?? { mochi: 0, wide: 4, octo: -8, star: -2, tall: -14, trap: -4, cloud: 0, drop: 4, tri: 4, heart: -10 }[B] ?? -10, fix = ['panda', 'tanuki', 'sloth', 'red', 'monkey'].includes(SP.m), dy = dy0 + (fix ? 0 : GE.f?.[1] || 0), ex = (fix ? 1 : GE.f?.[0] || 1) * (SP.ex ?? { mochi: 23, tall: 16, tri: 18, star: 17, wide: 22 }[B] ?? 21) * (H && !['panda', 'tanuki', 'sloth'].includes(SP.m) ? A.spread : 1), ec = SP.ec || INK, dk = SP.ec ? '#2b1d16' : INK;
  const eyY = SP.e === 'frog' ? -38 : dy, eX = SP.e === 'frog' ? 24 : ex;
  let g = back;
  if (SP.t) g += `<g transform="rotate(${tail} 36 40)">${pick(TAIL, SP.t)(KK)}</g>`;
  if (!SP.nofoot && !['ghost', 'octo', 'cloud', 'star', 'mochi'].includes(B)) for (const s of [-1, 1]) g += H && A.stick ? line([[s * 14 + legs * 5, 44], [s * 15 + legs * 6, 54 - s * legs * 4], [s * 21 + legs * 6, 55 - s * legs * 4]], 4.6) : paint(ring(s * 17 + legs * 5, 47 - s * legs * 4, 11, 6.5, 8), SP.foot || KK.d, { seed: 41, shade: 0, lw: .85 });
  const behind = ['quill', 'mane', 'wool', 'shell', 'turtle', 'wings', 'bat', 'claw', 'elephant', 'gill', 'bug', 'mouse'].includes(SP.e), ear0 = pick(EAR, SP.e)(KK, SP.i), ear = GE.e && ear0 ? `<g transform="translate(0 -36) scale(${GE.e[0]} ${GE.e[1]}) translate(0 36)">${GE.fold && SP.e === 'rabbit' ? FOLD(KK, SP.i) : ear0}</g>` : ear0, wr = GE.wear && WEAR[GE.wear];
  const front1 = ['cap', 'dish', 'cream', 'cherry', 'curl', 'poodle', 'orange', 'calyx', 'bucket'].includes(SP.e);
  if (!front1) g += BK ? pick(EAR, SP.e)(KK, KK.c) : U ? `<g transform="translate(${(-3 * U).toFixed(1)} 0)">${ear}</g>` : ear;
  const bel = SP.y && !SP.nobel ? oval(0, 34, 29, 23, T(SP.y)) : '';
  g += paint(BODY[B] || BODY.round, COL, { seed: 5, gloss: 1, inner: (SP.k ? [].concat(SP.k).map(k => pick(MARK, k)({ ...KK, d: T(SP.kc || KK.d), m: T(KK.m) })).join('') : '') + (BK ? '' : bel) + (wr ? BK ? cloth(['stripe', 'sailor', 'overall', 'vest'].includes(GE.wear) && W2 !== '#fffdf8' ? W2 : W1) + hem() : U ? `<g transform="translate(${(6 * U).toFixed(1)} 0)">${wr()}</g>` : wr() : '') });
  if (BK) { if (front1) g += ear; if (SP.t) g += `<g transform="translate(-34 6) rotate(${tail} 36 40)">${pick(TAIL, SP.t)(KK)}</g>`; }
  const g0 = g; g = '';
  g += pick(FACE, SP.m)({ ...KK, m: T(KK.m), d: T(KK.d) });
  if (front1) g += ear;
  if (typeof EXTRA === 'function') g += EXTRA(KK);
  const eye0 = eye; for (const s of [-1, 1]) { eye = eye0 === 'wink' ? (s < 0 ? 'happy' : 'dot') : eye0; const X = s * eX, ey = eyY, E = SP.e === 'frog' ? INK : ec;
    if (Q2 && blush) g += cheek2(s, s * (ex + 12), dy + 14); else if (blush && H && A.cheek === 'hatch' && mood !== 'shy') g += [-3, 0, 3].map(q => line([[s * (ex + 12) + q + 1, dy + 11], [s * (ex + 12) + q - 1, dy + 17]], 2, PINK, 3 + q)).join('');
    else if (blush && H && A.cheek === 'dot' && mood !== 'shy') g += oval(s * (ex + 11), dy + 14, 3.4, 3.2, PINK);
    else if (blush) g += oval(s * (ex + 12), dy + 14, mood === 'shy' ? 10 : 7.4, mood === 'shy' ? 6.4 : 4.8, PINK) + (mood === 'shy' ? line([[s * (ex + 12) - 3, dy + 11], [s * (ex + 12) - 5, dy + 17]], 1.8, RED) + line([[s * (ex + 12) + 3, dy + 11], [s * (ex + 12) + 1, dy + 17]], 1.8, RED) : '');
    const ge = eye === 'dot' && !SP.ec && GE.eye && !Q2;
    if (ge) { if (ge === 'big') g += oval(X, ey, 7.6, 9, dk) + oval(X + 2.4, ey - 3.4, 3, 3.2, '#fff') + oval(X - 2.4, ey + 3.4, 1.5, 1.5, '#fff'); if (ge === 'ring') g += oval(X, ey, 8.6, 9, INK) + oval(X, ey, 6.4, 6.8, '#fff') + oval(X + s * -1.4, ey + 1, 3.6, 4, INK); if (ge === 'lash') g += oval(X, ey, 5, 6.4, dk) + oval(X + 1.6, ey - 2.2, 1.8, 1.8, '#fff') + line([[X + s * 3, ey - 5], [X + s * 9, ey - 9]], 2.6, dk) + line([[X + s * 5, ey - 1.500], [X + s * 11, ey - 3]], 2.6, dk); if (ge === 'arc') g += line([[X - 6, ey + 1], [X, ey - 4], [X + 6, ey + 1]], 4.4, dk); if (ge === 'lid') g += oval(X, ey + 1, 5.6, 5.8, dk) + oval(X + 1.800, ey, 1.8, 1.8, '#fff') + line([[X - 8, ey - 3.500], [X, ey - 6], [X + 8, ey - 3.500]], 3.4, dk); if (ge === 'seed') g += `<g transform="rotate(${s * 18} ${X} ${ey})">` + oval(X, ey, 3.6, 7, dk) + '</g>'; }
    if (GE.brow && ['dot', 'happy'].includes(eye) && !SP.ec) g += GE.brow === 1 ? oval(X + s, ey - 15, 4.4, 2.6, T(mix(KK.d, '#3a2a20', .3))) : line([[X - 5, ey - 14 - s], [X + 5, ey - 14 + s]], 3, dk);
    if (ge) ; else if (Q2 && ['dot', 'firm', 'worry', 'star'].includes(eye)) { const bk = SP.ec && lum(SP.ec) > 130 && !fix; g += eye2(X, ey, s, bk ? SP.ec : SP.ec && fix ? (CFG.st === 'stamp' ? SP.ec : '#fffdf8') : SP.ec ? dk : INK, bk || (SP.ec && fix)); } else if (H && ['dot', 'firm', 'worry'].includes(eye)) { const e = A.eye, k = e === 'uneven' ? (s < 0 ? 1 : .74) : 1, E2 = SP.ec && !SP.eyeC ? SP.ec : dk, lite = SP.ec && ['blackcat', 'bat', 'crow', 'orca', 'ladybug', 'hachi', 'blacksheep', 'eggplant'].includes(CFG.sp) ? SP.ec : dk; g += e === 'dash' ? line([[X, ey - 6], [X + .6, ey + 5]], 5.4, lite) : `<ellipse cx="${X}" cy="${ey + (e === 'uneven' ? s : 0)}" rx="${(e === 'tiny' ? 3.3 : e === 'tall' ? 3.2 : 4.6) * k}" ry="${(e === 'tiny' ? 3.6 : e === 'tall' ? 6.8 : 5.2) * k}" fill="${lite}"/>`; }
    else if (eye === 'dot' || eye === 'firm') g += oval(X, ey, 5.6, 6.6, dk) + oval(X + 1.8, ey - 2.4, 2.1, 2.1, '#fff');
    if (eye === 'tiny') g += oval(X, ey, 3.8, 4.2, SP.ec ? '#2b1d16' : INK);
    if (eye === 'half') g += `<path d="M${X - 8} ${ey - 1}a8 8.5 0 0 0 16 0Z" fill="${dk}"/>` + oval(X + 2, ey + 1.8, 1.8, 1.6, '#fff') + line([[X - 10, ey - 1.6], [X + 10, ey - 1.6]], 4.2, E);
    if (eye === 'droopy') g += `<path d="M${X - 6.5} ${ey}a6.5 6 0 0 0 13 0Z" fill="${dk}"/>` + line([[X - s * 8.5, ey - 3], [X, ey - 1], [X + s * 9, ey + 3]], 4.2, E);
    if (eye === 'star' && !Q2) g += oval(X, ey, 8, 9, dk) + oval(X + 2.4, ey - 3, 3.3, 3.3, '#fff') + oval(X - 2.4, ey + 3.6, 1.8, 1.8, '#fff');
    if (eye === 'happy') g += line([[X - 7, ey + 3], [X, ey - 5], [X + 7, ey + 3]], 5, E);
    if (eye === 'close') g += line([[X - 7, ey - 2], [X, ey + 4], [X + 7, ey - 2]], 5, E);
    if (eye === 'tight') g += line([[X + s * 6, ey - 6], [X - s * 5, ey], [X + s * 6, ey + 6]], 4.6, E);
    if (eye === 'flat') g += line([[X - 7, ey], [X + 7, ey]], 5, E);
    if (eye === 'wide') g += oval(X, ey, 9.5, 10.5, INK) + oval(X, ey, 7, 8, '#fff') + oval(X, ey + .5, 3, 3.4, INK);
    if (eye === 'cry') g += oval(X, ey, 7, 7.6, dk) + oval(X + 2, ey - 3, 2.8, 2.8, '#fff') + oval(X - 1, ey + 4, 4.4, 2.4, '#bfe0f2');
    if (eye === 'firm') g += line([[X - s * 8, ey - 9], [X + s * 7, ey - 14]], 4.6, dk);
    if (eye === 'cry' || eye === 'worry') g += line([[X - s * 7, ey - 16], [X + s * 6, ey - 11]], 4, dk);
    if (eye === 'worry' && !H) g += oval(X, ey, 5.4, 6.2, dk) + oval(X + 1.8, ey - 2.4, 2, 2, '#fff');
  }
  const N = SP.n || 'dot', ny = dy + 9, mc = SP.mk || INK; let my = SP.my ?? ny + 8;
  if (N === 'dot' || N === 'wide') g += oval(0, ny, N === 'wide' ? 6.5 : 5, 4, T(SP.nc || '#33241e')) + oval(-1.6, ny - 1.4, 1.6, 1, '#fff');
  if (N === 'tri') g += line([[-4, ny], [0, ny + 3], [4, ny]], 3.6);
  if (N === 'big') g += paint([[0, ny - 12], [8, ny - 6], [9, ny + 4], [0, ny + 9], [-9, ny + 4], [-8, ny - 6]], '#4b4650', { seed: 44, shade: 0, lw: .6, gloss: 1 }), my = ny + 14;
  if (N === 'nostril') g += oval(-7, ny + 1, 2.4, 3, '#4a2f24') + oval(7, ny + 1, 2.4, 3, '#4a2f24'), my = Math.max(my, ny + 13);
  if (N === 'snout') g += paint(ring(0, ny + 1, 13, 9.5, 10), SP.nc || '#ee9f9c', { seed: 44, shade: 0, lw: .65, inner: oval(-4.6, ny + 1, 2.2, 3.4, '#7a3f3c') + oval(4.6, ny + 1, 2.2, 3.4, '#7a3f3c') }), my = ny + 16;
  if (N === 'trunk') g += paint([[-8, ny - 6], [8, ny - 6], [9, ny + 14], [16, ny + 22], [24, ny + 20], [25, ny + 29], [12, ny + 32], [-2, ny + 26], [-9, ny + 12]], COL, { seed: 44, shade: 0, lw: .75, inner: line([[-7, ny + 6], [7, ny + 5]], 2) + line([[-5, ny + 14], [7, ny + 12]], 2) }), my = null;
  if (N === 'none') my = ny + 2;
  const op = mouth === 'open' || mouth === 'o';
  if (N === 'beak' || N === 'bill') { const w = N === 'bill' ? 17 : 9; g += (op ? fill([[-w + 1, ny], [w - 1, ny], [w * .6, ny + 13], [0, ny + 15], [-w * .6, ny + 13]], T('#a5382a')) : '') + paint([[-w, ny - 1], [0, ny - 6], [w, ny - 1], [w * .5, ny + 5], [0, ny + 6], [-w * .5, ny + 5]], SP.nc || '#ef9a34', { seed: 45, shade: 0, lw: .7 }); }
  else if (my !== null) {
    if (mouth === 'smile' && H && A.smile !== 'w') g += A.smile === 'flat' ? line([[-5, my], [5, my + .6]], 3.4, mc) : A.smile === 'side' ? line([[-2, my + 1], [3, my + 2], [8, my - 2]], 3.4, mc) : line([[-7, my - 1], [0, my + 3], [7, my - 1]], 3.4, mc);
    else if (mouth === 'smile' || mouth === 'fang') g += line([[-8, my - 2], [-4, my + 2], [0, my - 2], [4, my + 2], [8, my - 2]], 3.6, mc) + (mouth === 'fang' ? fill([[3, my], [8, my - 1], [5.6, my + 5]], '#fff') : '');
    if (mouth === 'open') g += fill([[-8, my - 2], [0, my - 1], [8, my - 2], [6, my + 8], [0, my + 11], [-6, my + 8]], '#8f2f28') + oval(0, my + 7, 4.4, 2.8, '#f08a80') + line([[-9, my - 3], [0, my - 1], [9, my - 3]], 3, mc);
    if (mouth === 'o') g += oval(0, my + 3, 4.6, 5.6, '#8f2f28');
    if (mouth === 'flat') g += line([[-6, my + 1], [6, my + 1]], 3.6, mc);
    if (mouth === 'sad') g += line([[-7, my + 4], [0, my - 1], [7, my + 4]], 3.6, mc);
    if (mouth === 'wavy') g += line([[-9, my + 2], [-4, my - 2], [1, my + 2], [5, my - 2], [10, my + 2]], 3.4, mc);
    if (SP.teeth && (mouth === 'smile' || op)) g += [-6, 6].map(q => fill([[q - 2.6, my - 1], [q + 2.6, my - 1], [q, my + 4.5]], '#fff')).join('');
  }
  const lens = ['glasses', 'shades'].includes(CFG.acc), turnF = x => U || LK ? `<g transform="translate(${(13 * U).toFixed(1)} ${(6 * LK).toFixed(1)}) scale(${(1 - .09 * Math.abs(U)).toFixed(3)} 1)">${x}</g>` : x;
  if (BK) g = g0; else if (U || LK) { const id = 'fc' + (cn++) + '_' + (uid++); g = g0 + `<clipPath id="${id}"><path d="M${P(curve(BODY[B] || BODY.round, true))}Z"/></clipPath><g clip-path="url(#${id})">${turnF(g)}</g>`; } else g = g0 + g;
  const AC = BK && lens ? null : ACC[CFG.acc], gA = g; if (AC) { g = ''; if (typeof AC === 'function') g += `<g transform="translate(0 ${low + (dy > -6 && !['glasses', 'shades'].includes(CFG.acc) ? 5 : 0) + (['glasses', 'shades'].includes(CFG.acc) ? dy + 10 - low : 0)})">${AC()}</g>`; else if (!hat) g += `<g transform="translate(0 ${B === 'mochi' ? 12 : B === 'wide' ? 16 : 0})">${AC.f()}</g>`;  g = gA + (lens ? turnF(g) : U ? `<g transform="translate(${(5 * U).toFixed(1)} 0)">${g}</g>` : g); }
  g += hat;
  const slv = wr && !['apron', 'vest', 'overall'].includes(GE.wear) ? (['stripe', 'sailor'].includes(GE.wear) ? W2 : GE.wear === 'suit' ? mix(W1, '#2b2f3a', .45) : W1) : wr && GE.wear !== 'apron' ? W2 : ''; const lim0 = SP.limb || (SP.y && SP.limbd ? KK.d : COL);
  const arm = (s, a) => `<g transform="translate(${s * (10 * Math.max(0, Math.min(1, (a - 35) / 60)) + (B === 'tall' ? -11 : B === 'star' ? -8 : 0))} ${low}) scale(${s} 1) rotate(${-a} 42 8)">` + (H && A.stick ? line([[39, 6], [48, 14], [51, 27]], 5, STY.own ? mix(T(COL), '#3b2418', STY.own) : INK, 6) + '</g>' : '') + (H && A.stick ? '' : paint([[36, 6], [44, 1], [52, 8], [55, 22], [49, 31], [40, 26]], slv || lim0, { seed: 43, shade: 0, lw: .85, inner: slv ? oval(50, 29, 9, 8, T(lim0)) : '' }) + '</g>');
  g += arm(-1, al) + (BK ? '' : front) + arm(1, ar);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) translate(0 50) scale(${sx * flip * (H ? A.bx : 1)} ${sy * (H ? A.by : 1)}) translate(0 -50)">${g}</g>`;
}

// ---- 小物 ----
const drop1 = (x, y, s, c = '#6db3dc') => at(x, y, s, `<path d="M0 -9C5 -2 6 1 6 4A6 6 0 0 1 -6 4C-6 1 -5 -2 0 -9Z" fill="${c}"/><ellipse cx="-2" cy="4" rx="1.4" ry="2.2" fill="#fff"/>`);
const spark = (x, y, s, c = GOLD) => H ? at(x, y, Math.max(.35, s), [20, 95, 160].map((a, i) => `<g transform="rotate(${a + 30 * hr(20 + i)})">` + line([[0, -5], [0, -12]], 4, c, i + 2) + '</g>').join('')) : at(x, y, s, `<path d="M0 -10Q1.6 -1.6 10 0Q1.6 1.6 0 10Q-1.6 1.6 -10 0Q-1.6 -1.6 0 -10Z" fill="${c}"/>`);
const confetti = t => { let c = ''; const cs = [RED, GOLD, BLUE, GREEN, PINK]; for (let i = 0; i < 12; i++) { const u = (t + rnd(i + 3)) % 1, X = i % 2 ? -84 + rnd(i) * 30 : 54 + rnd(i) * 30; c += `<rect x="-4.5" y="-3" width="9" height="6" rx="1.4" fill="${cs[i % 5]}" transform="translate(${X} ${12 + 106 * u}) rotate(${u * 360 + i * 40}) scale(${Math.min(1, 5 * Math.min(u, 1 - u)).toFixed(2)})"/>`; } return c; };
const steam = (x, y, t, n = 2) => Array.from({ length: n }, (_, i) => { const u = (t + i / n) % 1; return `<g opacity="${S(Math.PI * u).toFixed(2)}">` + brush([[x - 5 + i * 12, y - 16 * u], [x - 1 + i * 12, y - 8 - 16 * u], [x - 6 + i * 12, y - 15 - 16 * u], [x - 2 + i * 12, y - 23 - 16 * u]], { w: 4, color: '#9fb0bd', seed: 40 + i, min: .8 }) + '</g>'; }).join('');
const cup = paint([[-15, -10], [0, -9], [15, -10], [13, 8], [7, 14], [-7, 14], [-13, 8]], GREEN, { seed: 61, shade: 0, lw: .8, inner: oval(-7, 0, 2, 6, '#dbe8c0') });
const mark = (c, d) => line(c, 8, d);
const bang = (x, y, s) => at(x, y, s, fill([[-5, -16], [0, -19], [6, -16], [3, 4], [-2, 4]], RED) + oval(0, 12, 4.4, 4.4, RED));
const ques = (x, y, s, r) => at(x, y, s, brush([[-8, -9], [-3, -17], [6, -16], [9, -8], [3, -1], [0, 5]], { w: 6.6, color: BLUE, min: .85, taper: false }) + oval(0, 14, 4.2, 4.2, BLUE), r);
const zed = (x, y, s, o) => `<g opacity="${o}">` + at(x, y, s, line([[-6, -7], [6, -7], [-6, 7], [7, 7]], 4.5, BLUE)) + '</g>';
const band = k => paint([[-43, -30], [0, -37], [43, -30], [46, -19], [0, -26], [-46, -19]], WHITE, { seed: 50, shade: 0, lw: .75 }) + oval(0, -31, 4.8, 4.8, RED) + line([[46, -26], [58, -34 + 3 * k], [67, -28 - 3 * k]], 5.5) + line([[46, -24], [57, -19 - 3 * k], [64, -11 + 3 * k]], 5.5);
const cap = paint([[-40, -28], [-26, -48], [-4, -62], [22, -60], [46, -46], [55, -32], [42, -37], [38, -29], [0, -37]], BLUE, { seed: 60, shade: 0, inner: [-22, 0, 22].map(x => oval(x, -46, 3, 14, '#a9c9e2', 14)).join('') }) + paint([[-44, -27], [0, -38], [44, -27], [44, -19], [0, -29], [-44, -19]], WHITE, { seed: 62, shade: 0, lw: .75 }) + paint(ring(56, -27, 7.5, 7.5, 8), WHITE, { seed: 63, shade: 0, lw: .75 });
const book = paint([[-22, -8], [-11, -11], [0, -7], [11, -11], [22, -8], [22, 12], [11, 9], [0, 13], [-11, 9], [-22, 12]], WHITE, { seed: 64, shade: 0, lw: .75 }) + line([[0, -6], [0, 12]], 3) + [-1, 1].map(s => line([[s * 6, -2], [s * 16, -4]], 2, '#a99') + line([[s * 6, 4], [s * 16, 2]], 2, '#a99')).join('');
const flower = c => line([[0, 6], [1, 26]], 4, GREEN) + [0, 1, 2, 3, 4].map(i => oval(8.5 * S(i * PI2 / 5), -8.5 * C(i * PI2 / 5), 6.6, 6.6, c)).join('') + oval(0, 0, 5, 5, GOLD);
const cake = paint([[-24, -4], [0, -7], [24, -4], [23, 14], [0, 18], [-23, 14]], '#fbe7c8', { seed: 65, shade: 0, lw: .8 }) + paint([[-25, -5], [0, -11], [25, -5], [22, 3], [12, -1], [4, 5], [-6, 0], [-14, 5], [-22, 2]], PINK, { seed: 66, shade: 0, lw: .7 }) + paint(ring(0, -13, 6, 5.5, 8), RED, { seed: 67, shade: 0, lw: .6 });
const bowl = [[-14, -9], [-5, -14], [6, -13], [14, -8]].map((p, i) => paint(ring(p[0], p[1], 9, 7, 8), WHITE, { seed: 68 + i, shade: 0, lw: .55 })).join('') + paint([[-26, -5], [0, -3], [26, -5], [20, 12], [9, 18], [-9, 18], [-20, 12]], RED, { seed: 72, shade: 0, lw: .8, inner: oval(0, 7, 30, 2, '#f6d9a8') });
const phone = paint([[-9, -17], [9, -17], [10, 0], [9, 17], [-9, 17], [-10, 0]], '#59636f', { seed: 73, shade: 0, lw: .7, inner: '<rect x="-6" y="-12" width="12" height="21" rx="2" fill="#bfe3f4"/>' });
const clock = t => paint(ring(0, 0, 18, 18, 10), WHITE, { seed: 74, shade: 0, lw: .85 }) + line([[0, 0], [0, -11]], 4) + `<g transform="rotate(${360 * t})">` + line([[0, 0], [9, 0]], 3, RED) + '</g>' + oval(0, 0, 2.4, 2.4, INK);
const umb = paint([[-54, -36], [-40, -60], [0, -73], [40, -60], [54, -36], [36, -42], [18, -36], [0, -42], [-18, -36], [-36, -42]], RED, { seed: 75, shade: 0, inner: [-1, 1].map(s => oval(s * 25, -52, 7, 22, '#f08a6c', s * -24)).join('') });
const gift = paint([[-18, -12], [18, -12], [18, 16], [-18, 16]], GOLD, { seed: 76, shade: 0, lw: .8, inner: '<rect x="-4" y="-20" width="8" height="44" fill="#d2452a"/>' }) + [-1, 1].map(s => paint([[0, -13], [s * 8, -25], [s * 17, -21], [s * 12, -13]], RED, { seed: 77, shade: 0, lw: .65 })).join('');
const anger = (x, y, s) => at(x, y, s, [0, 90, 180, 270].map(a => `<g transform="rotate(${a})">` + line([[3, -11], [4, -4], [11, -3]], 4.4, RED) + '</g>').join(''));
const petals = (t, c) => Array.from({ length: 11 }, (_, i) => { const u = (t + rnd(i + 8)) % 1, X = i % 2 ? -86 + rnd(i) * 34 : 50 + rnd(i) * 34; return `<g transform="translate(${X + 6 * S(PI2 * (u + rnd(i)))} ${8 + 112 * u}) rotate(${u * 360 + i * 50}) scale(${Math.min(1, 5 * Math.min(u, 1 - u)).toFixed(2)})"><path d="M0 -7C6 -4 5 4 0 7C-5 4 -6 -4 0 -7Z" fill="${c}"/></g>`; }).join('');
const rays = (t, r, c) => Array.from({ length: 11 }, (_, i) => { const a = Math.PI + i * Math.PI / 10, l = r + 11 + 4 * S(PI2 * t + i * 2); return brush([[r * C(a), 82 + r * S(a)], [l * C(a), 82 + l * S(a)]], { w: 6, color: c, seed: 20 + i, min: .8 }); }).join('');

// ---- ポーズ ----
const q = t => .5 - .5 * Math.cos(PI2 * t), up = t => Math.abs(S(PI2 * t)), wv = (t, n = 1) => S(PI2 * n * t);
// 顔のアップ: 丸い枠の中に、上半身を大きく描く
function CLOSE(i, x) { const cs = GE.bc || ['#f7e3c8'], id = 'cz' + (uid++), pts = ring(0, 70, 88, 84, 16); return paint(pts, cs[(i + 1) % cs.length], { seed: 330, shade: 0, lw: .6 }) + `<clipPath id="${id}"><path d="M${P(curve(pts, true))}Z"/></clipPath><g clip-path="url(#${id})"><g transform="translate(0 76) scale(1.52) translate(0 -66)">${x}</g></g>`; }
const shadow = (w = 40) => `<ellipse cx="0" cy="130" rx="${w}" ry="5" fill="${INK}" opacity=".16"/>`;
const POSE = {
  jump: t => shadow(30) + chara({ y: 56 - 12 * up(t), sx: .9, sy: .96, rot: 8 + 5 * wv(t), u: .7, eye: 'happy', mouth: 'open', al: 150, ar: 118, legs: 1.3 }) + [-34, 0, 34].map((x, i) => line([[x, 116 - 4 * (i % 2)], [x, 104]], 4.4, GOLD, 5 + i)).join('') + spark(-76, 30, 1) + spark(78, 40, .8, PINK),
  roll: t => shadow(46) + at(4, 80, 1, chara({ y: 0, sx: .92, sy: .9, eye: 'happy', mouth: 'open', al: -30, ar: -30 }), 38 + 360 * t) + [0, 1, 2].map(i => line([[-66 - i * 8, 58 + i * 20], [-88 - i * 4, 60 + i * 20]], 4.4, '#8fa3b3', 5 + i)).join(''),
  flip: t => at(0, 84, 1, chara({ y: 0, sx: .92, sy: .9, eye: 'wide', mouth: 'o', al: 60 + 10 * wv(t, 2), ar: 60 - 10 * wv(t, 2), blush: 0 }), 180 + 4 * wv(t)) + bang(72, 40, .9) + drop1(-72, 44 + 12 * t, 1),
  back: t => chara({ b: 1, y: 82 + 1.5 * q(t), sx: .96, sy: .9 - .03 * q(t), al: -34, ar: -34, tail: 6 * wv(t) }) + [-14, 0, 14].map((x, i) => line([[x + 58, 20], [x + 58, 40 - Math.abs(x) * .5]], 3.6, '#8fa3b3', 5 + i)).join('') + steam(-62, 50, t, 1),
  sidepeek: t => chara({ x: 26 - 5 * q(t), y: 78, sx: .94, sy: .94, rot: -10, u: -1, eye: 'dot', mouth: 'smile', al: 10, ar: 0 }) + paint([[38, -4], [92, -6], [94, 60], [92, 132], [38, 130], [36, 60]], '#d9b98c', { seed: 87, shade: 0, inner: [18, 58, 98].map(y => `<rect x="30" y="${y}" width="70" height="2.6" fill="#b08a58"/>`).join('') }) + paint(ring(38, 84, 8, 9, 8), COL, { seed: 88, shade: 0, lw: .8 }),
  hug: t => chara({ y: 77, sx: .96 + .02 * wv(t), sy: .94, eye: 'close', mouth: 'smile', al: -40, ar: -40, front: paint([[-32, 12], [0, 8], [32, 12], [38, 30], [30, 50], [0, 53], [-30, 50], [-38, 30]], PINK, { seed: 98, shade: 0, inner: heart(0, 30, 1.1, WHITE) }) }) + heart(68, 34 - 6 * wv(t), .9, RED) + heart(-68, 42 + 6 * wv(t), .65, PINK),
  hi: t => chara({ x: -6, y: 78 - 3 * up(t), sx: .94, sy: .94, rot: -6, u: .8, eye: 'happy', mouth: 'open', al: 52, ar: 142 + 16 * wv(t, 2) }) + [0, 1, 2].map(i => line([[62 + i * 8, 16 + i * 11], [72 + i * 7, 9 + i * 12]], 4.4, GOLD, 4 + i)).join(''),
  stretch: t => chara({ y: 72, sx: .82, sy: 1.08 + .03 * wv(t), k: -1, eye: 'close', mouth: 'o', al: 160, ar: 160 }) + spark(-68, 40, .8) + spark(70, 52, .6, PINK),
  melt: t => chara({ y: 98, sx: 1.28 + .03 * wv(t), sy: .5 - .02 * wv(t), eye: 'close', mouth: 'smile', al: 40, ar: 40 }) + heart(-58, 48 - 6 * wv(t), .7, PINK) + heart(60, 40 + 6 * wv(t), .9, RED) + steam(0, 50, t, 2),
  wink: t => chara({ x: -2, y: 78, sx: .95, sy: .95, rot: 6 + 2 * wv(t), u: .6, eye: 'wink', mouth: 'open', al: 46, ar: 118 }) + spark(70, 30, 1.2) + spark(82, 50, .6, PINK),
  mega: t => chara({ x: -14, y: 79, sx: .93, sy: .93, u: 1, eye: 'firm', mouth: 'open', al: 40, ar: 74 }) + at(48, 56, 1, paint([[-10, -7], [8, -13], [28, -22], [30, 0], [28, 22], [8, 13], [-10, 7]], RED, { seed: 99, shade: 0, lw: .8, inner: `<rect x="-14" y="-10" width="10" height="20" fill="${WHITE}"/>` }), -8 + 3 * wv(t, 2)) + [0, 1, 2].map(i => line([[84, 34 + i * 16], [97, 27 + i * 22]], 4.6, GOLD, 4 + i)).join(''),
  sun: t => fill(ring(0, 80, 57, 57), RED) + rays(t, 63, GOLD) + chara({ y: 84 - 2 * wv(t), sx: .8, sy: .8 + .04 * wv(t), eye: 'happy', mouth: 'open', al: 95 + 20 * wv(t), ar: 95 + 20 * wv(t) }),
  bow: t => { const b = Math.max(0, wv(t)); return chara({ y: 76 + 5 * b, sx: .98 + .05 * b, sy: .97 - .11 * b, rot: -7 * b, eye: 'close', al: -20, ar: -20 }) + heart(66, 34 - 9 * t, 1.05 + .2 * wv(t), RED) + heart(-68, 42 - 6 * wv(t), .72, PINK); },
  ok: t => chara({ y: 78 - 9 * up(t), sx: .94, sy: .92 + .05 * up(t), eye: 'happy', mouth: 'open', al: 140 + 10 * up(t), ar: 140 + 10 * up(t) }) + spark(-72, 30, .8 + .4 * up(t)) + spark(74, 46, 1.1 - .4 * up(t)),
  tea: t => chara({ x: -8, y: 76, sx: .94 + .012 * wv(t), sy: .96 - .02 * wv(t), eye: 'close', al: -18, ar: 24, front: at(50, 26, 1, steam(-3, -14, t) + cup) }),
  sorry: t => chara({ y: 80, sx: 1 + .06 * q(t), sy: .93 - .15 * q(t), eye: 'tight', mouth: 'wavy', al: -26, ar: -26, blush: 0 }) + drop1(68, 34 + 16 * t, 1.2) + drop1(-68, 26 + 18 * ((t + .5) % 1), .95),
  fight: t => chara({ x: 1.6 * wv(t, 2), y: 78, sx: .95, sy: .94 + .02 * wv(t, 2), eye: 'firm', mouth: 'open', al: 120 + 14 * wv(t, 2), ar: 120 - 14 * wv(t, 2), hat: band(wv(t, 2)) }),
  yay: t => confetti(t) + chara({ y: 84 - 13 * up(t), sx: .84, sy: .8 + .07 * up(t), eye: 'happy', mouth: 'open', al: 105 + 45 * up(t), ar: 105 + 45 * up(t) }),
  night: t => { const b = q(t); return [0, 1].map(i => { const u = (t + i * .5) % 1; return zed(58 + 18 * u, 40 - 22 * u, .7 + .5 * u, S(Math.PI * u).toFixed(2)); }).join('') + chara({ x: -6, y: 82, sx: .88 + .025 * b, sy: .87 - .035 * b, rot: -4, eye: 'close', mouth: 'smile', al: -14, ar: -14, hat: cap }); },
  salute: t => chara({ x: -4, y: 77, sx: .96, sy: .95 + .03 * up(t), eye: 'dot', al: -10, ar: 128 + 8 * wv(t) }) + at(-70, 44, .9 + .16 * up(t), mark([[-12, 0], [-3, 9], [13, -11]], GREEN)),
  what: t => chara({ y: 78, sx: .95, sy: .94, rot: 9 * wv(t), eye: 'dot', mouth: 'o', al: 0, ar: 48 }) + ques(68, 36 - 4 * wv(t), 1.1, 10) + ques(-70, 46 + 4 * wv(t), .75, -14),
  shock: t => { const j = Math.max(0, wv(t)); return chara({ y: 80 - 8 * j, sx: .92 - .03 * j, sy: .9 + .1 * j, eye: 'wide', mouth: 'o', al: 75, ar: 75, blush: 0 }) + bang(68, 38 - 5 * j, 1.05 + .2 * j) + bang(-70, 44 - 5 * j, .8 + .15 * j); },
  love: t => chara({ y: 78, sx: .94, sy: .94 - .03 * wv(t), eye: 'happy', al: -34, ar: -34, front: heart(0, 24, 2.1 + .22 * wv(t), RED) }) + heart(-70, 58 - 34 * t, .9 * S(Math.PI * t) + .1, PINK) + heart(70, 58 - 34 * ((t + .5) % 1), .9 * S(Math.PI * ((t + .5) % 1)) + .1, PINK),
  laugh: t => chara({ x: 2 * wv(t, 3), y: 80, sx: .97, sy: .9 + .04 * wv(t, 3), rot: 5 * wv(t), eye: 'tight', mouth: 'open', al: -28, ar: 30 }) + drop1(-60, 38 - 8 * up(t), .8) + drop1(62, 38 - 8 * up(t), .8),
  cry: t => chara({ y: 80, sx: .96, sy: .93 - .03 * q(t), eye: 'cry', mouth: 'sad', al: 34, ar: 34, front: [-1, 1].map(s => [0, .5].map(o => { const u = (t + o) % 1; return `<g opacity="${(1 - u * .7).toFixed(2)}">` + drop1(s * (25 + 13 * u), 4 + 38 * u, .9) + '</g>'; }).join('')).join('') }),
  angry: t => chara({ x: 1.4 * wv(t, 3), y: 78, sx: 1, sy: .93 + .02 * wv(t, 3), eye: 'firm', mouth: 'sad', al: 34, ar: 34 }) + anger(60, 26, 1 + .22 * wv(t)) + steam(-66, 46, t, 2),
  meal: t => chara({ y: 72, sx: .92, sy: .9 + .02 * wv(t), eye: 'star', mouth: 'open', al: -4, ar: -4, front: at(0, 36, 1.15, steam(-5, -18, t) + bowl) }),
  bath: t => steam(-66, 40, t) + chara({ y: 66 + 2 * wv(t), sx: .84, sy: .82, eye: 'close', al: -10, ar: -10, hat: paint([[-22, -40], [0, -44], [22, -40], [24, -51], [0, -56], [-24, -51]], WHITE, { seed: 80, shade: 0, lw: .7 }) }) + paint([[-66, 82], [0, 79], [66, 82], [58, 118], [40, 125], [-40, 125], [-58, 118]], '#d9a566', { seed: 81, inner: [-36, -12, 12, 36].map(x => `<rect x="${x}" y="76" width="2.4" height="54" fill="#a9763f"/>`).join('') + `<rect x="-70" y="102" width="140" height="6" fill="#e9c78c"/>` }) + [-40, 26, 48].map((x, i) => oval(x, 80 + wv(t + i * .3), 9, 7, '#ffffff')).join(''),
  phone: t => chara({ x: -4, y: 78, sx: .95, sy: .95, eye: 'happy', mouth: 'open', al: 0, ar: 128, front: at(55, -14, 1, phone, 12 + 5 * wv(t, 3)) }) + [0, 1].map(i => `<g opacity="${(.35 + .65 * up(t + i * .25)).toFixed(2)}">` + line([[72 + i * 9, 34 - i * 5], [77 + i * 10, 46], [72 + i * 9, 58 + i * 5]], 4, GOLD) + '</g>').join(''),
  run: t => { const p = wv(t, 2); return chara({ x: 6, y: 78 - 5 * Math.abs(p), sx: .94, sy: .92, rot: 9, eye: 'firm', mouth: 'open', al: 60 + 50 * p, ar: 60 - 50 * p, legs: p }) + [0, 1, 2].map(i => { const u = (t * 2 + i / 3) % 1; return line([[-58 - 26 * u, 48 + i * 24], [-74 - 14 * u, 48 + i * 24]], 4.4, '#8fa3b3'); }).join('') + drop1(66, 26 + 10 * t, .8); },
  wait: t => chara({ x: -8, y: 78, sx: .94, sy: .94, eye: 'worry', mouth: 'wavy', al: 90 + 12 * wv(t, 2), ar: 20 }) + at(62, 50, 1.1, clock(t), 4 * wv(t, 2)),
  flag: t => line([[62, 12], [62, 112]], 5, BROWN) + paint([[62, 14], [76, 17 + 3 * wv(t)], [90, 13 - 3 * wv(t)], [90, 36 - 3 * wv(t)], [76, 41 + 3 * wv(t)], [62, 38]], RED, { seed: 82, shade: 0, lw: .8 }) + chara({ x: -10, y: 80 - 7 * up(t), sx: .9, sy: .88 + .05 * up(t), eye: 'happy', mouth: 'open', al: 125, ar: 50 }),
  cake: t => confetti(t) + chara({ y: 76, sx: .9, sy: .88 + .02 * wv(t), eye: 'happy', mouth: 'open', al: -6, ar: -6, front: at(0, 32, 1.1, cake + at(0, -26 - wv(t, 2), .5, fill([[0, -10], [5, 0], [0, 7], [-5, 0]], GOLD))) }),
  please: t => chara({ y: 80, sx: .96 + .03 * q(t), sy: .94 - .07 * q(t), eye: 'star', mouth: 'wavy', al: -48, ar: -48 }) + spark(-68, 36, .6 + .5 * q(t)) + spark(70, 42, 1.1 - .5 * q(t)),
  think: t => chara({ x: -4, y: 80, sx: .95, sy: .94, rot: -5 + 3 * wv(t), eye: 'flat', mouth: 'flat', al: -6, ar: -52 }) + [0, 1, 2].map(i => oval(50 + i * 13, 34 - i * 9, 4.6 + 1.4 * Math.max(0, wv(t - i * .16)), 4.6 + 1.4 * Math.max(0, wv(t - i * .16)), BLUE)).join(''),
  flower: t => chara({ x: -6, y: 78, sx: .95, sy: .95, rot: 3 * wv(t), eye: 'happy', al: 0, ar: 62 }) + at(62, 48, 1.35, flower(PINK), 8 * wv(t)) + spark(-70, 40, .7 + .4 * up(t)),
  study: t => chara({ y: 72, sx: .92, sy: .92, eye: 'firm', mouth: 'flat', al: -14, ar: -20 + 8 * wv(t, 3), hat: band(wv(t)), front: at(0, 36, 1.4, book) + at(30 + 3 * wv(t, 3), 24, 1, paint([[-3, -18], [4, -17], [3, 6], [0, 13], [-4, 6]], GOLD, { seed: 83, shade: 0, lw: .6 }), 24) }),
  clap: t => { const c = up(t * 2); return chara({ y: 78, sx: .95, sy: .93 + .03 * c, eye: 'star', mouth: 'open', al: -26 - 34 * c, ar: -26 - 34 * c }) + spark(-70, 34, .6 + .6 * c) + spark(70, 34, .6 + .6 * c) + spark(-62, 74, 1 - .5 * c, PINK) + spark(66, 78, 1 - .5 * c, PINK); },
  cold: t => petals(t, '#cfe6f4') + chara({ x: 1.6 * wv(t, 4), y: 80, sx: .9, sy: .88, eye: 'tight', mouth: 'wavy', al: -38, ar: -38, front: paint([[-41, 15], [0, 23], [41, 15], [42, 27], [0, 35], [-42, 27]], RED, { seed: 84, shade: 0, lw: .8 }) + paint([[14, 28], [28, 27], [30, 47], [17, 48]], RED, { seed: 85, shade: 0, lw: .8 }) }),
  hot: t => at(64, 32, 1, fill(ring(0, 0, 15, 15), GOLD) + Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45 + 45 * t})">` + line([[0, -20], [0, -27]], 5, GOLD) + '</g>').join('')) + chara({ x: -8, y: 82, sx: 1.02, sy: .84 - .04 * q(t), eye: 'flat', mouth: 'open', al: 16, ar: 16 }) + drop1(-64, 38 + 20 * t, .95) + drop1(-50, 28 + 16 * ((t + .5) % 1), .7),
  sleepy: t => chara({ y: 80 + 2 * q(t), sx: .97, sy: .93, rot: 6 * wv(t), eye: 'close', mouth: 'o', al: 0, ar: -40, front: at(17, 14, .5 + .55 * q(t), oval(0, 0, 14, 14, '#bfe0f2') + oval(-4, -5, 4, 3, '#fff')) }),
  bye: t => chara({ x: -4, y: 78, sx: .95, sy: .95, rot: 3 * wv(t), eye: 'happy', mouth: 'open', al: 6, ar: 128 + 24 * wv(t, 2) }) + [0, 1].map(i => line([[70 + i * 10, 26 + i * 2], [77 + i * 9, 36], [78 + i * 9, 47]], 3.8, '#8fa3b3')).join(''),
  home: t => paint([[-54, 50], [0, 46], [54, 50], [54, 118], [0, 121], [-54, 118]], '#f1dfc0', { seed: 89, shade: 0, lw: .8 }) + fill([[-68, 56], [-36, 30], [0, 3], [36, 30], [68, 56], [34, 54], [0, 55], [-34, 54]], RED) + line([[-69, 56], [-34, 28], [0, 3], [34, 28], [69, 56]], 6.5) + line([[-66, 57], [0, 55], [66, 57]], 4) + chara({ y: 88 - 3 * up(t), sx: .64, sy: .62 + .03 * up(t), eye: 'happy', mouth: 'open', al: 100 + 16 * wv(t), ar: 100 - 16 * wv(t) }),
  welcome: t => chara({ y: 80 - 4 * up(t), sx: .92, sy: .9, eye: 'happy', mouth: 'open', al: 82 + 12 * up(t), ar: 82 + 12 * up(t) }) + heart(-72, 32 - 5 * wv(t), .95, RED) + heart(74, 38 + 5 * wv(t), .75, PINK),
  rain: t => Array.from({ length: 8 }, (_, i) => { const u = (t + rnd(i)) % 1, X = i % 2 ? -86 + rnd(i + 5) * 24 : 62 + rnd(i + 5) * 24; return line([[X, 34 + 80 * u], [X - 3, 44 + 80 * u]], 4, '#6db3dc'); }).join('') + chara({ y: 86, sx: .8, sy: .78, eye: 'worry', mouth: 'flat', al: 0, ar: 10 }) + at(0, 80, .98, line([[38, -40], [38, 28]], 4.6, BROWN) + umb, 2.5 * wv(t)),
  music: t => chara({ x: 5 * wv(t), y: 78 - 5 * up(t), sx: .94, sy: .93, rot: 7 * wv(t), eye: 'happy', al: 70 + 40 * wv(t), ar: 70 - 40 * wv(t) }) + [[-70, 42, RED], [68, 34, BLUE]].map(([x, y, c], i) => at(x, y + 6 * wv(t + i * .4), 1.05, oval(-4, 10, 6.4, 5, c, -18) + line([[1, 9], [1, -14], [11, -8]], 4.2, c), 8 * wv(t + i * .5))).join(''),
  no: t => chara({ x: 4 * wv(t, 2), y: 78, sx: .96, sy: .94, eye: 'firm', mouth: 'sad', al: -60, ar: -60 }) + at(66, 36, 1 + .12 * wv(t), mark([[-12, -12], [12, 12]], RED) + mark([[12, -12], [-12, 12]], RED)),
  yes: t => chara({ x: -4, y: 80 - 8 * up(t), sx: .94, sy: .92 + .05 * up(t), eye: 'dot', mouth: 'open', al: 0, ar: 158 }) + [0, 1, 2].map(i => line([[58 + i * 9, 22 + i * 13 - 6 * up(t)], [68 + i * 8, 15 + i * 13 - 6 * up(t)]], 4.6, GOLD)).join(''),
  peek: t => chara({ y: 74 + 16 * q(t), sx: .92, sy: .92, eye: 'dot', mouth: 'smile', al: 0, ar: 0 }) + paint([[-80, 96], [-30, 93], [30, 97], [80, 94], [82, 124], [0, 127], [-82, 124]], '#c99a63', { seed: 87, inner: `<rect x="-90" y="108" width="180" height="2.6" fill="#9c7142"/>` }) + [-30, 30].map(x => paint(ring(x, 95, 10, 7, 8), COL, { seed: 88, shade: 0, lw: .85 })).join(''),
  sakura: t => petals(t, '#f7b9c4') + chara({ y: 80, sx: .9, sy: .9 + .02 * wv(t), rot: 3 * wv(t), eye: 'happy', mouth: 'smile', al: 64, ar: 64, hat: at(-24, -36, .85, [0, 1, 2, 3, 4].map(i => oval(8.5 * S(i * PI2 / 5), -8.5 * C(i * PI2 / 5), 6.6, 6.6, '#f7b9c4')).join('') + oval(0, 0, 5, 5, GOLD)) }),
  pass: t => petals(t, '#f7b9c4') + chara({ y: 78 - 7 * up(t), sx: .88, sy: .86 + .04 * up(t), eye: 'happy', mouth: 'open', al: 135, ar: 135, hat: band(wv(t)) }) + at(0, 14 - 7 * up(t), 1, ''),
  gift: t => chara({ y: 74, sx: .92, sy: .91 + .02 * wv(t), eye: 'happy', al: -4, ar: -4, front: at(0, 28, 1.2 + .05 * wv(t), gift) }) + spark(-68, 40, .6 + .5 * up(t)) + spark(70, 48, 1.1 - .5 * up(t)),
  fish: t => chara({ y: 84, sx: .88, sy: .85 + .03 * up(t), eye: 'star', mouth: 'open', al: 140, ar: 140 }) + at(0, 20 - 4 * up(t), 1.05, paint([[-34, 0], [-16, -12], [8, -11], [22, -3], [36, -13], [35, 13], [22, 4], [8, 12], [-16, 12]], '#7fb0cf', { seed: 91, lw: .85, inner: oval(-6, 9, 26, 6, '#eaf4fa') }) + oval(-22, -2, 2.6, 2.8, INK) + line([[-12, -7], [-9, 0], [-12, 7]], 2.8), 5 * wv(t, 2)) + drop1(-62, 30 + 14 * t, .7) + drop1(64, 34 + 14 * ((t + .5) % 1), .7),
  beans: t => { const p = up(t); return chara({ x: -20, y: 78, sx: .9, sy: .9, rot: 6 * wv(t), eye: 'firm', mouth: 'open', al: 20, ar: 70 + 60 * p, front: at(-22, 30, .95, paint([[-15, -9], [15, -9], [14, 11], [-14, 11]], '#d9a566', { seed: 92, shade: 0, lw: .75 }) + [-8, 0, 8].map(x => oval(x, -10, 4.6, 4, '#ecc98f')).join('')) }) + Array.from({ length: 9 }, (_, i) => { const u = (t + rnd(i)) % 1; return paint(ring(38 + 46 * u, 52 - 44 * S(Math.PI * u * .8) * (.5 + rnd(i + 2) * .6) + 26 * u, 4.6, 4, 7), '#e3b876', { seed: 93 + i, shade: 0, lw: .42 }); }).join(''); },
  choc: t => chara({ y: 76, sx: .93, sy: .92 + .02 * wv(t), eye: 'close', al: -28, ar: -28, front: at(0, 28, 1.5 + .08 * wv(t), paint([[0, 14], [-15, 0], [-15, -11], [-7, -14], [0, -8], [7, -14], [15, -11], [15, 0]], '#7a4a30', { seed: 94, shade: 0, lw: .6 }) + line([[-10, -3], [-4, 1], [2, -4], [8, 0]], 2.4, PINK)) }) + heart(-68, 40 - 8 * wv(t), .9, RED) + heart(70, 34 + 8 * wv(t), .75, PINK),
  floatie: t => chara({ y: 63 + 3 * wv(t), sx: .86, sy: .84, rot: 6 * wv(t), eye: 'close', al: 40, ar: 40, front: paint([[-58, 20], [0, 12], [58, 20], [60, 34], [40, 45], [0, 48], [-40, 45], [-60, 34]], WHITE, { seed: 95, inner: [-46, -14, 18, 48].map(x => oval(x, 30, 8, 24, RED)).join('') }) }) + paint([[-86, 108], [-58, 100 + 3 * wv(t)], [-30, 107], [0, 100 - 3 * wv(t)], [30, 107], [58, 100 + 3 * wv(t)], [86, 108], [84, 124], [0, 127], [-84, 124]], '#86c3de', { seed: 96, shade: 0, lw: .7 }),
  light: t => chara({ y: 86 - 4 * up(t), sx: .86, sy: .84, eye: 'star', mouth: 'open', al: 20, ar: 120 }) + at(0, 22, 1 + .06 * wv(t), paint([[0, -18], [12, -13], [14, -1], [7, 9], [-7, 9], [-14, -1], [-12, -13]], '#ffe27a', { seed: 97, shade: 0, lw: .7 }) + paint([[-6, 9], [6, 9], [5, 17], [-5, 17]], '#b7bfc6', { seed: 98, shade: 0, lw: .55 })) + [-1, 1].map(q => line([[q * 22, 14], [q * (30 + 4 * wv(t)), 10]], 4.4, GOLD) + line([[q * 21, 27], [q * (29 + 4 * wv(t)), 31]], 4.4, GOLD)).join(''),
  pc: t => chara({ y: 72, sx: .92, sy: .92, eye: 'firm', mouth: 'flat', al: -14 + 6 * wv(t, 3), ar: -14 - 6 * wv(t, 3) }) + at(0, 112, 1, paint([[-34, -26], [34, -26], [36, 6], [-36, 6]], '#8b97a5', { seed: 101, shade: 0, lw: .8, inner: oval(0, -10, 5, 5, WHITE) }) + paint([[-42, 6], [42, 6], [46, 14], [-46, 14]], '#c3ccd4', { seed: 102, shade: 0, lw: .7 })),
  money: t => chara({ y: 78, sx: .93, sy: .92, eye: 'star', mouth: 'open', al: -18, ar: -18, front: at(0, 30, 1.1, paint([[-18, -4], [-10, -14], [-13, -20], [13, -20], [10, -14], [18, -4], [19, 12], [0, 18], [-19, 12]], '#d9b26a', { seed: 103, shade: 0, lw: .8 }) + line([[-5, -6], [0, 0], [5, -6]], 3) + line([[0, 0], [0, 10]], 3) + line([[-6, 3], [6, 3]], 2.6)) }) + [[-68, 40], [70, 30], [-60, 80]].map(([x, y], i) => paint(ring(x, y - 7 * up(t + i * .3), 9, 9, 9), '#e8a92f', { seed: 104 + i, shade: 0, lw: .7 })).join(''),
  lift: t => { const p = up(t); return chara({ y: 84, sx: .88, sy: .84 + .04 * p, eye: 'tight', mouth: 'wavy', al: 145, ar: 145 }) + at(0, 24 - 9 * p, 1, line([[-56, 0], [56, 0]], 6, T('#6b7580')) + both(s => paint([[s * 46, -17], [s * 57, -17], [s * 57, 17], [s * 46, 17]], '#3d454e', { seed: 105, shade: 0, lw: .8 }) + paint([[s * 60, -11], [s * 68, -11], [s * 68, 11], [s * 60, 11]], '#3d454e', { seed: 106, shade: 0, lw: .8 }))) + drop1(-70, 60, .7) + drop1(70, 62, .7); },
  cheer: t => chara({ y: 82 - 6 * up(t), sx: .88, sy: .86, eye: 'star', mouth: 'open', al: 120 + 22 * wv(t), ar: 120 + 22 * wv(t) }) + both(s => at(s * 66, 34 - 5 * up(t), 1, paint([[-3, 2], [3, 2], [3, 18], [-3, 18]], '#4a4652', { seed: 107, shade: 0, lw: .6 }) + paint([[-5, 2], [-5, -24], [0, -29], [5, -24], [5, 2]], s > 0 ? '#ff8fb0' : '#8fd0ff', { seed: 108, shade: 0, lw: .7, gloss: 0 }), s * (14 + 16 * wv(t)))) + spark(-38, 14, .7 + .3 * wv(t)) + spark(38, 14, .7 - .3 * wv(t)),
  beer: t => chara({ x: -6, y: 78, sx: .94, sy: .93 + .02 * wv(t), rot: 3 * wv(t), eye: 'happy', mouth: 'open', al: 10, ar: 80 }) + at(62, 46 - 4 * up(t), 1.1, paint([[14, -8], [25, -7], [25, 10], [14, 11]], '#fff8e4', { seed: 110, shade: 0, lw: .6 }) + paint([[-13, -14], [14, -14], [13, 18], [-12, 18]], '#f0b53a', { seed: 109, shade: 0, lw: .8 }) + paint([[-16, -12], [-14, -22], [-4, -20], [3, -26], [12, -21], [17, -12], [6, -9], [-4, -7]], WHITE, { seed: 111, shade: 0, lw: .7 }), 6 * wv(t)),
  trip: t => chara({ x: -8, y: 78 - 5 * up(t), sx: .92, sy: .9, eye: 'happy', mouth: 'open', al: 130 + 14 * wv(t, 2), ar: 10, legs: wv(t) * .6 }) + at(58, 92, 1.05, line([[-6, -24], [-6, -36], [8, -36], [8, -24]], 4.4, T('#6b7580')) + paint([[-17, -24], [18, -24], [18, 20], [-17, 20]], '#3f9a94', { seed: 112, shade: 0, lw: .85, inner: `<path d="M-6 -30V26M8 -30V26" stroke="#2d6f6a" stroke-width="3"/>` })) + spark(-72, 40, .9),
  game: t => chara({ x: 1.2 * wv(t, 4), y: 74, sx: .93, sy: .92, eye: 'star', mouth: 'open', al: -10 + 5 * wv(t, 4), ar: -10 - 5 * wv(t, 4), front: at(0, 34, 1.15, paint([[-26, -10], [-10, -13], [10, -13], [26, -10], [31, 10], [22, 14], [12, 4], [-12, 4], [-22, 14], [-31, 10]], '#5a6270', { seed: 113, shade: 0, lw: .8 }) + line([[-20, -3], [-10, -3]], 3, WHITE) + line([[-15, -8], [-15, 2]], 3, WHITE) + oval(13, -5, 2.6, 2.6, RED) + oval(20, -2, 2.6, 2.6, GOLD)) }),
  dogeza: t => chara({ y: 92, sx: 1.05, sy: .6 - .04 * q(t), eye: 'tight', mouth: 'sad', al: 30, ar: 30, blush: 0 }) + [-30, 0, 30].map((x, i) => line([[x, 46 - 6 * up(t)], [x * 1.12, 32 - 6 * up(t)]], 4.6, BLUE, 5 + i)).join(''),
  lie: t => at(0, 88 + 1.5 * wv(t), 1, chara({ y: 0, sx: .84, sy: .86, eye: 'flat', mouth: 'wavy', al: 40, ar: -30 }), 78) + zed(-56, 34, .8, .5 + .5 * up(t)) + zed(-72, 20, .55, 1 - .5 * up(t)),
  point: t => chara({ x: -10, y: 78, sx: .94, sy: .93 + .02 * up(t), eye: 'dot', mouth: 'open', al: 10, ar: 88 + 8 * wv(t) }) + [0, 1, 2].map(i => line([[62 + 3 * up(t), 48 + i * 15], [76 + 5 * up(t), 42 + i * 21]], 4.6, GOLD, 4 + i)).join(''),
  shy: t => chara({ x: 2 * wv(t), y: 80, sx: .95, sy: .92 - .02 * wv(t), rot: 4 * wv(t), eye: 'close', mouth: 'wavy', al: -52, ar: -52, front: both(s => oval(s * 30, 3, 10, 6.4, PINK)) }) + heart(62, 34 - 5 * wv(t), .8, PINK) + steam(-64, 42, t, 2),
};
