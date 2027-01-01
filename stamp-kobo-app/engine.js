// 描画エンジン: 絵のコードを隔離したワーカーで動かし、コマ画像・APNG・ZIPにする
const KIND = {
  animated_emoji:   { name: '動く絵文字',   w: 180, h: 180, kb: 300,  counts: [8, 16, 24, 32, 40], digits: 3, anim: true,  pad: 2,  max: 4 },
  emoji:            { name: '絵文字',       w: 180, h: 180, kb: 1000, counts: [8, 16, 24, 32, 40], digits: 3, anim: false, pad: 2,  max: 4 },
  animated_sticker: { name: '動くスタンプ', w: 320, h: 270, kb: 1000, counts: [8, 16, 24],         digits: 2, anim: true,  pad: 10, max: 8 },
  sticker:          { name: 'スタンプ',     w: 370, h: 320, kb: 1000, counts: [8, 16, 24, 32, 40], digits: 2, anim: false, pad: 10, max: 8 },
};
const FRAMES = 10, LOOPS = 4, SS = 2;
const PRE = "const S=Math.sin,C=Math.cos,PI2=Math.PI*2;\n";
let brushSrc;
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// ワーカーにはDOMもclaudeも無い。返ってくるのはSVGの文字列だけで、<img>として描くので中のスクリプトは動かない
// セットごとの背景と、1個ごとのわずかな傾きを足す
const dress = (s, it, i) => { const g = s.cfg?.g; if (!g || s.gen !== 2) return it.code; const [r, z] = it.tl || [0, 1]; const m = it.cm || {}, n = v => +v || 0, inner = `'<g transform="translate(0 126) rotate(${n(r)}) scale(${n(z) || 1}) translate(0 -126)">' + (() => {${it.code}})() + '</g>'`; return `CAM = { u: ${n(m.u)}, k: ${n(m.k)} }; return ${g.bg ? `BACK(${it.bi | 0}) + ` : ''}${m.z ? `CLOSE(${it.bi | 0}, ${inner})` : inner};`; };
async function runCode(chara, code, n) { // chara: 共通コード, code: 1個分の中身
  brushSrc ??= window.SRC?.brush ?? await (await fetch('brush.js')).text();
  const hasS = /\bconst\s+[^;]*\bS\s*=\s*Math\.sin/.test(chara);
  const src = `${brushSrc}\n${hasS ? '' : PRE}${chara}\nfunction __item(t){${code}\n}\nconst __o=[];for(let i=0;i<${n};i++){boil(Math.floor(i/3.4));__o.push(String(__item(i/${n})))}\npostMessage(__o);`;
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const w = new Worker(url);
  try {
    return await new Promise((ok, ng) => {
      const tm = setTimeout(() => ng(new Error('絵の計算が終わりません')), 6000);
      w.onmessage = e => { clearTimeout(tm); ok(e.data); };
      w.onerror = e => { clearTimeout(tm); e.preventDefault?.(); ng(new Error('コードのエラー: ' + (e.message || '構文が正しくありません'))); };
    });
  } finally { w.terminate(); URL.revokeObjectURL(url); }
}
async function svgImage(inner, px) {
  if (/NaN|undefined/.test(inner.replace(/data:image[^"']+/g, ''))) throw new Error('座標に NaN か undefined が混ざっています');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${px}" height="${px}" viewBox="-140 -70 280 280">${inner}</svg>`;
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  if (doc.querySelector('parsererror')) throw new Error('SVGの書き方が正しくありません');
  const im = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try { im.src = url; await im.decode(); return im; } catch { throw new Error('SVGを表示できません'); }
  finally { setTimeout(() => URL.revokeObjectURL(url), 4000); }
}
// 長い言葉は2段に分ける。小さく表示されても読めるように、字の大きさを優先する
function lines(w) { const c = [...w]; if (c.length <= 6) return [w]; const sp = w.indexOf(' '); if (sp > 1) return [w.slice(0, sp), w.slice(sp + 1)];
  let best = Math.ceil(c.length / 2), bs = 99; for (let i = 2; i < c.length - 1; i++) { let q = Math.abs(i - c.length / 2) * 1.7; const a = c[i - 1], b = c[i], rest = c.slice(i).join(''); if (/^(いたし|ござい|お願|つかぁ|くださ|なさい|おめで|しました|さまで|さま|です|なう)/.test(rest)) q -= /^(です|さま)/.test(rest) ? 2 : 6; if (/^(ざいま|たしま|願い)/.test(rest)) q += 6; if (/[ーっゃゅょぁぃぅぇぉッャュョ、。！？!?…〜）]/.test(b)) q += 9; if (/[、。！？!?]/.test(a)) q -= 4; if (/[はがをにでとのもて]/.test(a)) q -= 1.6; if (/[ぁ-ん]/.test(a) && /[一-龠ァ-ヴ]/.test(b)) q -= 2; if (/[一-龠]/.test(a) && /[一-龠]/.test(b)) q += 3; if (/[ァ-ヴ]/.test(a) && /[ァ-ヴ]/.test(b)) q += 3; if (/[A-Za-z']/.test(a) && /[A-Za-z']/.test(b)) q += 9; if (q < bs) { bs = q; best = i; } }
  return [c.slice(0, best).join(''), c.slice(best).join('')].map(x => x.replace(/、$/, '')); }
// ---- 画風 v2 の仕上げ: 紙、インク、布、ねんどなどの質感を、描いた絵の点ごとに付ける ----
const NZ = (() => { let t; const n = 512; return () => { if (t) return t; let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, W = new Float32Array(n * n), base = new Float32Array(n * n); for (let i = 0; i < n * n; i++) W[i] = R(); // なめらかな雲もよう。端がつながる
    for (const [q, a] of [[8, .5], [16, .27], [32, .15], [64, .08]]) { const g = Array.from({ length: q * q }, R), st = n / q; for (let y = 0; y < n; y++) { const fy = y / st, y0 = Math.floor(fy), v = fy - y0, sv = v * v * (3 - 2 * v), r0 = y0 * q, r1 = ((y0 + 1) % q) * q; for (let x = 0; x < n; x++) { const fx = x / st, x0 = Math.floor(fx), u = fx - x0, su = u * u * (3 - 2 * u), x1 = (x0 + 1) % q; base[y * n + x] += a * ((g[r0 + x0] * (1 - su) + g[r0 + x1] * su) * (1 - sv) + (g[r1 + x0] * (1 - su) + g[r1 + x1] * su) * sv); } } }
    return t = { n, W, C: base }; }; })();
// 置き場所をゆらす量(にじみ、毛羽立ち)と、ぼかしの要るもの
const FX2 = { brush: { d: .8 }, crayon: { d: .95 }, water: { d: 1.5, blur: 1 }, sumi: { d: 1.7, blur: 1 }, felt: { j: .95 }, pencil: { d: .5 }, stamp: { d: .6 }, wood: { d: .5 }, clay: { d: .3, blur: 1 }, retro: {}, mono: {}, paper: {}, pastel: {}, stain: {}, pop: {} };
function finish2(im, W, H, st, z, seed = 0) { const F = FX2[st], c = canvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, W, H); if (!F) return c; const id = g.getImageData(0, 0, W, H), D = id.data, U = new Uint32Array(D.buffer); let y0 = H, y1 = -1, x0 = W, x1 = -1; for (let y = 0; y < H; y++) { const r0 = y * W; let a = 0; while (a < W && !(U[r0 + a] >>> 24)) a++; if (a === W) continue; let b = W - 1; while (!(U[r0 + b] >>> 24)) b--; if (a < x0) x0 = a; if (b > x1) x1 = b; if (y < y0) y0 = y; y1 = y; } if (y1 < 0) return c; { const e = Math.ceil((F.d || F.j || 0) * z * 2.6) + 2; x0 = Math.max(0, x0 - e); y0 = Math.max(0, y0 - e); x1 = Math.min(W - 1, x1 + e); y1 = Math.min(H - 1, y1 + e); }
  const src = F.d || F.j ? D.slice() : D, { n, W: wn, C: cn } = NZ(), M = n - 1, sx = (seed * 37) & M, sy = (seed * 91) & M; let BL = null;
  if (F.blur) { const q = Math.max(3, Math.round(4.4 * z)), bw = Math.ceil(W / q), bh = Math.ceil(H / q), b = canvas(bw, bh), bg = b.getContext('2d'); bg.imageSmoothingQuality = 'high'; bg.drawImage(c, 0, 0, bw, bh); const b2 = canvas(W, H), g2 = b2.getContext('2d', { willReadFrequently: true }); g2.imageSmoothingQuality = 'high'; g2.drawImage(b, 0, 0, W, H); BL = g2.getImageData(0, 0, W, H).data; b2.width = 0; }
  const iz = 1 / z, dd = (F.d || 0) * z * 2.4, jj = (F.j || 0) * z * 2;
  for (let y = y0; y <= y1; y++) { const uy = y * iz; for (let x = x0, o = (y * W + x0) * 4; x <= x1; x++, o += 4) { const ux = x * iz, k1 = ((((uy * 5 | 0) + sy) & M) * n) + (((ux * 5 | 0) + sx) & M), w = wn[k1]; let s = o;
      if (dd) { const q = ((((uy * 7 | 0) + sy) & M) * n) + (((ux * 7 | 0) + sx) & M), q2 = ((((uy * 7 | 0) + 211) & M) * n) + (((ux * 7 | 0) + 97) & M), X = x + Math.round((cn[q] - .5) * dd * 2), Y = y + Math.round((cn[q2] - .5) * dd * 2); s = X < 0 || Y < 0 || X >= W || Y >= H ? o : (Y * W + X) * 4; }
      if (jj) { const a = wn[((((uy * 4.5 | 0)) & M) * n) + ((ux * 4.5 | 0) & M)], b = wn[((((uy * 4.5 | 0) + 77) & M) * n) + (((ux * 4.5 | 0) + 31) & M)], X = x + Math.round((a - .5) * jj), Y = y + Math.round((b - .5) * jj); s = X < 0 || Y < 0 || X >= W || Y >= H ? o : (Y * W + X) * 4; }
      let R = src[s], G = src[s + 1], B = src[s + 2], A = src[s + 3]; if (!A) { if (s !== o) D[o + 3] = 0; continue; }
      const L = .3 * R + .59 * G + .11 * B;
      if (st === 'brush') { if (L < 92) { const f = wn[((((uy * 1.9 + ux * .5) | 0) & M) * n) + (((ux * .34 - uy * .1) * 1.2 + 200 | 0) & M)], e = cn[k1]; if (f > .87 && e > .5) { const t = .62; R += (255 - R) * t; G += (250 - G) * t; B += (238 - B) * t; } } else { const t = (cn[k1] - .5) * 46; R += t; G += t; B += t * .8; } }
      else if (st === 'crayon') { const p = cn[((((uy * 26 | 0)) & M) * n) + ((ux * 26 | 0) & M)], t = p * .74 + w * .26; if (t > .6) { const q = Math.min(.72, (t - .6) * 6); R += (255 - R) * q; G += (252 - G) * q; B += (244 - B) * q; } else if (t < .4) { R *= .9; G *= .89; B *= .9; } }
      else if (st === 'wood') { const wv = cn[((((uy * 2 | 0) + 60) & M) * n) + ((ux * .8 | 0) & M)], r = .5 + .5 * Math.sin((uy + wv * 46) * 1.75 + ux * .03); if (L > 60) { const q = r > .78 ? (r - .78) * 1.5 : 0; R += (250 - R) * q; G += (238 - G) * q; B += (212 - B) * q; const q2 = (w - .5) * 16; R += q2; G += q2; B += q2; } else if (w > .985) { R += 110; G += 100; B += 88; } }
      else if (st === 'paper') { const q = (w - .5) * 15 + (cn[((((uy * 22 | 0)) & M) * n) + ((ux * 22 | 0) & M)] - .5) * 34; R += q; G += q; B += q; }
      else if (st === 'water') { const p = cn[((((uy * 20 | 0)) & M) * n) + ((ux * 20 | 0) & M)], big = cn[((((uy * 3.4 | 0) + 120) & M) * n) + ((ux * 3.4 | 0) & M)], e = BL[o + 3] / 255, k = 1 - Math.min(1, Math.max(0, (e - .45) / .38)), q = (big - .5) * 88 + (p - .5) * 44; R += q; G += q * .96; B += q * .8; if (k > 0) { const t = k * .42; R *= 1 - t; G *= 1 - t * .92; B *= 1 - t * .6; } }
      else if (st === 'sumi') { const p = cn[((((uy * 18 | 0)) & M) * n) + ((ux * 18 | 0) & M)], big = cn[((((uy * 3 | 0) + 120) & M) * n) + ((ux * 3 | 0) & M)], l2 = .3 * BL[o] + .59 * BL[o + 1] + .11 * BL[o + 2], t = L < 110 ? .12 : .5, q = (big - .5) * 70 + (p - .5) * 30; if (Math.abs(R - B) < 40) { const v = L * (1 - t) + l2 * t + q; R = v; G = v; B = v + 3; } else { R += q * .5; G += q * .5; B += q * .5; } }
      else if (st === 'pencil') { const a = wn[((((uy * 2.6 + ux * 1.7) | 0) & M) * n) + (((ux * .5 - uy * .3 + 300) | 0) & M)], p = cn[((((uy * 30 | 0)) & M) * n) + ((ux * 30 | 0) & M)], t = a * .34 + p * .5 + w * .16; if (t > .58) { const q = Math.min(.6, (t - .58) * 4.5); R += (255 - R) * q; G += (253 - G) * q; B += (248 - B) * q; } }
      else if (st === 'clay') { const e = k => BL[o + k] ?? 0, h1 = BL[Math.max(0, o - 4 * Math.round(3 * z)) + 3], h2 = BL[Math.min(D.length - 4, o + 4 * Math.round(3 * z)) + 3], v1 = BL[Math.max(3, o - 4 * W * Math.round(3 * z) + 3)], v2 = BL[Math.min(D.length - 1, o + 4 * W * Math.round(3 * z) + 3)], l = ((h2 - h1) + (v2 - v1)) * .17, fp = Math.sin((Math.hypot(ux - 90 - 60 * cn[(seed * 13) & M], uy - 120)) * 2.1 + 8 * cn[k1]) * 3.2 * (cn[((((uy * 4 | 0)) & M) * n) + ((ux * 4 | 0) & M)] > .55), q = l + fp + (cn[((((uy * 12 | 0)) & M) * n) + ((ux * 12 | 0) & M)] - .5) * 20; R += q; G += q; B += q; }
      else if (st === 'felt') { const f = wn[((((uy * 3.4 + Math.sin(ux * .5) * 2) | 0) & M) * n) + ((ux * 1.4 | 0) & M)], q = (f - .5) * 40 + (w - .5) * 18 + (cn[((((uy * 9 | 0)) & M) * n) + ((ux * 9 | 0) & M)] - .5) * 30; R += q; G += q; B += q; }
      else if (st === 'stamp') { const p = cn[((((uy * 24 | 0)) & M) * n) + ((ux * 24 | 0) & M)], b = cn[((((uy * 4 | 0)) & M) * n) + ((ux * 4 | 0) & M)]; if (R + G + B < 560) { const t = p * .7 + w * .18 + b * .3; if (t > .8) { R = 255; G = 247; B = 232; } else { const q = (b - .5) * 40; R += q; G += q; B += q; } } }
      else if (st === 'retro') { const p = w * .6 + .4 * cn[((((uy * 28 | 0)) & M) * n) + ((ux * 28 | 0) & M)]; if (p > .74) { R += (251 - R) * .55; G += (240 - G) * .55; B += (216 - B) * .55; } else { const q = (p - .45) * 20; R += q; G += q; B += q; } }
      else if (st === 'mono') { if (L < 52) { R = G = B = 10; } else if (L > 226) { R = G = B = 255; } else { const a = (ux + uy) * .7071, b = (ux - uy) * .7071, q = 2.9, da = a / q - Math.floor(a / q) - .5, db = b / q - Math.floor(b / q) - .5, rr = Math.sqrt((255 - L) / 255 / Math.PI) * 1.06, v = Math.hypot(da, db) < rr ? 10 : 255; R = G = B = v; } }
      else if (st === 'pastel') { const q = Math.max(0, cn[((((uy * 26 | 0)) & M) * n) + ((ux * 26 | 0) & M)] - .56) * 2.4; R += (255 - R) * q; G += (255 - G) * q; B += (255 - B) * q; }
      else if (st === 'stain') { if (L > 46) { const a = (cn[((((uy * 6 | 0)) & M) * n) + ((ux * 11 | 0) & M)] - .5) * 74, t = 1 + a / 190; R = R * t + 4; G = G * t + 4; B = B * t + 4; } else { const q = (cn[((((uy * 20 | 0)) & M) * n) + ((ux * 20 | 0) & M)] - .46) * 110; if (q > 0) { R += q; G += q; B += q * 1.1; } } }
      else if (st === 'pop') { if (w > .93 && L > 60) { R += 14; G += 14; B += 14; } }
      D[o] = R < 0 ? 0 : R > 255 ? 255 : R; D[o + 1] = G < 0 ? 0 : G > 255 ? 255 : G; D[o + 2] = B < 0 ? 0 : B > 255 ? 255 : B; D[o + 3] = A; } }
  g.putImageData(id, 0, 0); return c; }
// ドット絵: 大きな点と少ない色。外側に1点の黒いふちを付ける
function dots2(im, W, H, q) { const w = Math.round(W / q), h = Math.round(H / q), a = canvas(w, h), g = a.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h); const id = g.getImageData(0, 0, w, h), e = id.data; for (let i = 0; i < e.length; i += 4) { e[i + 3] = e[i + 3] > 128 ? 255 : 0; for (let j = 0; j < 3; j++) e[i + j] = Math.min(255, Math.round(e[i + j] / 42) * 42); } const s = e.slice(), A = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[(y * w + x) * 4 + 3]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (!e[o + 3] && (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1))) { e[o] = 26; e[o + 1] = 20; e[o + 2] = 48; e[o + 3] = 255; } } g.putImageData(id, 0, 0); const b = canvas(W, H), k = b.getContext('2d'); k.imageSmoothingEnabled = false; k.drawImage(a, 0, 0, W, H); return b; }
// 画風ごとの文字。f=字の色 e=ふち[色,太さ] s=影[色,横,縦] b=太らせる量
const WST = { brush: { f: '#1c1816', f2: '#b32a1e', b: 1 }, pen: { f: '#2446b0', f2: '#dc3b34' }, retro: { f: '#ee5a3a', f2: '#2f9a94', s: ['#173a5e', 2.6, 2.2] }, crayon: { f: 'hue', b: 3.4 }, wood: { f: '#15110e', f2: '#b23b28', s: ['#d8a03c', 2.4, 2.4], b: 1 }, paper: { f: 'hue', b: 1.5, s: ['rgba(29,18,48,.34)', 1.6, 3.2] }, water: { f: '#3f6fb5', f2: '#c8527e', b: 1 }, pencil: { f: '#5a4a8a', f2: '#c25a3a', b: 1 }, marker: { f: 'hue', e: ['#0f0f12', 8], b: 1 }, clay: { f: 'soft', b: 5, clay: 1 }, felt: { f: 'soft', b: 4, st: 1, s: ['rgba(32,18,12,.36)', 1.6, 3] }, mono: { f: '#0a0a0a', f2: '#0a0a0a', b: 2.4 }, sumi: { f: '#26272b', f2: '#b9301f', b: .6 }, stamp: { f: 'ink' }, pop: { f: '#ffd21a', f2: '#ea2f2c', e: ['#0a0a0c', 9], s: ['#0a0a0c', 4, 4.4], b: 1.5 }, pastel: { f: '#f07db0', f2: '#8f7be8', e: ['#ffffff', 5], o: ['#b48fd8', 10], b: 1 }, pixel: { f: '#ffffff', f2: '#ffe14a', e: ['#1a1430', 11], b: 1.5 }, stain: { f: 'hue', e: ['#131118', 8], b: 1.5 }, flat: { f: '#26242e', f2: '#ff5f45', b: 1.5 }, doodle: { f: '#17171a', f2: '#17171a' } };
const HUES = { crayon: ['#e8432e', '#2e7fd6', '#2f9a48', '#ef8a1a', '#a04fc0'], paper: ['#d8412f', '#2f6fc0', '#2f8f5a', '#c9731a'], marker: ['#ff4f5e', '#ffb61f', '#2fa8f0', '#37bd6a', '#a566ea'], stain: ['#f2b61f', '#35a5d8', '#e04a4a', '#4cb563', '#a765d8'], clay: ['#e8735a', '#5aa9d6', '#7bb661', '#eab03f'], felt: ['#c8503f', '#4f7fae', '#6a955a', '#c98d3a'] };
function drawWord(g, it, t, font, ge, q2, sd = 0) { // q2: 画風 v2 のときの画風名
  if (!it.word) return; const L = lines(it.word), all = []; let k = 0;
  g.textAlign = 'center'; g.lineJoin = 'round'; g.font = `48px "${font}"`;
  const W = L.map(l => [...l].map(c => c === ' ' ? 14 : Math.max(g.measureText(c).width, 14))), mx = Math.max(...W.map(w => w.reduce((a, b) => a + b, 0))), size = Math.min(L.length > 1 ? 41 : 50, 48 * 172 / mx), r = size / 48, s = Math.sin, P2 = Math.PI * 2, n = [...it.word].length;
  g.font = `${size}px "${font}"`;
  const top = it.lay === 1, h = it.h || 0, jr = i => Math.sin((i + n + h) * 91.7 + 17.3) * 9871.31 % 1, base = top ? 13 - (L.length - 1) * size * .98 : L.length > 1 ? 126 + size * .82 : 166;
  L.forEach((l, li) => { let x = -W[li].reduce((a, b) => a + b, 0) * r / 2; const y = base + li * size * .98;
    [...l].forEach((c, i) => { const p = P2 * (t - k * .1), m = it.move, dy = m === 'none' || ge?.tx === 'mark' || ge?.tx === 'label' ? 0 : m === 'hop' ? -6 * Math.abs(s(p)) : m === 'droop' ? 2.5 * (1 - Math.cos(p)) / 2 : m === 'shake' ? 0 : -4.4 * Math.max(0, s(p)), dx = m === 'shake' ? 1.6 * s(P2 * 2 * t + k) : 0, rot = jr(k) * (h ? .085 : .05) + (m === 'shake' ? .04 * s(P2 * 2 * t + k * 2) : 0); all.push([c, x + W[li][i] * r / 2 + dx, y + dy + (h ? jr(k + 40) * 2.6 : 0), rot, h ? 1 + jr(k + 80) * .07 : 1]); x += W[li][i] * r; k++; }); });
  g.save(); if (it.lay === 2) { g.translate(0, base); g.rotate(-.085); g.translate(0, -base); }
  // 文字の飾り: セットごとに1種類
  const X = ge?.tx || '', tc = ge?.tc || '#b5432f', ink = it.color || '#2b2724', each = f => { for (const [i, a] of all.entries()) { const [c, x, y, rot, zz] = a, q = X === 'pop' ? zz * (i % 2 ? .9 : 1.12) : zz; g.save(); g.translate(x, y); g.rotate(X === 'pop' ? rot * 1.8 : rot); g.scale(q, q); f(c, i); g.restore(); } }, stroke = (col, w, dx = 0, dy = 0) => each(c => { g.strokeStyle = col; g.lineWidth = w; g.strokeText(c, dx, dy); }), thin = c => { if (THIN[font]) { g.lineWidth = THIN[font]; g.strokeText(c, 0, 0); } };
  const bar = (li, ex, y0, h, col, r) => { const w = W[li].reduce((a, b) => a + b, 0) * size / 48 / 1 + ex * 2, y = base + li * size * .98; g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2, y + y0, w, h, r); g.fill(); };
  if (q2) { const Y = { ...(WST[q2] || WST.brush) }, hot = it.color && parseInt(it.color.slice(1, 3), 16) > 150, HU = HUES[q2], col = i => Y.f === 'hue' ? HU[(i + sd + (it.bi | 0)) % HU.length] : Y.f === 'soft' ? HU[(sd + (it.bi | 0)) % HU.length] : Y.f === 'ink' ? ['#b52a22', '#23498c', '#2f6b4a', '#7a3b76'][sd % 4] : hot && Y.f2 ? Y.f2 : Y.f, bb = ((Y.b || 0) * (font === 'Dela Gothic One' ? .4 : .75) + (THIN[font] || 0)) * (/[一-龠]/.test(it.word) ? .55 : 1), ln = (c, w, dx, dy) => stroke(c, w + bb, dx, dy), PL = { ink: col(0), hue: '#2f3a5c', soft: '#4a3a48' }[Y.f] || (Y.f === '#ffffff' ? '#3a5ac8' : Y.f === '#ffd21a' ? '#1d7be0' : Y.f); let lab = ''; if (X === 'label' && q2 !== 'doodle') { L.forEach((_, i) => bar(i, 13, -size * .93, size * 1.2, PL, q2 === 'paper' || q2 === 'pixel' ? 2 : 13)); if (!Y.e) { lab = q2 === 'stamp' ? '#fff7e8' : '#ffffff'; Y.s = null; } } if (X === 'mark') L.forEach((_, i) => bar(i, 9, -size * .42, size * .52, { mono: '#c9c9c9', sumi: '#d9d4c8', stamp: '#ecd9c4', pen: '#ffe27a', doodle: '#ffe27a' }[q2] || ge?.bc?.[0] || '#f7dc8a', 5)); if (Y.o) ln(Y.o[0], Y.o[1]); if (Y.s) { const [c, dx, dy] = Y.s; if (Y.e) for (let k = 1; k <= 3; k++) ln(c, Y.e[1], dx * k / 3, dy * k / 3); else each(ch => { g.fillStyle = g.strokeStyle = c; if (bb) { g.lineWidth = bb; g.strokeText(ch, dx, dy); } g.fillText(ch, dx, dy); }); } if (Y.e) ln(Y.e[0], Y.e[1]);
    each((c, i) => { g.fillStyle = g.strokeStyle = lab || (X === 'two' && i % 2 && Y.f2 ? (hot ? Y.f : Y.f2) : col(i)); if (bb) { g.lineWidth = bb; g.strokeText(c, 0, 0); } g.fillText(c, 0, 0); if (Y.clay) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.5)'; g.fillText(c, -1.6, -2); g.fillStyle = g.strokeStyle = col(i); g.fillText(c, .5, .8); g.restore(); } if (Y.st) { g.setLineDash([3.6, 3]); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,248,232,.9)'; g.strokeText(c, 0, 0); g.setLineDash([]); } }); g.restore(); return; }
  if (X === 'label') { L.forEach((_, i) => bar(i, 14, -size * .92, size * 1.2, '#fff', 13)); L.forEach((_, i) => bar(i, 10, -size * .92 + 4, size * 1.2 - 8, tc, 10)); }
  else { if (ge) L.forEach((_, i) => bar(i, -size * .34, -size * .66, size * .56, '#fff', size * .16)); /* 文字のすき間から、後ろの枠の線が見えて「すーき」のように読めるのを防ぐ */ if (X === 'mark') L.forEach((_, i) => bar(i, 11, -size * .62, size * .84, '#fff', 8)); if (X === 'edge') { stroke('#fff', 19); stroke(tc, 14); } if (X === 'white') { stroke('#fff', 17); stroke(tc, 11); } else stroke('#fff', X === 'shade' ? 12 : 10); if (X === 'mark') { L.forEach((_, i) => bar(i, 7, -size * .5, size * .6, ge.bc?.[0] || '#f7dc8a', 6)); stroke('#fff', 5); } if (X === 'shade') { stroke('#fff', 12, 3.4, 3.4); each(c => { g.fillStyle = g.strokeStyle = tc; g.save(); g.translate(3, 3); g.fillText(c, 0, 0); thin(c); g.restore(); }); } }
  each((c, i) => { g.fillStyle = g.strokeStyle = X === 'label' || X === 'white' ? '#fff' : X === 'two' && i % 2 ? tc : ink; thin(c); g.fillText(c, 0, 0); });
  g.restore();
}
const THIN = { 'Zen Kurenaido': 3.4, DotGothic16: 2.4, Yomogi: 3.6, 'Klee One': 2.6, 'Kiwi Maru': 1.6, 'Zen Antique': 1.2 }; // 細い字は、小さくても読めるように太らせる
// 1個分の全コマを作る。全コマ共通の枠で拡大縮小するので、はみ出しも位置ずれも起きない
async function renderItem(set, it, still) {
  const k = KIND[set.kind], n = k.anim && !still ? FRAMES : 1;
  if (it.word) await document.fonts.load(`48px "${set.font}"`, it.word).catch(() => {});
  const inner = await runCode(set.gen === 2 ? await charaCode(set, it) : set.chara, dress(set, it), n), q2 = set.gen === 2 && set.cfg?.q === 2, dot = set.cfg?.st === 'pixel' && !q2, ss = q2 ? 1.6 : SS, px = Math.round(280 * k.h / 180 * ss), z = px / 280, big = [];
  let x0 = px, y0 = px, x1 = 0, y1 = 0;
  for (let f = 0; f < n; f++) {
    let im = await svgImage(inner[f], px); if (dot) { const q = 107, a = canvas(q, q), h = a.getContext('2d', { willReadFrequently: true }); h.drawImage(im, 0, 0, q, q); const id = h.getImageData(0, 0, q, q), e = id.data; for (let i = 0; i < e.length; i += 4) { e[i + 3] = e[i + 3] > 120 ? 255 : 0; for (let j = 0; j < 3; j++) e[i + j] = Math.min(255, Math.round(e[i + j] / 28) * 28); } h.putImageData(id, 0, 0); const b = canvas(px, px), w = b.getContext('2d'); w.imageSmoothingEnabled = false; w.drawImage(a, 0, 0, px, px); im = b; }
    const c = canvas(px, px), g = c.getContext('2d', { willReadFrequently: true });
    if (q2) { // 絵と文字に同じ質感を付けてから、まわりに白いふちを付ける
      const st = set.cfg.st, sd = set.cfg.h | 0, px1 = st === 'pixel', art = px1 ? dots2(im, px, px, 2.75 * z) : finish2(im, px, px, set.photos ? '' : st, z, sd), layer = (a, rw, col) => { const s0 = canvas(px, px), h = s0.getContext('2d'); h.drawImage(a, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = col; h.fillRect(0, 0, px, px); for (const q of rw > 4 ? [rw * .5, rw] : [rw]) for (let k = 0; k < 20; k++) g.drawImage(s0, q * z * Math.cos(k * Math.PI / 10), q * z * Math.sin(k * Math.PI / 10)); s0.width = 0; };
      const rc = { stamp: '#fff7e8', retro: '#fbf0d8', brush: '#fffaf0', wood: '#f7eedb' }[st] || '#ffffff'; let wd = null; if (it.word) { const w0 = canvas(px, px), h = w0.getContext('2d'); h.setTransform(z, 0, 0, z, 140 * z, 70 * z); drawWord(h, it, f / n, set.font, set.cfg?.g, st, sd); wd = px1 ? dots2(w0, px, px, 1.9 * z) : ['pop', 'marker', 'stain', 'clay', 'pastel'].includes(st) ? w0 : finish2(w0, px, px, { water: 'pencil', sumi: 'brush' }[st] || st, z, sd + 3); if (wd !== w0) w0.width = 0; }
      layer(art, st === 'paper' ? 1.6 : 2.8, rc); if (wd) layer(wd, st === 'pastel' || st === 'pop' ? 3 : 5.4, rc); g.drawImage(art, 0, 0); if (wd) { if (!px1) layer(wd, 2.2, rc); g.drawImage(wd, 0, 0); wd.width = 0; } art.width = 0;
    } else {
    const sil = canvas(px, px), sg = sil.getContext('2d');
    sg.drawImage(im, 0, 0, px, px); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#fff'; sg.fillRect(0, 0, px, px);
    for (let a = 0; a < 16; a++) g.drawImage(sil, 2.6 * z * Math.cos(a * Math.PI / 8), 2.6 * z * Math.sin(a * Math.PI / 8));
    g.drawImage(im, 0, 0, px, px);
    g.setTransform(z, 0, 0, z, 140 * z, 70 * z); drawWord(g, it, f / n, set.font, set.cfg?.g); g.setTransform(1, 0, 0, 1, 0, 0); sil.width = 0; }
    const d = new Uint32Array(g.getImageData(0, 0, px, px).data.buffer);
    for (let y = 0; y < px; y++) for (let x = 0, o = y * px; x < px; x++) if (d[o + x] >>> 24 > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    big.push(c); // iPhoneは画像用メモリが少ないので、使い終わった分をすぐ返す
  }
  if (x1 <= x0) throw new Error('何も描かれていません');
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, s = Math.min((k.w - 2 * k.pad) / bw, (k.h - 2 * k.pad) / bh, 1.25 / ss);
  return big.map(c => { const o = canvas(k.w, k.h), g = o.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
    g.drawImage(c, x0, y0, bw, bh, (k.w - bw * s) / 2, (k.h - bh * s) / 2, bw * s, bh * s); c.width = 0; return o; });
}

// ---- 書き出し ----
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
function join(a) { const o = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; }
const u32 = (...v) => { const b = new Uint8Array(v.length * 4), d = new DataView(b.buffer); v.forEach((x, i) => d.setUint32(i * 4, x)); return b; };
const chunk = (type, data) => { const b = join([new TextEncoder().encode(type), data]); return join([u32(data.length), b, u32(crc(b))]); };
function packFrame(px, w, h) { // 各行でフィルタなし/上との差分の小さい方を選ぶ
  const o = new Uint8Array(h * (w * 4 + 1)), W = w * 4;
  for (let y = 0; y < h; y++) { const s = y * W, d = y * (W + 1); let a = 0, b = 0;
    if (y) for (let i = 0; i < W; i++) { a += px[s + i] ? 1 : 0; b += px[s + i] !== px[s + i - W] ? 1 : 0; }
    const up = y && b < a; o[d] = up ? 2 : 0;
    for (let i = 0; i < W; i++) o[d + 1 + i] = up ? px[s + i] - px[s + i - W] : px[s + i]; }
  return pako.deflate(o, { level: 9 });
}
function png(list, w, h, ms, loops) {
  const out = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', join([u32(w, h), new Uint8Array([8, 6, 0, 0, 0])])), chunk('pHYs', join([u32(2835, 2835), new Uint8Array([1])]))];
  const many = list.length > 1; let q = 0;
  if (many) out.push(chunk('acTL', u32(list.length, loops)));
  list.forEach((p, i) => { const z = packFrame(p, w, h);
    if (many) out.push(chunk('fcTL', join([u32(q++, w, h, 0, 0), new Uint8Array([ms >> 8, ms & 255, 1000 >> 8, 1000 & 255, 0, 0])])));
    out.push(i ? chunk('fdAT', join([u32(q++), z])) : chunk('IDAT', z)); });
  out.push(chunk('IEND', new Uint8Array())); return join(out);
}
function encode(cs, kb) {
  const w = cs[0].width, h = cs[0].height, raw = cs.map(c => new Uint8Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer));
  let b = png(raw, w, h, 1000 / FRAMES, LOOPS);
  for (const n of [256, 160, 96, 48]) { if (b.length <= kb * 1000) break;
    b = png(UPNG.quantize(raw.map(r => r.slice().buffer), n).bufs.map(x => new Uint8Array(x)), w, h, 1000 / FRAMES, LOOPS); }
  if (b.length > kb * 1000) throw new Error('容量が上限を超えました');
  return b;
}
function fitTo(c, w, h, p) {
  const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data; let a = W, b = H, x = 0, y = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 24) { a = Math.min(a, i); x = Math.max(x, i); b = Math.min(b, j); y = Math.max(y, j); }
  const bw = x - a + 1, bh = y - b + 1, s = Math.min((w - 2 * p) / bw, (h - 2 * p) / bh), o = canvas(w, h), g = o.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.drawImage(c, a, b, bw, bh, (w - bw * s) / 2, (h - bh * s) / 2, bw * s, bh * s); return o;
}
function zip(files) { // 無圧縮ZIP
  const parts = [], dir = []; let off = 0;
  const le = (...p) => { const b = new Uint8Array(p.reduce((s, [, n]) => s + n, 0)), d = new DataView(b.buffer); let o = 0; for (const [v, n] of p) { n === 4 ? d.setUint32(o, v, true) : d.setUint16(o, v, true); o += n; } return b; };
  for (const [name, data] of files) { const nm = new TextEncoder().encode(name), c = crc(data), D = ((new Date().getFullYear() - 1980) << 9) | ((new Date().getMonth() + 1) << 5) | new Date().getDate();
    const mid = [[20, 2], [0, 2], [0, 2], [0, 2], [D, 2], [c, 4], [data.length, 4], [data.length, 4], [nm.length, 2], [0, 2]];
    const head = join([le([0x04034b50, 4], ...mid), nm]); parts.push(head, data);
    dir.push(join([le([0x02014b50, 4], [20, 2], ...mid, [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]), nm])); off += head.length + data.length; }
  const d = join(dir); return join([...parts, d, le([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [d.length, 4], [off, 4], [0, 2])]);
}
const width = s => [...(s || '')].reduce((n, c) => n + (c.codePointAt(0) < 0x2000 ? 1 : 2), 0);
// 申請文の気になるところ。画像の保存は止めずに、知らせるだけにする
const textNote = s => { const long1 = [['title_ja', 40, 'タイトル'], ['title_en', 40, '英語のタイトル'], ['desc_ja', 160, '説明'], ['desc_en', 160, '英語の説明'], ['copyright', 50, 'コピーライト']].filter(([f, l]) => width(s[f]) > l).map(x => x[2]); return [s.copyright ? '' : 'コピーライトがまだ空です。「申請文」で名前を入れてください。', long1.length ? `${long1.join('、')}が長すぎます。申請するときに短くしてください。` : ''].filter(Boolean).join(' '); };
async function exportZip(set, frames, tick = () => {}) {
  const k = KIND[set.kind], files = [], bad = [];
  if (!k.counts.includes(set.items.length)) bad.push(`${set.items.length}個では申請できません`);
  if (bad.length) throw new Error('直す必要があります: ' + bad.join('、'));
  for (let i = 0; i < frames.length; i++) { files.push([String(i + 1).padStart(k.digits, '0') + '.png', encode(frames[i], k.kb)]); tick(i + 1); await new Promise(r => setTimeout(r)); }
  const top = frames[set.face || 0]; files.push(['tab.png', encode([fitTo(top[0], 96, 74, 2)], 1000)]);
  if (k.digits === 2) files.push(['main.png', encode(k.anim ? top.map(c => { const o = canvas(240, 240), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; const h = 240 * k.h / k.w; g.drawImage(c, 0, (240 - h) / 2, 240, h); return o; }) : [fitTo(top[0], 240, 240, 6)], 1000)]);
  return zip(files);
}
function sheet(frames, k, dark) { // 見直し用の一覧画像
  const cols = 4, w = k.w + 12, h = k.h + 12, rows = Math.ceil(frames.length / cols), o = canvas(cols * w, rows * h), g = o.getContext('2d');
  g.fillStyle = dark ? '#1b1d21' : '#8fb3d9'; g.fillRect(0, 0, o.width, o.height);
  frames.forEach((f, i) => f && g.drawImage(f[Math.min(2, f.length - 1)], i % cols * w + 6, Math.floor(i / cols) * h + 6)); return o;
}
