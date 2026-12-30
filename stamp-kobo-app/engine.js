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
function drawWord(g, it, t, font, ge) {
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
  const inner = await runCode(set.gen === 2 ? await charaCode(set, it) : set.chara, dress(set, it), n), dot = set.cfg?.st === 'pixel', px = Math.round(280 * k.h / 180 * SS), z = px / 280, big = [];
  let x0 = px, y0 = px, x1 = 0, y1 = 0;
  for (let f = 0; f < n; f++) {
    let im = await svgImage(inner[f], px); if (dot) { const q = 107, a = canvas(q, q), h = a.getContext('2d', { willReadFrequently: true }); h.drawImage(im, 0, 0, q, q); const id = h.getImageData(0, 0, q, q), e = id.data; for (let i = 0; i < e.length; i += 4) { e[i + 3] = e[i + 3] > 120 ? 255 : 0; for (let j = 0; j < 3; j++) e[i + j] = Math.min(255, Math.round(e[i + j] / 28) * 28); } h.putImageData(id, 0, 0); const b = canvas(px, px), w = b.getContext('2d'); w.imageSmoothingEnabled = false; w.drawImage(a, 0, 0, px, px); im = b; }
    const c = canvas(px, px), g = c.getContext('2d', { willReadFrequently: true });
    const sil = canvas(px, px), sg = sil.getContext('2d');
    sg.drawImage(im, 0, 0, px, px); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#fff'; sg.fillRect(0, 0, px, px);
    for (let a = 0; a < 16; a++) g.drawImage(sil, 2.6 * z * Math.cos(a * Math.PI / 8), 2.6 * z * Math.sin(a * Math.PI / 8));
    g.drawImage(im, 0, 0, px, px);
    g.setTransform(z, 0, 0, z, 140 * z, 70 * z); drawWord(g, it, f / n, set.font, set.cfg?.g); g.setTransform(1, 0, 0, 1, 0, 0);
    const d = new Uint32Array(g.getImageData(0, 0, px, px).data.buffer);
    for (let y = 0; y < px; y++) for (let x = 0, o = y * px; x < px; x++) if (d[o + x] >>> 24 > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    sil.width = 0; big.push(c); // iPhoneは画像用メモリが少ないので、使い終わった分をすぐ返す
  }
  if (x1 <= x0) throw new Error('何も描かれていません');
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, s = Math.min((k.w - 2 * k.pad) / bw, (k.h - 2 * k.pad) / bh, 1.25 / SS);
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
