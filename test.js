// node test.js — kiểm tra luật chơi và nhịp tiến độ (giả lập nhiều giờ)
const assert = require('assert');
const html = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const G = new Function(core + 'return {newGame, advance, rebirth, essenceGain, buy, stats, rank, step, OFFLINE_CAP, PETS, PET_MAX};')();

let seed = 1;
const rng = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

let s = G.newGame();
assert(!G.buy(s, 'atk'), 'không đủ vàng thì không mua được');
assert.strictEqual(G.rebirth(s), s, 'chưa tới ải 30 thì không tái sinh');
assert(G.advance(G.newGame(), 1e9, rng) <= G.OFFLINE_CAP, 'bù offline phải có trần');

function run(label, state) {
  let done = 0;
  for (const min of [1, 5, 15, 60, 180, 480]) {
    G.advance(state, (min - done) * 60, rng); done = min;
    console.log(label, `${min}p: ải ${state.best}, cấp ${state.lv}, tinh hoa nhận được ${G.essenceGain(state)}`);
    for (const v of [state.gold, state.hp, G.stats(state).atk]) assert(Number.isFinite(v));
  }
  return state;
}
s = run('lượt 1', G.newGame());
assert(s.best >= 30, 'phải mở được tái sinh');
const r = G.rebirth(s);
assert(r.essence > 0 && r.stage === 1 && r.lv === 1);
run('lượt 2', r);
const a = G.newGame(); a.autoRe = true;
G.advance(a, 8 * 3600, rng);
console.log('tự tái sinh 8h:', a.rebirths, 'lần, tinh hoa', a.essence);
assert(a.rebirths >= 2 && Number.isFinite(G.stats(a).atk), 'treo máy phải tự tái sinh được');
assert.strictEqual(G.rank(G.newGame(), 'flare'), 0, 'kỹ năng khóa lúc đầu');
assert(a.pet && Object.values(a.pets).every(n => n <= G.PET_MAX), 'có pet, không vượt cấp trần');
const k = G.rebirth(Object.assign(G.newGame(), {best: 100, pets: {cat: 3}, pet: 'cat'}));
assert(k.pet === 'cat' && k.pets.cat === 3 && k.hp === G.stats(k).hp, 'tái sinh giữ pet');
const used = [], u = Object.assign(G.newGame(), {lv: 40, hp: 1});
G.step(u, 0.1, rng, (t, d) => t === 'skill' && used.push(d));
assert.deepStrictEqual(used, ['flare', 'warm', 'swarm'], 'đủ cấp thì tự tung chiêu');
console.log('pet sau 8h:', JSON.stringify(a.pets));
console.log('OK');
