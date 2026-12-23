// Biểu tượng pixel 12x12 vẽ bằng chữ, cùng kiểu với nhân vật; thay cho emoji để máy nào cũng thấy giống nhau.
// Mỗi chữ là một màu trong INK. Dấu * lấy màu chữ của chỗ đặt, dùng cho phẩm trang bị. Thêm biểu tượng: đủ 12 hàng, mỗi hàng 12 ô.
const INK = {k: '#17131f', w: '#ffffff', y: '#ffcf5a', o: '#f08a2c', d: '#b8741f', r: '#ef5360', m: '#a02a3e', b: '#58c7ff', B: '#2a78c8', c: '#c8f2ff',
  g: '#6fd07f', G: '#3a8a50', s: '#d3d9e6', S: '#8790a8', n: '#b0743f', N: '#744a28', p: '#8a3f1c', t: '#f4c9a0', '*': 'currentColor'};
const ICONS = {
  lantern: '....kkkk....|...kk..kk...|..kkkkkkkk..|.krrrrrrrmk.|..kkkkkkkk..|.kooyyyyook.|.koyywwyyok.|.koywwwwyok.|.koyywwyyok.|.kooyyyyook.|..kkkkkkkk..|...krrrmk...',
  coin: '....kkkk....|..kkooookk..|.kooyyyyodk.|.koyywwyydk.|koyywyydyydk|koyywyydyydk|koyywyydyydk|koyywyydyydk|.koyyddyydk.|.kooyyyyddk.|..kkddddkk..|....kkkk....',
  gem: '............|..kkkkkkkk..|.kcwbbbbBBk.|kcwbbbbbbBBk|kBBBBBBBBBBk|kbbcbbbbBBBk|.kbbcbbbBBk.|..kbbcbBBk..|...kbbBBk...|....kbBk....|.....kk.....|............',
  flame: '.....kk.....|....kook....|....kooork..|...koooork..|.kkkooyook..|kookoyyookk.|kooooyyyook.|kooyyyyyyok.|kroywwyyyok.|.kryywwyork.|..krryyrrk..|...kkkkkk...',
  team: '............|..kkkk.kkk..|.knnnnkssSk.|.kttttkttSk.|.ktkttkktSk.|..ktttkttk..|.kkkkkkkkkk.|kBbbbbkGggGk|kBbbbbkGggGk|kBbbbbkGggGk|kkkkkkkkkkkk|............',
  star: '.....kk.....|....kyyk....|....kyyk....|kkkkywwykkkk|kyyywwwwyyyk|.kyywwwwyyk.|..kyywwyyk..|..kyyyyyyk..|.kyyykkyyyk.|.kyyk..kyyk.|.kkk....kkk.|............',
  bag: '....kkkk....|...kk..kk...|..kkkkkkkk..|.knnnnnnnNk.|.knnnnnnnNk.|kNNNNNNNNNNk|kknnkyyknnkk|knnnkyyknnNk|knnnnkknnnNk|knnnnnnnnnNk|kNNNNNNNNNNk|.kkkkkkkkkk.',
  hammer: '............|..kkkkkkkk..|.ksssssssSk.|.ksssssssSk.|.kSSSSSSSSk.|..kkknNkkk..|....knNk....|....knNk....|....knNk....|....knNk....|....knNk....|.....kk.....',
  paw: '...kk..kk...|..kttkkttk..|..kttkkttk..|kkkttkkttkkk|kttkkkkkkttk|kttk.kk.kttk|kttkkttkkttk|.kkkttttkkk.|..kttttttk..|..kttttttk..|..kttkkttk..|...kk..kk...',
  gear: '....kkkk....|.kkkksskkkk.|.kssssssssk.|.ksskkkksSk.|kkssk..ksskk|kssk....kssk|kssk....kSSk|kkssk..ksSkk|.ksskkkksSk.|.ksssssSSSk.|.kkkksSkkkk.|....kkkk....',
  user: '...kkkkkk...|..kssssssk..|..kssssssk..|..kssssssk..|..kssssssk..|...kssssk...|..kkkkkkkk..|.kssssssssk.|kssssssssSSk|kssssssssSSk|kssssssssSSk|kkkkkkkkkkkk',
  cloud: '............|.....kkkk...|...kkwwwwk..|..kwwwwwwwk.|.kkwwwwwwwkk|kwwwwwwwwwwk|kwwwwwwwwwsk|kwwwwwwwwssk|.kssssssssk.|..kkkkkkkk..|............|............',
  disk: 'kkkkkkkkkkk.|kbkssssskbkk|kbkssskskbBk|kbkssskskbBk|kbkssssskbBk|kbbkkkkkbbBk|kbbbbbbbbbBk|kbkkkkkkkkBk|kbkwwwwwwkBk|kbkwSSSSwkBk|kbkwwwwwwkBk|kkkkkkkkkkkk',
  lock: '...kkkkkk...|..kssssssk..|..kskkkksk..|..ksk..ksk..|.kkskkkkskk.|.kyyyyyyydk.|.kyyykkyydk.|.kyyykkyydk.|.kyyykkyydk.|.kyyyyyyydk.|.kddddddddk.|.kkkkkkkkkk.',
  crown: '............|.....kk.....|....kyyk....|kk..kyyk..kk|kykkyyyykkyk|kyykyyyykyyk|kyyyyyyyyyyk|kyryyrryyryk|kyyyyyyyyydk|.kddddddddk.|.kkkkkkkkkk.|............',
  check: '............|..........k.|.........kgk|........kggk|.......kggk.|.k....kggk..|kgk..kggk...|kggkkggk....|.kggggk.....|..kggk......|...kk.......|............',
  plus: '............|....****....|....****....|....****....|.**********.|.**********.|.**********.|.**********.|....****....|....****....|....****....|............',
  close: '............|.**......**.|.***....***.|..***..***..|...******...|....****....|....****....|...******...|..***..***..|.***....***.|.**......**.|............',
  sword: '.........kkk|........kwsk|.......kwssk|......kwssk.|.....kwssk..|.kk.kwssk...|.k*kwssk....|..k*ssk.....|..kk**kk....|.kNkk**k....|kNkk.kk.....|kkk.........',
  glove: '..kk.kk.kk..|.knnknnknnk.|.knnknnknnkk|.knnknnknnnk|.knnnnnnnnnk|.knnnnnnnnk.|..knnnnnnk..|..k******k..|..k******k..|..knnnnnNk..|..knnnnNNk..|...kkkkkk...',
  helm: '....kkkk....|..kkssSSkk..|.kssssssSSk.|.kssssssSSk.|ksssssssSSSk|k**********k|k**********k|ksskkkkkkSSk|kssk....kSSk|.ksk....kSk.|.kssk..kSSk.|..kkk..kkk..',
  armor: '.kkk....kkk.|kssskkkksSSk|kssssssssSSk|kksssssssSkk|.ks******Sk.|.ks******Sk.|.kssssssSSk.|.ks******Sk.|.kssssssSSk.|.ksssssSSSk.|..kkkkkkkk..|............',
  boot: '...kkkkkk...|...k****k...|...k****k...|...knnnNk...|...knnnNk...|...knnnNk...|..knnnnNkkk.|.knnnnnnnnNk|.knnnnnnnnNk|.kNNNNNNNNNk|.kkkkkkkkkkk|............',
  ring: '.....kk.....|....k**k....|...k*ww*k...|....k**k....|...kkyykk...|..kyykkyyk..|.kyyk..kyyk.|.kyk....kdk.|.kyk....kdk.|.kyyk..kydk.|..kyyyyddk..|...kkkkkk...',
  heart: '............|..kkk..kkk..|.krrrkkrrrk.|krwwrrrrrrmk|krwrrrrrrrmk|krrrrrrrrrmk|.krrrrrrrmk.|..krrrrrmk..|...krrrmk...|....krmk....|.....kk.....|............',
  bolt: '......kkkk..|.....kyyyk..|....kyyyk...|...kyyyk....|..kyyykkkk..|..kyyyyyyk..|..kkkkyyk...|....kyyk....|...kyyk.....|..kyyk......|..kyk.......|..kk........',
  eye: '............|...kkkkkk...|.kkwwwwwwkk.|kwwwBBBBwwwk|kwwBbkkbBwwk|kwwBbkkbBwwk|kwwwBBBBwwwk|.kkwwwwwwkk.|...kkkkkk...|............|............|............',
  gift: '..kkk..kkk..|.kyyykkyyyk.|.kkykyykykk.|kkkkkyykkkkk|krrrryyrrrmk|krrrryyrrrmk|kkkkkyykkkkk|.krrryyrrmk.|.krrryyrrmk.|.krrryyrrmk.|.krrryyrrmk.|.kkkkkkkkkk.',
  moon: '....kkkk....|..kkyyyk....|.kyyyyk.....|.kyyyk......|kyyyk.......|kyyyk.......|kyyyyk....kk|kyyyyykkkkyk|.kyyyyyyyydk|.kdyyyyyydk.|..kkddddkk..|....kkkk....',
  skull: '............|..kkkkkkkk..|.kwwwwwwwsk.|kwwwwwwwwwsk|kwkkwwwwkksk|kwkkwwwwkksk|kwwwwkkwwwsk|.kwwwwwwwsk.|..kwkwkwsk..|..kwkwkwsk..|...kkkkkk...|............',
  up: '............|.....kk.....|....kyyk....|...kyyyyk...|..kyyyyyyk..|.kyyyyyyyyk.|.kkkkyykkkk.|....kyyk....|....kook....|....kook....|....kkkk....|............',
  flag: '.kk.........|.kNkkkkkkk..|.kNrrrrrrmk.|.kNrrrrrmk..|.kNrrrrmk...|.kNrrrrrmk..|.kNrrrrrrmk.|.kNkkkkkkk..|.kNk........|.kNk........|.kNk........|.kkk........',
};
// Emoji còn nằm trong câu chữ được đổi sang biểu tượng lúc hiện ra.
const EMOJI = {'🏮': 'lantern', '💎': 'gem', '🔥': 'flame', '👤': 'user', '☁️': 'cloud', '💾': 'disk', '🎲': 'star', '🐾': 'paw', '🔓': 'lock', '🎁': 'gift',
  '💨': 'boot', '⚠️': 'skull', '🗺️': 'flag', '🌙': 'moon'};
const icon = name => `<svg class="px" viewBox="0 0 12 12" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const pix = html => html.replace(new RegExp(Object.keys(EMOJI).join('|'), 'gu'), e => icon(EMOJI[e]));
// Logo Nostern: đèn lồng có ngọn lửa hình chữ N, 16x16. Dùng cho đầu trang và biểu tượng của thẻ trình duyệt.
const LOGO = '......kkkk......|.....kk..kk.....|...kkkkkkkkkk...|..krrrrrrrrrmk..|.krrrrrrrrrrmmk.|.kkkkkkkkkkkkkk.|..kpppppppppok..|..kpwyppppyypk..|..kpwyypppyypk..|..kpyyyyppyypk..|..kpyyppyyyypk..|..kpyypppyyopk..|..kpyoppppoopk..|..koppppppppok..|.kkkkkkkkkkkkkk.|..kkrrrrrrrmkk..';
function paths(g) {
  const by = {};
  g.split('|').forEach((row, y) => { for (const m of row.matchAll(/([^.])\1*/g)) by[m[1]] = (by[m[1]] ?? '') + `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`; });
  return Object.entries(by).map(([k, p]) => `<path fill="${INK[k]}" d="${p}"/>`).join('');
}
const iconSheet = () => '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + Object.entries(ICONS).map(([name, g]) => `<symbol id="i-${name}" viewBox="0 0 12 12">${paths(g)}</symbol>`).join('') + '</svg>';
const logo = () => `<svg class="px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${paths(LOGO)}</svg>`;
// Chữ số pixel cao 7 ô cho số lớn trên giao diện và số bay trong trận. Ký tự nào không có ở đây thì num() để chữ thường.
const GLYPHS = Object.fromEntries(Object.entries({
  0: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', 1: '.#.|##.|.#.|.#.|.#.|.#.|###', 2: '.###.|#...#|....#|...#.|..#..|.#...|#####', 3: '####.|....#|....#|.###.|....#|....#|####.', 4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.',
  5: '#####|#....|####.|....#|....#|#...#|.###.', 6: '..##.|.#...|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|.#...|.#...|.#...', 8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.', 9: '.###.|#...#|#...#|.####|....#|...#.|.##..',
  '.': '.|.|.|.|.|.|#', ',': '..|..|..|..|..|.#|#.', '+': '.....|..#..|..#..|#####|..#..|..#..|.....', '-': '....|....|....|####|....|....|....', '%': '##...#.|##...#.|....#..|...#...|..#....|.#...##|.#...##', '/': '...#|...#|..#.|..#.|.#..|.#..|#...',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', M: '#.....#|##...##|#.#.#.#|#..#..#|#.....#|#.....#|#.....#', B: '####.|#...#|#...#|####.|#...#|#...#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..', E: '#####|#....|#....|####.|#....|#....|#####',
  '→': '......|..#...|...#..|#####.|...#..|..#...|......', ' ': '..|..|..|..|..|..|..',
}).map(([k, g]) => [k, g.split('|')]));
// Các ô sáng của một chuỗi số: [x, y, dài] từng đoạn ngang, kèm tổng bề ngang. Mỗi đoạn dài thêm 1 ô cho nét đậm. Có ký tự lạ thì trả về null.
function dotsOf(text) {
  const runs = []; let w = 0;
  for (const ch of String(text)) {
    const g = GLYPHS[ch]; if (!g) return null;
    g.forEach((row, y) => { for (const m of row.matchAll(/#+/g)) runs.push([w + m.index, y, m[0].length + 1]); });
    w += g[0].length + 2;
  }
  return {runs, w: w - 1};
}
function num(text) {
  const d = dotsOf(text);
  return d ? `<span class="num"><svg viewBox="0 0 ${d.w} 7" style="width:${(d.w / 7 * 0.8).toFixed(3)}em" aria-hidden="true"><path d="${d.runs.map(([x, y, n]) => `M${x} ${y}h${n}v1h-${n}z`).join('')}"/></svg><span class="sr">${text}</span></span>` : text;
}
