// 手描き風の描画ヘルパー。draw.html から読み込み、SVG文字列を組み立てる。
// boil(コマ番号) を呼ぶと線がわずかに揺れ、手描きアニメの質感になる。
let _boil = 0;
function boil(n) { _boil = n; }
function rnd(seed) { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function noise(seed, u) { const i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f);
  return rnd(seed + i * 17.3) * (1 - s) + rnd(seed + (i + 1) * 17.3) * s; }
// 制御点を滑らかな曲線にする (Catmull-Rom)
function curve(pts, closed = false, step = 14) {
  const n = pts.length, out = [], g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    for (let k = 0; k < step; k++) { const t = k / step, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
const P = p => p.map(q => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('L');
function fill(pts, color, { closed = true, extra = '' } = {}) { return `<path d="M${P(curve(pts, closed))}Z" fill="${color}" ${extra}/>`; }
// 強弱のある筆線。taper: 両端を細くする / closed: 閉じた輪郭
function brush(pts, { w = 5, color = '#2b2724', closed = false, seed = 1, taper = !closed, wob = .5, min = .55 } = {}) {
  const c = curve(pts, closed), n = c.length, L = [], R = [], s = seed + _boil * 31;
  for (let i = 0; i < n; i++) {
    const a = c[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = c[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const u = i / (n - 1), lp = closed ? .5 - .5 * Math.cos(u * 2 * Math.PI) : 1;
    let h = w / 2 * (min + (1 - min) * 1.5 * (closed ? noise(seed, u * 5) * lp + noise(seed, 0) * (1 - lp) : noise(seed, u * 4)));
    if (taper) h *= Math.min(1, .3 + 3.2 * Math.min(u, 1 - u));
    const o = (noise(s, u * 9) - .5) * wob * (closed ? Math.min(1, lp * 6) : 1);
    const x = c[i][0] - dy * o, y = c[i][1] + dx * o;
    L.push([x - dy * h, y + dx * h]); R.push([x + dy * h, y - dx * h]);
  }
  if (closed) return `<path fill-rule="evenodd" fill="${color}" d="M${P(L)}ZM${P(R)}Z"/>`;
  return `<path fill="${color}" stroke="${color}" stroke-width=".8" stroke-linejoin="round" d="M${P(L.concat(R.reverse()))}Z"/>`;
}
// 白フチ付きの手描き文字。暗い背景のトークでも読めるよう必ずフチを付ける。
function word(txt, x, y, size, { color = '#2b2724', font = 'Potta', rot = 0, halo = 9, each = null, gap = 0 } = {}) {
  const ch = [...txt], adv = size * .92 + gap, x0 = x - adv * (ch.length - 1) / 2;
  const at = (c, i) => { const [dx, dy, r] = each ? each(i) : [0, 0, 0];
    return `<text transform="translate(${x0 + i * adv + dx} ${y + dy}) rotate(${r + (rnd(i + ch.length) - .5) * 7})" text-anchor="middle">${c}</text>`; };
  const g = ch.map(at).join('');
  return `<g transform="rotate(${rot} ${x} ${y})" font-family="${font}" font-size="${size}"><g fill="#fff" stroke="#fff" stroke-width="${halo}" stroke-linejoin="round">${g}</g><g fill="${color}">${g}</g></g>`;
}
const ring = (cx, cy, rx, ry, n = 12) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
function heart(x, y, s, color) { return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-14 -1 -9 -11 -3 -9C-1 -8 0 -6 0 -5C1 -8 3 -10 6 -9C12 -7 11 1 0 9Z" fill="${color}" stroke="#fff" stroke-width="${3 / s}" paint-order="stroke"/>`; }
// 絵全体に白フチを付ける。ダークモードでも墨の輪郭が沈まない。中身全体を包んで使う。
function outline(inner, r = 2.4) { return `<defs><filter id="ol" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/><feGaussianBlur in="d" stdDeviation=".7" result="b"/><feComponentTransfer in="b" result="e"><feFuncA type="linear" slope="2.4" intercept="-.6"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="e" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#ol)">${inner}</g>`; }
