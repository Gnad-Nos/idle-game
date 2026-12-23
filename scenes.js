// Phong cảnh pixel vẽ bằng code, mỗi vùng (ZONES) một cảnh, cùng thứ tự. Cần mix(), brushes(), gridCanvas() của sprites.js.
// paint() vẽ phần đứng yên một lần rồi nhớ. Phần động: mist (sương hoặc mây trôi), bits (hạt bay), live (nhấp nháy).
const VW = 560, VH = 300, LAND = 196; // LAND: đường chân trời, đội và quái đứng từ hàng 226 trở xuống

// Bộ cọ vẽ cảnh trên khung x. rnd cho kết quả giống nhau mỗi lần dựng.
function sceneTools(x, seed) {
  const rnd = () => { let t = seed = (seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const px = (X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), Math.round(w), Math.round(h)); };
  const any = list => list[Math.floor(rnd() * list.length)], span = (a, b) => a + rnd() * (b - a);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // Chuyển màu theo dải, trộn chấm giữa hai dải
  const fade = (y0, y1, stops, bands = 5) => {
    const cols = stops.flatMap((c, i) => i < stops.length - 1 ? Array.from({length: bands}, (_, k) => mix(c, stops[i + 1], k / bands)) : [c]);
    for (let y = y0; y < y1; y += 2) {
      const f = (y - y0) / (y1 - y0) * (cols.length - 1), i = Math.floor(f);
      px(0, y, VW, 2, cols[i]);
      x.fillStyle = cols[Math.min(cols.length - 1, i + 1)];
      for (let X = 0; X < VW; X += 2) if ((f - i) * 16 > BAYER[(y / 2 % 4) * 4 + X / 2 % 4] + 0.5) x.fillRect(X, y, 2, 2);
    }
  };
  const disc = (cx, cy, rx, ry, col, from = -1, to = 1) => { x.fillStyle = col; for (let j = Math.ceil(from * ry); j <= to * ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2))); if (w) x.fillRect(Math.round(cx) - w, Math.round(cy) + j, w * 2, 1); } };
  const ln = (x0, y0, x1, y1, col, w = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n, w, 1, col); };
  const wave = (scale, k = rnd() * 99) => X => (Math.sin(X / scale + k) + Math.sin(X / scale * 2.3 + k * 3) * 0.5 + Math.sin(X / scale * 5.1 + k * 7) * 0.22) / 1.72;
  const ridge = (base, amp, scale, col, edge, bottom = LAND + 6) => { const f = wave(scale); for (let X = 0; X < VW; X++) { const y = Math.round(base - amp * f(X)); px(X, y, 1, bottom - y, col); if (edge) px(X, y, 1, 2, edge); } return X => base - amp * f(X); };
  const stars = (n, bottom, col = '#dfe6ff') => { for (let i = 0; i < n; i++) { const s = rnd() < 0.15 ? 2 : 1; px(span(0, VW), span(4, bottom), s, s, mix(col, '#26305f', rnd() * 0.6)); } };
  const moon = (cx, cy, r, col, dark) => { for (const [k, a] of [[2.3, '12'], [1.75, '1c'], [1.35, '2a']]) disc(cx, cy, r * k, r * k, col + a); disc(cx, cy, r, r, col); if (dark) for (const [a, b, k] of [[-0.35, -0.2, 0.2], [0.3, 0.25, 0.26], [0.1, -0.5, 0.13], [-0.25, 0.45, 0.14]]) disc(cx + a * r, cy + b * r, r * k, r * k, dark); };
  const pine = (X, base, h, col, lit) => { for (let j = 0; j < h; j++) { const w = 1 + (j % (h / 5)) * 0.42 + j * 0.16; px(X - w, base - h + j, w * 2, 1, col); if (lit && j % 3) px(X + w - 2, base - h + j, 2, 1, lit); } px(X - 2, base, 4, 6, col); };
  const spike = (X, y, w, h, col, lit) => { const d = Math.sign(h); for (let j = 0; j < Math.abs(h); j++) { const k = w * (1 - j / Math.abs(h)) ** 1.3 / 2; px(X - k, y + d * j, Math.max(1, k * 2), 1, col); if (lit) px(X + k * 0.4, y + d * j, Math.max(1, k * 0.5), 1, lit); } }; // h âm là mọc lên
  const crystal = (X, y, h, col) => { for (const [d, k, lean] of [[-7, 0.55, -0.3], [6, 0.65, 0.25], [0, 1, 0.05]]) for (let j = 0; j < h * k; j++) { const u = j / (h * k), w = u > 0.7 ? 5 * (1 - u) / 0.3 : 4 + u, cx = X + d + lean * j; px(cx - w, y - j, w * 2, 1, mix(col, '#140b20', 0.35)); px(cx - w * 0.2, y - j, w * 1.1, 1, col); px(cx + w * 0.3, y - j, 1, 1, mix(col, '#ffffff', 0.6)); } };
  const tree = (X, y, len, ang, w, col) => { if (len < 5) return; const x1 = X + Math.sin(ang) * len, y1 = y - Math.cos(ang) * len; ln(X, y, x1, y1, col, w); tree(x1, y1, len * span(0.62, 0.78), ang - span(0.3, 0.65), Math.max(1, w * 0.62), col); tree(x1, y1, len * span(0.62, 0.78), ang + span(0.25, 0.6), Math.max(1, w * 0.62), col); };
  const art = (rows, X, y, col, k = 1) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== ' ') px(X + i * k, y + j * k, k, k, col); }));
  // Mặt đất: nền, mép sáng, lối đi, sỏi
  const land = (top, bottom, edge, path) => {
    fade(LAND, VH, [top, bottom]);
    const f = wave(17), g = wave(38), h = wave(31);
    for (let X = 0; X < VW; X++) px(X, LAND - 2 + f(X) * 2, 1, 4, edge);
    for (let X = 0; X < VW; X++) { const a = 215 + g(X) * 4, b = 285 + h(X) * 4; px(X, a, 1, b - a, path); px(X, a, 1, 2, mix(path, '#ffffff', 0.12)); px(X, b, 1, 2, mix(path, '#0a0618', 0.45)); }
    for (let i = 0; i < 90; i++) { const w = span(2, 7); px(span(0, VW), span(219, 281), w, w > 5 ? 2 : 1, mix(path, rnd() < 0.5 ? '#ffffff' : '#0a0618', span(0.06, 0.2))); }
  };
  const tufts = (n, cols, h = 6) => { for (let i = 0; i < n; i++) { const X = span(0, VW), y = rnd() < 0.55 ? span(LAND + 3, 213) : span(288, 300), c = any(cols); for (const d of [-2, 0, 2]) ln(X + d * 0.5, y, X + d, y - span(h * 0.5, h), c); } };
  return {rnd, px, any, span, fade, disc, ln, wave, ridge, stars, moon, pine, spike, crystal, tree, art, land, tufts};
}
const WOLF = ['            ##', '           ###', '    #     ### ', '    ##  ####  ', '     #######  ', '     ######   ', '     #####    ', '    ######    ', '    ######    ', '   #######    ', '   #######    ', '  ########    ', '  ########    ', '  ##### ##    ', '  #####  ##   ', '# #####  ##   ', '# ####   ##   ', '########  ### ']; // sói ngồi hú

const SCENES = [
  { // Rừng Đêm
    mist: '#8fc7d8', mistY: [150, 182], mistA: 0.16,
    bits: {n: 26, cols: ['#ffe98a', '#d8ff9a'], vx: 5, vy: -2, sway: 12, y: [120, 290], glow: 1},
    paint({fade, stars, moon, ridge, pine, land, tufts, span, px, any, disc, ln}) {
      fade(0, LAND + 6, ['#0b1136', '#1b2a68', '#2d5688', '#64a596']); stars(70, 120); moon(478, 48, 23, '#fdf1c7', '#e6d39c');
      ridge(158, 16, 44, '#33648a', '#4a80a0'); ridge(176, 9, 26, '#2a557a');
      for (let X = -5; X < VW; X += span(11, 20)) pine(X, 190, span(34, 60), '#214867', '#2d5b7c');
      for (let X = -8; X < VW; X += span(24, 44)) pine(X, 197, span(62, 104), '#16324c', '#25506a');
      land('#1f4a40', '#0e2228', '#3f8a5c', '#2b4a44');
      tufts(120, ['#2f7350', '#44955f', '#245a46'], 8);
      for (let i = 0; i < 16; i++) { const X = span(0, VW), y = span(LAND + 6, 212); px(X, y - 3, 1, 3, '#2f7350'); px(X - 1, y - 5, 3, 2, any(['#f4e9ff', '#ffd2e6', '#bfe4ff'])); }
      for (const [X, d] of [[-4, 1], [564, -1]]) { // hai thân cây lớn làm khung
        for (let y = 0; y < 292; y++) { const w = 15 + Math.max(0, y - 250) * 0.35 + Math.sin(y / 19) * 2; px(d > 0 ? X : X - w, y, w, 1, '#0d1c2b'); if (y % 5) px(X + d * w - (d > 0 ? 2 : 0), y, 2, 1, '#22455a'); }
        for (let i = 0; i < 26; i++) disc(X + d * span(0, 62), span(-6, 24), span(8, 15), span(5, 9), any(['#0f2434', '#143044', '#1b3d4e']));
        ln(X + d * 14, 60, X + d * 40, 40, '#0d1c2b', 4);
      }
    },
  },
  { // Đầm Nấm
    mist: '#c79bff', mistY: [140, 184], mistA: 0.14,
    bits: {n: 34, cols: ['#b8ff9e', '#8ff0e0', '#ffb8ec'], vx: 2, vy: -9, sway: 8, y: [90, 292], glow: 1},
    live(c, t) { for (let i = 0; i < 16; i++) { const X = (i * 83 + Math.sin(t * 0.7 + i) * 8) % VW, w = 10 + 8 * Math.sin(t * 1.3 + i * 2); c.fillStyle = '#a8f0ec55'; c.fillRect(Math.round(X), 189 + i * 7 % 13, Math.round(Math.max(3, w)), 1); } },
    paint({fade, stars, ridge, land, tufts, span, px, any, disc, ln}) {
      fade(0, LAND + 6, ['#130d38', '#2b1f63', '#56418f', '#4f9aa0']); stars(45, 90, '#f0d8ff');
      ridge(160, 14, 50, '#48438a', '#6058a4');
      const shroom = (X, base, h, r, cap, stem) => {
        for (let j = 0; j < h; j++) { const w = 2 + r * 0.13 + (j < 5 ? 2 : 0) + Math.sin(j / 14) * 1.5; px(X - w, base - j, w * 2, 1, stem); px(X + w - 2, base - j, 2, 1, mix(stem, '#ffffff', 0.3)); }
        const y = base - h, dark = mix(cap, '#140b30', 0.4);
        disc(X, y + 1, r * 0.92, r * 0.2, mix(cap, '#fff2c0', 0.55)); // mặt dưới phát sáng
        disc(X, y, r, r * 0.72, cap, -1, 0); disc(X - r * 0.12, y, r * 0.88, r * 0.26, dark, -1, 0); disc(X + r * 0.25, y - r * 0.42, r * 0.42, r * 0.16, mix(cap, '#ffffff', 0.35));
        for (const [a, b, k] of [[-0.5, 0.25, 0.1], [-0.12, 0.5, 0.13], [0.55, 0.22, 0.09]]) disc(X + a * r, y - b * r, k * r + 1, k * r * 0.8 + 1, mix(cap, '#ffffff', 0.65));
      };
      for (let X = 6; X < VW; X += span(26, 46)) shroom(X, 190, span(26, 58), span(11, 20), any(['#5b4a9c', '#4d5aa6', '#6a4a98']), '#51498e');
      fade(184, LAND + 8, ['#3f8f98', '#1f4a68']); // mặt nước
      for (let i = 0; i < 9; i++) { const X = span(0, VW), y = span(188, 193); disc(X, y, 9, 2, '#3f9a6a'); px(X - 1, y - 1, 6, 1, '#7fd08a'); }
      for (const [X, h, r, col] of [[40, 104, 42, '#c0508e'], [118, 58, 24, '#4fae9e'], [285, 78, 31, '#8a5ad0'], [352, 46, 19, '#c0508e'], [528, 112, 44, '#3f9ab0']]) shroom(X, 203, h, r, col, '#c9b8d8');
      land('#24504c', '#12242f', '#4f9a72', '#30474e'); tufts(70, ['#3a7a62', '#5aa87a', '#2a5c58'], 10);
      for (let i = 0; i < 16; i++) { const X = span(0, VW), y = i % 2 ? span(204, 212) : span(293, 299); shroom(X, y, 5, span(4, 7), any(['#e0708e', '#6fd0c0', '#b080f0']), '#e0d4e8'); }
    },
  },
  { // Đồi Sói
    mist: '#ffc9a0', mistY: [66, 150], mistA: 0.2,
    bits: {n: 24, cols: ['#ffb15a', '#e8683e', '#ffd98a'], vx: -34, vy: 11, sway: 14, y: [40, 290], size: 3},
    paint({fade, stars, moon, ridge, land, tufts, span, px, disc, ln, tree, art}) {
      fade(0, LAND + 6, ['#1e1548', '#5b2c78', '#b84f72', '#f59a62', '#ffd08a']); stars(40, 70, '#ffe0f0'); moon(356, 118, 40, '#ffe9b8', '#f6d090');
      for (const [X, y, w] of [[70, 50, 60], [230, 76, 44], [470, 60, 70], [520, 88, 40]]) for (let i = 0; i < 5; i++) disc(X + (i - 2) * w / 4, y + Math.abs(i - 2) * 2, w / 4, 5 - Math.abs(i - 2), '#e8789066');
      ridge(150, 14, 70, '#a04a72', '#d8707a');
      const f = ridge(166, 15, 58, '#74386a', '#b05a72');
      art(WOLF, 338, f(352) - 33, '#34183f', 2);
      const k = ridge(184, 9, 41, '#4c2a58', '#8a4a68'); tree(96, k(96) + 4, 26, 0.12, 6, '#2c1840'); for (let i = 0; i < 46; i++) disc(98 + span(-34, 38), k(96) - span(32, 74), span(3, 6), span(2, 4), ['#c0503e', '#e07a44', '#8a3a48'][i % 3]);
      for (const X of [500, 522, 541]) ln(X, k(X) + 3, X, k(X) - span(16, 26), '#2c1840', 4); ln(494, k(500) - 9, 552, k(541) - 11, '#2c1840', 2);
      land('#5a3a52', '#241630', '#d08a5a', '#5c3f52'); tufts(150, ['#a8604e', '#d08a5a', '#7a4658'], 9);
      for (let i = 0; i < 9; i++) { const X = span(0, VW), y = span(203, 211), w = span(5, 10); disc(X, y, w, w * 0.6, '#4a3350', -1, 0.4); disc(X + 1, y - w * 0.3, w * 0.5, w * 0.2, '#a8707a'); }
    },
  },
  { // Hang Tơ
    mist: '#8a78c8', mistY: [150, 186], mistA: 0.12,
    bits: {n: 22, cols: ['#cfc4f0', '#8a7cc0'], vx: 1, vy: 7, sway: 5, y: [20, 290]},
    live(c, t) { [[70, 96], [214, 58], [330, 104], [512, 84], [392, 40]].forEach(([X, y], i) => { if (Math.sin(t * 0.6 + i * 2.1) < -0.2 || (t + i * 1.7) % 4 < 0.15) return; c.fillStyle = '#ff6b81'; for (const [a, b] of [[0, 0], [6, 0], [1, 3], [5, 3]]) c.fillRect(X + a, y + b, 2, 2); }); },
    paint({fade, ridge, spike, crystal, land, span, px, any, disc, ln, rnd}) {
      fade(0, LAND + 6, ['#0c0820', '#1c1440', '#35285e', '#4a3a78']);
      for (let i = 0; i < 260; i++) { const w = span(4, 16); px(span(0, VW), span(0, LAND), w, 2, any(['#2a2050', '#3c2f68', '#1a1238']) + '88'); }
      disc(300, 150, 120, 74, '#6a58a833'); disc(300, 156, 88, 56, '#8a78c833'); disc(300, 164, 54, 38, '#b8a8e833');
      for (let X = 0; X < VW; X += span(12, 26)) spike(X, 0, span(14, 26), span(24, 66), '#2a1f4a', '#3f3068');
      for (let X = 0; X < VW; X += span(18, 34)) spike(X, LAND + 4, span(14, 28), -span(18, 52), '#2f2352', '#4a3a78');
      for (let X = -6; X < VW; X += span(46, 88)) spike(X, 0, span(30, 48), span(54, 108), '#150e2c', '#2a1f4a');
      const web = (X, y, r, a0, a1) => { const n = 6, at = (i, k) => { const a = a0 + (a1 - a0) * i / n; return [X + Math.cos(a) * r * k, y + Math.sin(a) * r * k]; }; for (let i = 0; i <= n; i++) ln(X, y, ...at(i, 1), '#a89cd4'); for (const k of [0.25, 0.45, 0.65, 0.85]) for (let i = 0; i < n; i++) { const p = at(i, k), q = at(i + 1, k), m = [(p[0] + q[0]) / 2 * 0.95 + X * 0.05, (p[1] + q[1]) / 2 * 0.95 + y * 0.05]; ln(...p, ...m, '#8a7cc0'); ln(...m, ...q, '#8a7cc0'); } };
      web(0, 0, 118, 0, Math.PI / 2); web(VW, 0, 132, Math.PI / 2, Math.PI); web(250, 0, 58, 0.35, Math.PI - 0.35);
      for (const [X, h, r] of [[196, 92, 8], [372, 70, 6], [456, 48, 9]]) { ln(X, 0, X, h, '#a89cd4'); disc(X, h + r * 1.4, r, r * 1.6, '#cdc4e4'); disc(X - r * 0.3, h + r * 1.7, r * 0.6, r, '#9c90c4'); for (let j = 0; j < 5; j++) ln(X - r * 0.8, h + 3 + j * r * 0.55, X + r * 0.8, h + 6 + j * r * 0.55, '#f0eafc'); }
      land('#3a2c5c', '#160f2c', '#6a58a0', '#3d3058');
      for (const [X, h, col] of [[34, 30, '#c07aff'], [270, 18, '#7a9cff'], [536, 34, '#c07aff'], [400, 14, '#ff8ad0']]) { disc(X, 203 - h * 0.4, h * 1.2, h, col + '22'); crystal(X, 206, h, col); }
      for (let i = 0; i < 24; i++) { const w = span(3, 9); disc(span(0, VW), rnd() < 0.5 ? span(203, 212) : span(290, 299), w, w * 0.5, any(['#2f2350', '#524278'])); }
    },
  },
  { // Nghĩa Địa
    mist: '#c4e8c8', mistY: [168, 200], mistA: 0.24,
    bits: {n: 14, cols: ['#a8ffd8', '#d8fff0'], vx: 8, vy: -5, sway: 22, y: [110, 285], size: 3, glow: 1},
    live(c, t) { c.fillStyle = `rgba(255,205,110,${0.55 + 0.3 * Math.sin(t * 5) * Math.sin(t * 1.7)})`; c.fillRect(303, 128, 6, 12); },
    paint({fade, stars, disc, ridge, tree, land, tufts, span, px, any, ln, rnd}) {
      fade(0, LAND + 6, ['#0b1626', '#1b3946', '#3c6c66', '#93b484']); stars(40, 80, '#d8ffe8');
      for (const [k, a] of [[52, '14'], [40, '1e']]) disc(470, 52, k, k, '#e8ffd0' + a); for (let j = -24; j <= 24; j++) { const a = Math.sqrt(576 - j * j), k = 484 - (j + 6) ** 2 , b = k > 0 ? 10 - Math.sqrt(k) : a; if (b > -a) px(470 - a, 52 + j, Math.min(a, b) + a, 1, '#f0ffd8'); } // trăng khuyết
      ridge(166, 12, 60, '#35665f', '#4c8272');
      const c1 = '#1c3d42', c2 = '#2c5653'; // nhà nguyện
      px(276, 122, 60, 74, c1); for (let j = 0; j < 26; j++) px(272 + j * 1.3, 122 - j, 68 - j * 2.6, 1, c2); px(296, 70, 20, 60, c1); for (let j = 0; j < 24; j++) px(293 + j * 0.54, 70 - j, 26 - j * 1.08, 1, c2); px(305, 36, 2, 12, c1); px(302, 39, 8, 2, c1); px(301, 126, 10, 16, '#12282e'); px(300, 172, 12, 24, '#12282e');
      ridge(188, 5, 35, '#234a48', '#35685e');
      for (let X = 0; X < VW; X += 9) { px(X, 176, 2, 24, '#122a30'); px(X - 1, 174, 4, 2, '#122a30'); } px(0, 181, VW, 2, '#122a30'); px(0, 192, VW, 2, '#122a30'); // hàng rào
      tree(72, 200, 38, 0.1, 8, '#0f2228'); tree(530, 201, 44, -0.18, 9, '#0f2228');
      land('#2f5648', '#10221f', '#6a9a6a', '#364a48'); tufts(90, ['#4a7a5a', '#6a9a6a', '#2f5a4a'], 7);
      const grave = (X, y, w, h, cross) => { const a = '#7c908c', b = '#50645f', d = '#a8bcb0'; disc(X, y, w * 0.8, 3, '#1c3430'); if (cross) { px(X - 2, y - h, 5, h, a); px(X - w / 2, y - h * 0.75, w, 5, a); px(X + 2, y - h, 1, h, d); } else { px(X - w / 2, y - h + w / 2, w, h - w / 2, a); disc(X, y - h + w / 2, w / 2, w / 2, a, -1, 0); px(X - w / 2, y - h + w / 2, 2, h - w / 2, b); px(X + w / 2 - 2, y - h + w / 2, 1, h - w / 2, d); px(X - w / 4, y - h * 0.6, w / 2, 1, b); px(X - w / 4, y - h * 0.45, w / 2, 1, b); } };
      for (const [X, y, w, h, k] of [[28, 207, 16, 22, 0], [112, 205, 13, 22, 1], [214, 206, 15, 18, 0], [252, 208, 13, 24, 1], [356, 206, 17, 23, 0], [402, 207, 14, 19, 0], [500, 207, 14, 25, 1], [545, 208, 17, 21, 0]]) grave(X, y, w, h, k);
    },
  },
  { // Mỏ Đá
    mist: '#d8b890', mistY: [120, 176], mistA: 0.1,
    bits: {n: 26, cols: ['#8ff0ff', '#ffd98a', '#ffffff'], vx: 0, vy: 3, sway: 3, y: [40, 288], blink: 1},
    live(c, t) { for (const X of [150, 410]) { c.fillStyle = `rgba(255,190,90,${0.1 + 0.03 * Math.sin(t * 6 + X)})`; for (const r of [34, 22, 12]) { c.beginPath(); c.arc(X, 58, r, 0, 7); c.fill(); } } },
    paint({fade, ridge, spike, crystal, land, span, px, any, disc, ln}) {
      fade(0, LAND + 6, ['#1a1220', '#33232e', '#54393a', '#7a5444']);
      for (let i = 0; i < 230; i++) { const X = span(0, VW), y = span(0, LAND), w = span(8, 26), h = span(5, 12); px(X, y, w, h, any(['#3f2b34', '#5a3f3e', '#2c1e2a']) + '77'); px(X, y, w, 1, '#8a644f66'); }
      disc(290, 168, 96, 62, '#1c1320'); disc(290, 172, 78, 50, '#120c18'); // đường hầm
      for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI; disc(290 + Math.cos(a) * 94, 168 + Math.sin(a) * 60, span(6, 11), span(5, 8), any(['#5a4040', '#6e4e48', '#483238'])); }
      crystal(262, 196, 26, '#3f7a9a'); crystal(322, 196, 20, '#8a6a3a');
      for (let X = 0; X < VW; X += span(30, 60)) spike(X, 0, span(18, 34), span(14, 38), '#241824', '#3f2b34');
      const wood = (X, y, w, h) => { px(X, y, w, h, '#7a5232'); if (h > w) { px(X, y, 2, h, '#4a3022'); px(X + w - 2, y, 2, h, '#a87844'); for (let j = y + 6; j < y + h; j += 13) px(X + 3, j, w - 7, 1, '#5e3e28'); } else { px(X, y, w, 2, '#a87844'); px(X, y + h - 2, w, 2, '#4a3022'); for (let j = X + 8; j < X + w; j += 26) px(j, y + 4, 13, 1, '#5e3e28'); } };
      for (const X of [92, 214, 372, 492]) wood(X, 30, 12, 172); wood(74, 22, 170, 12); wood(354, 22, 170, 12);
      for (const [X, d] of [[104, 1], [214, -1], [384, 1], [492, -1]]) ln(X, 58, X + d * 22, 34, '#5e3e28', 5);
      for (const X of [150, 410]) { ln(X, 34, X, 50, '#2c1e2a'); px(X - 5, 50, 10, 3, '#4a3022'); px(X - 4, 53, 8, 11, '#ffd479'); px(X - 1, 56, 3, 6, '#fff6d0'); px(X - 5, 64, 10, 2, '#4a3022'); }
      land('#5c443e', '#20161c', '#94705a', '#56433f');
      for (let X = -4; X < VW; X += 15) px(X, 206, 8, 5, '#5e3e28'); px(0, 204, VW, 2, '#a0a4b0'); px(0, 209, VW, 2, '#7a7e8c'); // đường ray
      const X = 318; for (let i = 0; i < 9; i++) crystal(X + 4 + i * 5, 184 - i % 2 * 2, 9 + i * 5 % 7, any(['#5fd8f0', '#ffc15e', '#c07aff'])); // xe goòng
      for (let j = 0; j < 20; j++) px(X - 4 + j * 0.35, 181 + j, 58 - j * 0.7, 1, j < 3 ? '#8a90a0' : j > 16 ? '#3a3e4c' : '#5c6272'); for (const d of [10, 40]) { disc(X + d, 203, 5, 5, '#2c2e3a'); disc(X + d, 203, 2, 2, '#a0a4b0'); }
      for (const [Y, h, col] of [[26, 36, '#5fd8f0'], [58, 18, '#5fd8f0'], [450, 18, '#ffc15e'], [540, 38, '#5fd8f0']]) { disc(Y, 200 - h * 0.4, h * 1.2, h, col + '1e'); crystal(Y, 206, h, col); }
      for (let i = 0; i < 26; i++) { const w = span(3, 8); disc(span(0, VW), span(290, 299), w, w * 0.5, any(['#3a2a2c', '#7a5c50'])); }
    },
  },
  { // Miệng Lửa
    mist: '#5a2430', mistY: [28, 96], mistA: 0.5,
    bits: {n: 40, cols: ['#ffd76b', '#ff8a3a', '#ff5a2e'], vx: 9, vy: -26, sway: 9, y: [10, 295], glow: 1},
    live(c, t) { c.fillStyle = `rgba(255,150,50,${0.16 + 0.08 * Math.sin(t * 1.6)})`; for (const r of [50, 34, 20]) { c.beginPath(); c.arc(330, 76, r, 0, 7); c.fill(); } for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? '#ffe08a99' : '#ff6a2e99'; c.fillRect(Math.round((i * 67 + t * 7) % VW), 190 + i * 5 % 11, 8 + i % 4 * 4, 1); } },
    paint({fade, ridge, spike, land, span, px, any, disc, ln, wave, rnd}) {
      fade(0, LAND + 6, ['#16060f', '#43101f', '#8f2a20', '#e2662c']);
      ridge(168, 18, 40, '#6a1f22', '#a83a28');
      const f = wave(9), g = wave(23); // núi lửa
      for (let j = 0; j < 122; j++) { const w = 22 + j * 0.62 + (j / 122) ** 2 * 62; px(330 - w + f(j) * 3, 78 + j, w * 2, 1, j % 9 < 2 ? '#34121c' : '#2a0e18'); px(330 + w * 0.35 + g(j) * 4, 78 + j, w * 0.55, 1, '#3f1620'); }
      disc(330, 79, 23, 4, '#ff8a3a'); disc(330, 79, 16, 2, '#ffe08a');
      for (const [X, d, n, w0] of [[322, -0.42, 116, 5], [336, 0.3, 104, 4], [329, -0.05, 66, 3]]) for (let j = 0; j < n; j++) { const w = w0 + Math.sin(j / 7) * 1.4, x0 = X + d * j + Math.sin(j / 11) * 5; px(x0 - w, 80 + j, w * 2, 1, '#e8502a'); px(x0 - w * 0.4, 80 + j, w, 1, '#ffc15e'); }
      for (let X = 0; X < VW; X += span(24, 48)) if (X < 180 || X > 440) spike(X, LAND, span(20, 40), -span(26, 72), '#22101a', '#43202a');
      fade(187, LAND + 8, ['#ffb84a', '#d8401e']); // sông dung nham
      for (let i = 0; i < 22; i++) disc(span(0, VW), span(189, 196), span(5, 15), 2, any(['#8a2418', '#5a1818']));
      land('#43242a', '#170a12', '#22101a', '#442a30');
      for (let i = 0; i < 15; i++) { let X = span(0, VW), y = i % 3 ? span(202, 213) : span(288, 298); for (let k = 0; k < 5; k++) { const a = X + span(6, 15), b = Math.max(201, Math.min(299, y + span(-4, 4))); ln(X, y, a, b, '#e8502a', 2); ln(X, y, a, b, '#ffc15e'); X = a; y = b; } } // khe nứt
      for (let i = 0; i < 20; i++) { const w = span(4, 11), X = span(0, VW), y = rnd() < 0.5 ? span(202, 211) : span(291, 299); disc(X, y, w, w * 0.6, '#2a141c'); disc(X, y - w * 0.3, w * 0.6, w * 0.2, '#5e343a'); }
      for (const X of [16, 548]) spike(X, 212, 46, -96, '#170a12', '#33161e');
    },
  },
];

const sheet = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h});
const built = {};
// Khung cảnh đứng yên và dải sương của một vùng, dựng khi tới vùng đó.
function sceneArt(z) {
  if (built[z]) return built[z];
  const sc = SCENES[z], still = sheet(VW, VH), mist = sheet(VW, 44), m = sceneTools(mist.getContext('2d'), z + 50);
  sc.paint(sceneTools(still.getContext('2d'), z + 1));
  for (let i = 0; i < 12; i++) { const X = m.span(0, VW), y = m.span(12, 32), w = m.span(40, 90), h = m.span(3, 8); for (const d of [-VW, 0, VW]) for (const k of [1, 0.7]) m.disc(X + d, y, w * k, h * k, sc.mist + '66'); }
  return built[z] = {still, mist};
}
// Hết 7 vùng thì cảnh lặp lại với ánh sáng khác.
const ROUND_TINT = [null, '#c060ff', '#40c8ff', '#ff7a5a', '#ffd86a'];
function drawScene(c, z, round, t) {
  const sc = SCENES[z], {still, mist} = sceneArt(z);
  c.drawImage(still, 0, 0);
  sc.live?.(c, t);
  sc.mistY.forEach((y, i) => { // hai dải trôi khác tốc độ
    const off = Math.round(t * (6 + i * 7)) % VW, a = c.globalAlpha;
    c.globalAlpha = a * sc.mistA; c.drawImage(mist, -off, y); c.drawImage(mist, VW - off, y); c.globalAlpha = a;
  });
  const tint = ROUND_TINT[round % ROUND_TINT.length];
  if (tint) { c.globalCompositeOperation = 'soft-light'; c.fillStyle = tint + 'a0'; c.fillRect(0, 0, VW, VH); c.globalCompositeOperation = 'source-over'; }
}
// Hạt bay vẽ sau cùng, trước mặt đội.
function drawBits(c, z, t) {
  const b = SCENES[z].bits, [y0, y1] = b.y, mod = (v, n) => ((v % n) + n) % n;
  for (let i = 0; i < b.n; i++) {
    const k = 0.6 + (i * 37 % 10) / 12, s = b.size ?? 2;
    const X = Math.round(mod(i * 131 + t * b.vx * k + Math.sin(t * 0.8 + i) * b.sway, VW)), y = Math.round(y0 + mod(i * 53 + t * b.vy * k, y1 - y0));
    const a = c.globalAlpha, on = b.blink ? Math.max(0, Math.sin(t * 2 + i * 1.9)) : 0.55 + 0.4 * Math.sin(t * 2 + i);
    c.fillStyle = b.cols[i % b.cols.length];
    if (b.glow) { c.globalAlpha = a * on * 0.25; c.fillRect(X - 2, y - 2, s + 4, s + 4); }
    c.globalAlpha = a * on; c.fillRect(X, y, s, i % 3 ? s : s - 1); c.globalAlpha = a;
  }
}
// Cột đèn cả đội đang giữ, chân ở (12, 85) trong khung 44 x 88.
let lampArt = null;
function lamp() {
  if (lampArt) return lampArt;
  const {g, put, ell, seg, poly, join, part} = brushes(44, 88);
  part(seg(12, 84, 12, 8, 4), '#7a5232'); part(join(seg(12, 9, 29, 9, 3)), '#7a5232'); part(seg(13, 20, 22, 11, 2), '#5e3e28');
  part(ell(12, 85, 8, 2.6), '#6a6478'); part(poly([9, 7], [12, 2], [16, 7]), '#a87844');
  part(seg(28, 12, 28, 14, 1), '#4a4458'); part(poly([21, 20], [28, 14], [36, 20]), '#8a3a34');
  part(join(seg(25, 25, 32, 25, 9), seg(25, 29, 32, 29, 7)), '#ffcf6a', true);
  for (const i of ell(28.5, 27, 2.6, 4.4)) g[i] = '#fff8dc';
  for (const x of [24, 33]) for (let y = 21; y < 34; y++) put(x, y, '#8a5a34');
  part(seg(23, 35, 34, 35, 2), '#8a3a34');
  return lampArt = gridCanvas(g, 44, 88);
}
