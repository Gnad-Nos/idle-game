// Nhân vật pixel vẽ bằng code: mỗi người là một lưới SW x SH ô, dựng một lần rồi nhớ. Không cần file ảnh.
// Mỗi phần (tóc, áo, vũ khí…) là một tập ô; part() tự thêm viền tối và ba sắc độ.
const SW = 80, SH = 60, FOOT_X = 28, FOOT_Y = 55; // chỗ hai chân trong lưới
const TIER_COL = ['#9aa0b8', '#4f9dff', '#b56bff', '#ffb340']; // áo choàng theo phẩm

// hair, hat: kiểu tóc và mũ. top, leg: màu áo, quần. w: vũ khí. Thứ tự theo mã nhân vật (chủng tộc * 4 + phẩm).
const LOOKS = [
  // Người
  {skin: '#f4c9a0', hair: 'short', hc: '#6b4028', eye: '#5a3418', top: '#4c78cf', leg: '#3d3a5c', w: 'sword'},
  {skin: '#f8d2b0', hair: 'pony', hc: '#c8553a', eye: '#2f7a5a', top: '#3fa08c', leg: '#5b4636', w: 'sword', skirt: 1},
  {skin: '#eebb90', hair: 'spiky', hc: '#2f2f48', eye: '#8a3030', top: '#8f9bb8', leg: '#39405e', w: 'sword', plate: 1, band: '#d8453e'},
  {skin: '#f8d2b0', hair: 'spiky', hc: '#f3c04a', eye: '#2a6fc0', top: '#f0dfb0', leg: '#6a4a3a', w: 'great', plate: 1, hat: 'crown', trim: '#e8a62c'},
  // Tiên
  {skin: '#f9dcc0', hair: 'short', hc: '#e6cf6a', eye: '#3a8a4a', top: '#5fa858', leg: '#6b5238', w: 'bow', hat: 'leaf'},
  {skin: '#f6e2d6', hair: 'long', hc: '#a9cfe6', eye: '#3c78b8', top: '#5a86b8', leg: '#3d4a70', w: 'bow', skirt: 1},
  {skin: '#f3dcd8', hair: 'long', hc: '#d9d3ee', eye: '#7a4fc0', top: '#6a4fa8', leg: '#3a2f60', w: 'bow', skirt: 1, hat: 'moon'},
  {skin: '#f9dcc0', hair: 'long', hc: '#38b8a8', eye: '#c08a20', top: '#eef0f4', leg: '#4a8a90', w: 'bow', skirt: 1, hat: 'gem', trim: '#f0b83a'},
  // Người lùn
  {skin: '#e8b48a', beard: '#8d8f98', eye: '#3a3a48', top: '#7c6a58', leg: '#4a4038', w: 'hammer', hat: 'cap', metal: '#9aa0ac'},
  {skin: '#d9a27c', beard: '#33303a', eye: '#c05a20', top: '#a8522e', leg: '#3a3238', w: 'hammer', hat: 'cap', metal: '#5a5a68'},
  {skin: '#eab88e', beard: '#d8743a', eye: '#3a6a4a', top: '#4a7a6a', leg: '#4a3a30', w: 'hammer', hat: 'horns', metal: '#cf8a4a'},
  {skin: '#eab88e', beard: '#eceaf0', eye: '#2a6fc0', top: '#8a98b8', leg: '#3f4560', w: 'hammer', hat: 'horns', metal: '#e8b23c', plate: 1, trim: '#e8b23c'},
  // Orc
  {skin: '#86b85a', hair: 'bald', eye: '#5a3010', top: '#8a5f3c', leg: '#5a4632', w: 'axe'},
  {skin: '#79ad66', hair: 'mohawk', hc: '#d8503c', eye: '#7a2a18', top: '#6a5a78', leg: '#4a3c34', w: 'axe'},
  {skin: '#8fae4e', hair: 'knot', hc: '#2c2830', eye: '#a03018', top: '#a04a38', leg: '#40384a', w: 'hammer', plate: 1, metal: '#8a90a0'},
  {skin: '#4f7d5c', hair: 'mohawk', hc: '#ece6f0', eye: '#ff4a3a', top: '#3a3648', leg: '#2c2a38', w: 'axe', plate: 1, trim: '#e8a62c'},
  // Long nhân
  {skin: '#69b06a', belly: '#e6dfa0', horn: '#efe6cc', eye: '#5a3010', top: '#8a6a42', leg: '#5a4a38', w: 'spear'},
  {skin: '#8b8fa3', belly: '#d2d0da', horn: '#4a4658', eye: '#d06020', top: '#4a5478', leg: '#363a54', w: 'spear'},
  {skin: '#d8574a', belly: '#f6c78a', horn: '#f3e6c8', eye: '#6a2010', top: '#6a4a98', leg: '#40305c', w: 'spear', wing: '#a83a48'},
  {skin: '#f0913a', belly: '#ffe49a', horn: '#fff3d0', eye: '#a02a10', top: '#a02c34', leg: '#5a2030', w: 'spear', wing: '#d84a2e', plate: 1, trim: '#ffcf4a'},
  // Tinh linh
  {skin: '#7cc4f0', glow: '#d8f2ff', eye: '#1c4a80', w: 'orb', wisp: 'drop'},
  {skin: '#8fe0b8', glow: '#e2ffe8', eye: '#1c6a50', w: 'orb', wisp: 'wind'},
  {skin: '#f2d65c', glow: '#fff8cc', eye: '#8a4a18', w: 'orb', wisp: 'star'},
  {skin: '#4a3f78', glow: '#9a80e8', eye: '#ffe08a', w: 'orb', wisp: 'shadow'},
];

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// Lưới màu của một nhân vật. bob: 0 hoặc 1 (nhịp thở). arm: 0..1 độ vung tay.
function heroGrid(id, bob = 0, arm = 0) {
  const g = Array(SW * SH).fill(null), L = LOOKS[id], race = id >> 2, tier = id & 3;
  const put = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < SW && y < SH) g[y * SW + x] = col; };
  const area = test => { const s = new Set(); for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (test(x, y)) s.add(y * SW + x); return s; };
  const ell = (cx, cy, rx, ry) => area((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
  const seg = (x0, y0, x1, y1, w) => area((x, y) => {
    const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= w / 2;
  });
  const poly = (...p) => area((x, y) => {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
    return r;
  });
  const join = (...s) => new Set(s.flatMap(a => [...a])), cut = (a, b) => new Set([...a].filter(i => !b.has(i)));
  const part = (s, col, flat = false) => {
    if (!s.size) return;
    const xs = [...s].map(i => i % SW), ys = [...s].map(i => Math.floor(i / SW));
    const x0 = Math.min(...xs), w = Math.max(...xs) - x0 + 1, y0 = Math.min(...ys), h = Math.max(...ys) - y0 + 1;
    const ink = mix(col, '#140b20', 0.8), dark = mix(col, '#2b1850', 0.34), lite = mix(col, '#fff6d0', 0.4);
    for (const i of s) for (const d of [1, -1, SW, -SW]) if (!s.has(i + d) && (d * d > 1 || Math.floor(i / SW) === Math.floor((i + d) / SW))) g[i + d] = ink;
    for (const i of s) { // sáng từ trên bên phải, phía cột đèn và trăng
      const u = (i % SW - x0 + 0.5) / w, v = (Math.floor(i / SW) - y0 + 0.5) / h, k = v * 0.75 + (1 - u) * 0.5;
      g[i] = flat ? col : k > 0.86 ? dark : k < 0.34 ? lite : col;
    }
  };
  const dwarf = race === 2, orc = race === 3, drake = race === 4, ghost = race === 5;
  const low = dwarf ? 5 : orc ? -1 : 0, wide = dwarf ? 3 : orc ? 3 : 0;
  const hy = 27 + low + bob, ty = 37 + low + bob, hip = 47 + (dwarf ? 2 : 0); // tâm đầu, vai, hông
  const metal = L.metal ?? '#c9d2e4', trim = L.trim ?? '#d9a441', cape = TIER_COL[tier];

  // ---- vũ khí: ang 0 là chĩa lên, P(l, s) là điểm cách tay l theo cán, s theo ngang
  const reach = {bow: 5, spear: 6, hammer: 4, axe: 4}[L.w] ?? 1;
  const hand = [39 + wide + reach + arm * 4, 44 + low * 0.6 + bob - arm * 3], ang = {bow: 0.1, spear: 0.32 + arm * 1.2, hammer: 0.8 + arm * 0.9, axe: 0.55 + arm * 1.1}[L.w] ?? 0.5 + arm * 1.2;
  const dx = Math.sin(ang), dy = -Math.cos(ang), P = (l, s = 0) => [hand[0] + dx * l - dy * s, hand[1] + dy * l + dx * s];
  const rod = (a, b, w, s = 0, s2 = s) => seg(...P(a, s), ...P(b, s2), w);
  const weapon = () => {
    if (L.w === 'sword' || L.w === 'great') {
      const big = L.w === 'great', len = big ? 22 : 18;
      part(rod(3, len, big ? 4 : 2.6), big ? '#ffe9a8' : '#dbe4f4'); part(rod(-3, 1, 1.5), '#7a4a2c'); part(rod(2, 2, 1.6, big ? -4 : -3, big ? 4 : 3), trim);
    } else if (L.w === 'bow') {
      const pts = [-11, -7, 0, 7, 11].map((l, i) => P(l, [-3, 1, 3, 1, -3][i] + 1)), pull = P(0, -3 - arm * 5);
      for (const [a, b] of [[pts[0], pull], [pull, pts[4]]]) for (const i of seg(...a, ...b, 0.9)) g[i] = '#f4f0e0';
      part(join(...pts.slice(1).map((p, i) => seg(...pts[i], ...p, 2.2))), tier === 3 ? '#f0b83a' : tier === 2 ? '#b9a8f0' : '#a8703c');
      if (arm > 0.3) for (const i of seg(...pull, pull[0] + 14, pull[1], 1)) g[i] = '#fff6d0';
    } else if (L.w === 'hammer') {
      part(rod(-4, 11, 2), '#7a5234'); part(join(rod(12, 12, 6, -4, 4), rod(14, 14, 6, -4, 4)), metal);
    } else if (L.w === 'axe') {
      part(rod(-5, 16, 2), '#7a5234'); part(poly(P(8, 1), P(5, 8), P(11, 9.5), P(17, 8), P(14, 1)), tier === 3 ? '#b8c4e0' : '#aab4c8');
      if (tier > 1) part(poly(P(9, -1), P(7, -6), P(15, -6), P(13, -1)), '#aab4c8');
    } else if (L.w === 'spear') {
      part(rod(-11, 15, 1.8), '#8a6038'); part(poly(P(14, -3), P(23, 0), P(14, 3)), tier === 3 ? '#ffd45a' : '#d3dcec');
      if (tier > 1) part(rod(14, 14, 1.6, -4, 4), trim);
    } else {
      const [ox, oy] = [hand[0] + 5 + arm * 7, hand[1] - 5 - arm * 3];
      part(ell(ox, oy, 3.6, 3.6), L.glow); put(ox + 1, oy - 1, '#ffffff'); put(ox, oy - 2, '#ffffff');
    }
  };

  if (ghost) {
    // thân là giọt sáng thuôn về sau, không có chân
    const body = join(ell(28, 40 + bob, 8, 9), poly([20, 40 + bob], [36, 41 + bob], [32, 50], [22, 53], [12 + bob * 2, 55], [18, 49]));
    if (tier === 3) part(poly([17, 34 + bob], [37, 34 + bob], [40, 48], [34, 45], [30, 53], [24, 47], [16, 55], [16, 45]), '#2f2850');
    part(body, L.skin);
    for (const i of ell(30, 43 + bob, 3.5, 4)) g[i] = L.glow;
    const head = ell(30, 26 + bob, 12, 11);
    const top = {drop: poly([19, 23 + bob], [24, 14 + bob], [33, 4 + bob], [35, 13 + bob], [41, 23 + bob]),
      wind: join(poly([18, 27 + bob], [8, 20 + bob], [22, 17 + bob]), poly([19, 21 + bob], [13, 9 + bob], [30, 15 + bob]), poly([25, 17 + bob], [29, 5 + bob], [39, 19 + bob])),
      star: join(poly([24, 18 + bob], [30, 3 + bob], [36, 18 + bob]), poly([19, 30 + bob], [9, 20 + bob], [24, 18 + bob]), poly([36, 18 + bob], [50, 18 + bob], [41, 30 + bob])),
      shadow: join(poly([18, 28 + bob], [17, 10 + bob], [29, 15 + bob]), poly([31, 15 + bob], [42, 9 + bob], [42, 28 + bob]))}[L.wisp];
    part(join(head, top), L.skin);
    if (L.wisp === 'shadow') for (const i of ell(31, 28 + bob, 8.5, 6.5)) g[i] = '#1d1736';
    else for (const i of ell(32, 29 + bob, 8, 6)) if (g[i] !== null) g[i] = mix(L.skin, L.glow, 0.65);
  } else {
    // ---- sau lưng
    if (L.wing) for (const s of [0, 1]) part(poly([22, 38 + bob], [6 + s * 3, 22 + s * 3 + bob - arm * 3], [5 + s * 3, 33 + bob], [9 + s * 2, 32 + bob], [9 + s * 2, 40 + bob], [14 + s, 38 + bob], [16, 45 + bob]), s ? L.wing : mix(L.wing, '#2b1850', 0.35));
    if (drake) part(join(seg(22, 46, 13, 50, 6), seg(13, 50, 7, 47, 4), seg(7, 47, 5, 42, 2.4)), L.skin);
    if (!L.wing) part(poly([24 - wide, ty - 2], [30, ty], [26, hip + 5], [7 - wide - bob, hip + 6], [13 - wide, ty + 5]), cape);
    if (L.hair === 'long') part(join(ell(22, hy + 3, 9, 11), poly([13, hy], [27, hy], [25, hy + 19], [20, hy + 16], [15, hy + 20])), L.hc);
    if (L.hair === 'pony') part(join(seg(18, hy - 3, 10, hy + 1, 6), seg(10, hy + 1, 8, hy + 11, 5), seg(8, hy + 11, 11, hy + 15, 2.5)), L.hc);
    // ---- chân, thân
    const boot = mix(L.leg, '#6a4020', 0.45);
    for (const [x, d] of [[32 + wide * 0.6, 1], [24 - wide * 0.6, 0]]) {
      part(seg(x, hip - 1, x, FOOT_Y - 4, dwarf || orc ? 6 : 4.6), d ? mix(L.leg, '#140b20', 0.3) : L.leg);
      part(join(seg(x - 0.5, FOOT_Y - 2, x + 2.5, FOOT_Y - 2, 4)), d ? mix(boot, '#140b20', 0.3) : boot);
    }
    const a = 21 - wide, b = 34 + wide;
    part(L.skirt ? poly([a + 1, ty - 1], [b, ty - 1], [b, ty + 6], [b + 3, hip + 4], [a - 3, hip + 4], [a, ty + 6]) : poly([a, ty - 1], [b + 1, ty - 1], [b, hip + 1], [a + 0.5, hip + 1]), L.top);
    if (drake) for (const i of ell(31, ty + 5, 3.5, 5)) if (g[i]) g[i] = L.belly;
    for (let x = a + 1; x <= b - 1; x++) { put(x, hip - 2 + (L.skirt ? -1 : 0), mix(L.top, '#3a2010', 0.7)); }
    put(29, hip - 2 - (L.skirt ? 1 : 0), trim); put(30, hip - 2 - (L.skirt ? 1 : 0), trim);
    if (L.skirt || L.trim) for (let y = ty; y < hip - 3; y++) put(30, y, L.trim ?? mix(L.top, '#ffffff', 0.45));
    // tay gần: buông sau hông
    part(seg(a, ty + 2, a - 3 - arm * 2, ty + 8, orc ? 5 : 4), orc || drake ? L.skin : L.top);
    part(ell(a - 3.5 - arm * 2, ty + 10, 2.2, 2.2), L.skin);
    if (L.plate) { part(ell(a + 0.5, ty + 1, 4, 3.4), L.trim ?? metal); part(ell(b - 0.5, ty + 1, 3.4, 3), L.trim ?? metal); }

    // ---- đầu
    if (race === 1) part(poly([21, hy - 1], [8, hy - 7], [13, hy + 1], [20, hy + 5]), L.skin);
    if (orc) part(poly([19, hy - 1], [10, hy - 5], [13, hy + 2], [20, hy + 4]), L.skin);
    if (drake) { part(join(seg(24, hy - 8, 17, hy - 13, 4), seg(17, hy - 13, 12, hy - 14, 2.4)), L.horn); }
    const head = drake ? join(ell(29, hy - 1, 11, 9.5), ell(38, hy + 4, 6, 4.6)) : orc ? join(ell(30, hy, 11.5, 9.5), ell(32, hy + 5, 9.5, 5.5)) : ell(30, hy, 11.5, 10.5);
    part(head, L.skin);
    if (drake) {
      for (const i of ell(38, hy + 6.5, 5, 2.4)) if (head.has(i)) g[i] = L.belly;
      put(41, hy + 2, mix(L.skin, '#140b20', 0.7)); part(join(seg(31, hy - 9, 26, hy - 15, 4), seg(26, hy - 15, 20, hy - 18, 2.4)), L.horn);
      for (let i = 0; i < 3; i++) { put(20 + i, hy + 2 - i * 3, mix(L.skin, '#2b1850', 0.4)); put(21 + i, hy + 2 - i * 3, mix(L.skin, '#2b1850', 0.4)); }
    }
    // tóc: chụp lên đầu, chừa khuôn mặt
    const face = ell(33, hy + 4.5, 9.5, 8.5);
    const cap = cut(ell(29, hy - 2.5, 13, 11.5), join(face, area((x, y) => y > hy + 7)));
    const bangs = poly([22, hy - 7], [43, hy - 6], [40, hy], [37, hy - 3], [34, hy + 0.5], [31, hy - 3], [27, hy + 2], [23, hy + 5]);
    if (['short', 'spiky', 'long', 'pony'].includes(L.hair)) {
      const spikes = L.hair !== 'spiky' ? new Set() : join(poly([16, hy - 2], [9, hy - 9], [21, hy - 9]), poly([18, hy - 8], [15, hy - 18], [28, hy - 12]), poly([24, hy - 11], [27, hy - 21], [35, hy - 11]), poly([32, hy - 11], [41, hy - 17], [41, hy - 5]));
      part(join(cap, bangs, spikes), L.hc);
      for (let x = 23; x < 38; x++) if (x % 5) put(x, hy - 9 + Math.abs(x - 31) * 0.18, mix(L.hc, '#fff6d0', 0.62)); // vệt bóng
    }
    if (L.hair === 'mohawk') part(poly([15, hy - 2], [13, hy - 11], [20, hy - 10], [21, hy - 17], [27, hy - 13], [32, hy - 18], [34, hy - 12], [40, hy - 13], [38, hy - 7], [27, hy - 8], [20, hy - 4]), L.hc);
    if (L.hair === 'knot') { part(join(ell(25, hy - 13, 4, 4), seg(23, hy - 15, 16, hy - 12, 3)), L.hc); part(cut(ell(29, hy - 3, 12.4, 9.5), area((x, y) => y > hy - 5)), L.hc); }
    if (orc) { // miệng và răng nanh
      for (let x = 29; x < 40; x++) put(x, hy + 9, mix(L.skin, '#140b20', 0.7));
      for (const x of [30, 38]) for (const [k, y] of [[0, 8], [0, 7], [1, 8], [0, 6]]) put(x + k, hy + y, '#fff6e0');
    }
    if (L.band) { part(cut(seg(18, hy - 3, 42, hy - 4, 2.4), new Set()), L.band); part(poly([18, hy - 4], [9, hy - 2], [10, hy + 3], [18, hy - 1]), L.band); }
    if (L.beard) {
      part(join(ell(32, hy + 10, 9.5, 6), poly([22, hy + 6], [42, hy + 6], [39, hy + 16], [34, hy + 20], [28, hy + 16])), L.beard);
      for (const x of tier === 1 ? [] : [30, 37]) { put(x, hy + 14, tier > 1 ? trim : mix(L.beard, '#2b1850', 0.5)); put(x, hy + 15, tier > 1 ? trim : mix(L.beard, '#2b1850', 0.5)); }
      part(ell(35, hy + 5.6, 2.2, 1.7), mix(L.skin, '#d86a4a', 0.3)); // mũi
    }
    // ---- đội đầu
    if (L.hat === 'cap' || L.hat === 'horns') {
      if (L.hat === 'horns') for (const s of [-1, 1]) part(join(seg(30 + s * 10, hy - 6, 30 + s * 16, hy - 9, 4.4), seg(30 + s * 16, hy - 9, 30 + s * 17, hy - 16, 2.6)), '#f3ead2');
      part(cut(ell(30, hy - 2, 13, 11.5), area((x, y) => y > hy - 5)), metal); part(seg(17.5, hy - 5, 42.5, hy - 5, 2.6), mix(metal, '#2b1850', 0.25));
      part(seg(30, hy - 13, 30, hy - 5, 2), mix(metal, '#fff6d0', 0.35), true);
    }
    if (L.hat === 'crown') part(poly([20, hy - 7], [18, hy - 15], [24, hy - 11], [29, hy - 18], [34, hy - 11], [41, hy - 15], [40, hy - 7]), '#ffc93c');
    if (L.hat === 'leaf') { part(poly([24, hy - 11], [13, hy - 17], [18, hy - 7]), '#6cc05a'); part(poly([25, hy - 11], [24, hy - 20], [32, hy - 13]), '#86d468'); }
    if (L.hat === 'moon') { part(cut(ell(35, hy - 11, 4.6, 4.6), ell(37.5, hy - 13, 4, 4)), '#ffe48a', true); }
    if (L.hat === 'gem') { part(seg(19, hy - 5, 41, hy - 6, 1.8), '#f0b83a'); part(ell(35, hy - 6, 2.2, 2.6), '#ff6a5a'); }
  }
  // ---- mắt, má, miệng
  const ey = hy + (ghost ? 0 : dwarf ? 0 : 1), white = L.wisp === 'shadow' || L.eye === '#ff4a3a';
  for (const x of drake ? [30, 36] : [30, 37]) {
    if (white) { for (let y = 0; y < 3; y++) for (let k = 0; k < 2; k++) put(x + k, ey + y + 1, y === 0 ? '#ffffff' : L.eye); continue; }
    for (let y = 0; y < 5; y++) for (let k = 0; k < 3; k++) if (!(k === 0 && y === 4)) put(x + k, ey + y - 1, y < 2 ? '#1d1226' : y > 3 ? mix(L.eye, '#ffffff', 0.25) : L.eye);
    put(x + 2, ey, '#ffffff'); put(x + 2, ey - 1, '#ffffff'); put(x, ey + 2, '#1d1226');
  }
  if (!white && !drake && !L.beard && !orc) for (const x of [28, 40]) { put(x, ey + 5, mix(L.skin, '#ff6a6a', 0.45)); put(x + 1, ey + 5, mix(L.skin, '#ff6a6a', 0.45)); }
  if (!L.beard && !drake && !white) { put(35, ey + 6, mix(L.skin, '#5a1a20', 0.7)); if (!orc) put(34, ey + 6, mix(L.skin, '#5a1a20', 0.7)); }
  if (orc || dwarf) for (const x of [29, 30, 31, 32, 37, 38, 39, 40]) for (let y = 0; y <= orc; y++) put(x, ey - 2 - y + (x === 32 || x === 37 ? 1 : 0), mix(L.beard ?? L.skin, '#140b20', L.beard ? 0.2 : 0.65)); // chân mày

  // ---- tay cầm vũ khí, ở trước cùng
  weapon();
  if (!ghost) {
    const sx = 34 + wide, sy = ty + 3;
    part(seg(sx, sy, hand[0] - 2, hand[1], orc ? 5 : 4), orc || drake ? L.skin : mix(L.top, '#ffffff', 0.08));
    part(ell(hand[0], hand[1], 2.4, 2.4), L.skin);
  } else part(ell(hand[0] - 3, hand[1] - 1, 2.4, 2.2), L.skin);
  return g;
}

const gridCanvas = (g, w, h) => {
  const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = w; k.height = h;
  for (let i = 0; i < w * h; i++) if (g[i]) { x.fillStyle = g[i]; x.fillRect(i % w, Math.floor(i / w), 1, 1); }
  return k;
};
const heroFrames = {};
// 2 nhịp thở x 4 nấc vung tay, dựng khi cần.
function heroSprite(id, bob = 0, arm = 0) {
  const a = Math.round(arm * 3);
  return heroFrames[id + '/' + bob + '/' + a] ??= gridCanvas(heroGrid(id, bob, a / 3), SW, SH);
}
// Biến hình đang vẽ trơn trên khung k thành pixel: bỏ nét mờ ở rìa, sáng tối theo nấc, thêm viền.
function pixelate(k) {
  const w = k.width, h = k.height, x = k.getContext('2d', {willReadFrequently: true}), im = x.getImageData(0, 0, w, h), d = im.data;
  const solid = new Uint8Array(w * h);
  let top = h, low = 0;
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 110) { solid[i] = 1; const y = Math.floor(i / w); top = Math.min(top, y); low = y; }
  for (let i = 0; i < w * h; i++) {
    const X = i % w, o = i * 4;
    if (!solid[i]) {
      const near = (X && solid[i - 1]) || (X < w - 1 && solid[i + 1]) || solid[i - w] || solid[i + w];
      d[o] = 26; d[o + 1] = 16; d[o + 2] = 38; d[o + 3] = near ? 255 : 0;
      continue;
    }
    // rìa dưới tối, rìa trên sáng, bên trong giữ màu gốc
    const v = (Math.floor(i / w) - top) / (low - top + 1), lit = !solid[i - 2 * w] ? 1.22 : !solid[i + 3 * w] || v > 0.86 ? 0.72 : 1;
    for (let c = 0; c < 3; c++) d[o + c] = Math.min(255, Math.round(d[o + c] * lit / 12) * 12);
    d[o + 3] = 255;
  }
  x.putImageData(im, 0, 0);
}
