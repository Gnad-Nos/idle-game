// node test.js — kiểm tra luật chơi và nhịp tiến độ (giả lập nhiều giờ)
const assert = require('assert');
const html = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const G = new Function(core + `return {newGame, advance, goTo, gemRate, buy, step, OFFLINE_CAP, PETS, restore, pack, ahead, pull, place, autoTeam,
  heroStats, teamStats, makeItem, stash, sell, equip, unequip, autoEquip, equipBest, score, price, SLOTS, RARITY, AFFIX, BAG, TEAM, NAMES, RACES,
  UPS, PATHS, nextBuy, maxLv, xpNeed, STAR_MAX, PITY_EPIC, PITY_LEGEND, tierOf, raceOf, changed, MONSTERS, ZONES, zoneOf};`)();

let seed = 1;
const rng = () => { // mulberry32: cho kết quả giống nhau mỗi lần chạy
  let t = seed = (seed + 0x6D2B79F5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const at = o => Object.assign(G.newGame(), o);
const wire = x => JSON.parse(JSON.stringify(x));

// ---- nhịp tiến độ: người chơi quay hết ngọc mỗi 5 phút ----
function run(label, s, marks) {
  let done = 0;
  for (const m of marks) {
    while (done < m) {
      const d = Math.min(5, m - done);
      G.advance(s, d * 60, rng); done += d;
      while (s.gems >= (s.pulls < 5 ? 100 : 900)) { G.pull(s, s.pulls < 5 ? 1 : 10, rng); G.autoTeam(s); }
    }
    console.log(label, `${m}p: ải ${s.best}, cấp ${s.team.filter(x => x >= 0).map(x => s.hlv[x]).join('/')}, ${s.pulls} lượt quay, ${s.heroes.filter(Boolean).length} nhân vật, ${Object.values(s.pets).reduce((t, n) => t + n, 0)} cấp thú`);
    assert(Number.isFinite(s.gold) && Number.isFinite(G.teamStats(s).power), 'không tràn số');
  }
  return s;
}
for (let i = 0; i < 300; i++) { // 5 lượt đầu: đủ 5 người mới, có người Hiếm trở lên, cả đội đầy 5 ô
  const f = G.newGame(), got = G.pull(f, 5, rng);
  assert(got.every(h => h.isNew) && got.some(h => G.tierOf(h.id)) && f.team.slice(0, 5).every(id => id >= 0), '5 lượt đầu');
}
const s0 = G.newGame(); G.pull(s0, 5, rng);
const one = run('lượt đầu', s0, [1, 5, 15, 60, 180, 480]);
assert(one.best >= 100 && one.best < 400, 'nhịp 8 giờ đầu');
assert(one.pulls >= 20, 'đủ ngọc để quay');
const a = run('chơi lâu', G.restore(wire(G.pack(one))), [960, 5280]); // tổng cộng 1 ngày, rồi 4 ngày
assert(a.best >= 200 && a.best < 600 && a.team.length === 5, 'chơi nhiều ngày vẫn đi tiếp, không lạm phát');

// ---- cơ bản ----
assert(!G.buy(G.newGame(), 0, 'atk'), 'không đủ vàng thì không mua được');
assert(G.advance(G.newGame(), 1e9, rng) <= G.OFFLINE_CAP, 'bù offline phải có trần');
// ---- chọn ải ----
{
  const s = at({stage: 40, best: 40, gems: 0});
  assert(G.goTo(s, 25) && s.stage === 25 && !s.push && s.best === 40, 'chọn ải cũ thì ở lại cày');
  for (const n of [0, 41, 2.5, NaN]) assert(!G.goTo(s, n) && s.stage === 25, 'ải chưa mở');
  assert(G.goTo(s, 40) && s.push, 'về ải xa nhất thì đi tiếp');
  const farm = (best, stage, push = false) => { // đội rất mạnh, chơi 1 giờ
    const f = at({best, stage, push, essence: 1e6, gems: 0, pets: {cat: 1}, pet: 'cat'}), c = {chest: 0, pet: 0}; G.advance(f, 3600, rng, t => { if (t in c) c[t]++; }); return {...c, f};
  };
  const low = farm(100, 1); assert(low.f.stage === 1 && low.f.best === 100 && low.chest === 0 && low.f.gems - low.f.topLv * 10 <= 15 * 60, 'cày ải quá dễ không ra thêm ngọc');
  const boss = farm(100, 80); assert(boss.pet === 0 && boss.f.gems - boss.f.topLv * 10 <= 15 * 60, 'trùm cũ không cho ngọc, không ra thú');
  const wait = farm(20, 20); assert(wait.f.stage === 20 && wait.f.best === 21, 'tắt tự tiến thì chỉ mở ải kế, thưởng lần đầu một lần');
  assert(farm(20, 20, true).f.best > 100, 'bật tự tiến thì đi tiếp');
  const back = G.restore({v: 3, heroes: [1], stage: 12, best: 12, top: 90, essence: 5, rebirths: 3, autoRe: true}); assert(back.best === 91 - 1 && back.stage === 12 && back.essence === 5 && !('rebirths' in back), 'ván từng tái sinh giữ kỷ lục và phần thưởng');
}
// ---- quay thưởng ----
{
  const s = at({gems: 99}); assert.strictEqual(G.pull(s, 1, rng), null); assert.strictEqual(s.gems, 99);
  const p = at({gems: 1e7}), worst = () => 0; // luôn ra phẩm thấp nhất
  const got = []; for (let i = 0; i < G.PITY_LEGEND; i++) got.push(...G.pull(p, 1, worst));
  assert.strictEqual(G.tierOf(got[G.PITY_EPIC - 1].id), 2, 'lượt 10 chắc chắn Sử thi');
  assert.strictEqual(G.tierOf(got[G.PITY_LEGEND - 1].id), 3, 'lượt 60 chắc chắn Huyền thoại');
  const same = got.filter(h => h.id === 0).length; // người số 0 có sẵn từ đầu
  assert(same > 45 && p.heroes[0] === G.STAR_MAX && got.filter(h => h.id === 0)[44].up, 'thẻ trùng thứ 45 lên 10 sao');
  const q = at({gems: 1e4, pulls: 9}); for (const star of [1, 1, 1, 1, 2, 2]) assert.strictEqual(G.pull(q, 1, worst).find(h => h.id === 0).star, star);
  q.heroes[0] = G.STAR_MAX - 1; q.dup[0] = 4; q.pityEpic = 0; assert(G.pull(q, 1, worst)[0].up && q.heroes[0] === G.STAR_MAX && q.dup[0] === 0, 'lên sao cuối');
  assert(G.pull(q, 1, worst)[0].refund > 0 && q.dup[0] === 0, 'quá sao tối đa thì hoàn ngọc');
  const n = at({gems: 9e8}), c = [0, 0, 0, 0]; for (let i = 0; i < 2000; i++) for (const h of G.pull(n, 10, rng)) c[G.tierOf(h.id)]++;
  console.log('tỉ lệ thật kèm bảo đảm:', c.map(x => (x / 200).toFixed(1) + '%').join(' '));
  assert(n.heroes.every(x => x > 0), 'nhân vật nào cũng quay ra được');
}
// ---- đội hình ----
{
  const s = at({}); s.heroes = s.heroes.map(() => 1);
  assert(G.TEAM === 5 && !G.place(s, 5, 4), 'đội tối đa 5 người');
  G.place(s, 1, 4); G.place(s, 0, 4);
  assert(s.team[0] === 4 && s.team[1] === 0, 'đang đứng ô khác thì đổi chỗ');
  G.autoTeam(s); assert(new Set(s.team).size === 5 && !s.team.includes(-1), 'không trùng người');
}
for (let race = 0; race < G.RACES.length; race++) { // chủng tộc nào cũng tung được kỹ năng
  const s = G.newGame(); s.heroes[race * 4] = 1; s.team[0] = race * 4; s.b.hp[0] = 0.5;
  const used = []; for (let i = 0; i < 40; i++) G.step(s, 0.1, rng, (t, d) => t === 'skill' && used.push(d.race));
  assert(used.includes(race), G.RACES[race].skill);
}
// ---- quái ----
{
  const seen = {}, count = {elite: 0, boss: 0}, s = at({}); G.pull(s, 5, rng); let e = null, chest = 0, flee = 0, back = 0;
  for (let i = 0; i < 8 * 36000; i++) {
    G.step(s, 0.1, rng, t => { chest += t === 'chest'; flee += t === 'flee'; back += t === 'revive'; });
    if (s.b.enemy && s.b.enemy !== e) { e = s.b.enemy; seen[e.kind] = (seen[e.kind] || 0) + 1; count.elite += e.elite; count.boss += e.boss; assert(e.boss ? e.kind === G.zoneOf(s.stage).boss : e.kind === 'chest' || G.zoneOf(s.stage).kinds.includes(e.kind)); }
    assert(!e || e.t < 200, 'trận nào cũng phải kết thúc: ' + e?.kind);
  }
  console.log('quái sống qua một bước trong 8h (không tính con chết ngay):', JSON.stringify({...seen, ...count, chest, flee, back}));
  for (const k in G.MONSTERS) assert(seen[k], 'phải gặp ' + k);
  assert(count.elite && chest && back);
}
// ---- thủ, né, sát thương chí mạng ----
{
  const fight = (def, dodge, seed) => { // một đòn của quái trúng người số 0
    const s = G.newGame(); let hurt = 0, miss = 0; G.step(s, 0.1, () => 0.5); Object.assign(G.teamStats(s).list[0], {def, dodge, atk: 0}); s.b.ecd = 0;
    G.step(s, 0.1, () => seed, (t, d) => { if (t === 'hurt') hurt = d.dmg; if (t === 'dodge') miss++; }); return {hurt, miss, hp: s.b.hp[0]};
  };
  const bare = fight(0, 0, 0.5).hurt; assert(bare > 0 && Math.abs(fight(0.25, 0, 0.5).hurt - bare * 0.75) < 1e-9, 'thủ giảm đúng phần sát thương');
  const d = fight(0, 0.3, 0.2); assert(d.miss === 1 && d.hurt === 0 && d.hp === 1 && fight(0, 0.3, 0.4).miss === 0, 'né thì không mất máu');
  const s = G.newGame(), before = G.heroStats(s, 0); s.gear[0][0] = {sl: 0, rar: 3, lv: 1, q: 100, af: [[5, 5], [6, 3], [7, 20]]}; const after = G.heroStats(s, 0);
  for (const [k, v] of [['def', 0.05], ['dodge', 0.03], ['critDmg', 0.2]]) assert(Math.abs(after[k] - before[k] - v) < 1e-9, 'đồ cộng ' + k);
  const wear = rar => { s.gear[0] = G.SLOTS.map((_, sl) => ({sl, rar, lv: 1, q: 100, af: []})); return G.heroStats(s, 0); };
  for (const [k, low, top] of [['def', 0.05, 0.19], ['dodge', 0.02, 0.08], ['critDmg', 0.08, 0.3]]) assert(Math.abs(wear(0)[k] - before[k] - low) < 1e-9 && Math.abs(wear(5)[k] - before[k] - top) < 1e-9, 'đồ không dòng phụ vẫn cộng ' + k);
  s.gear[0] = G.SLOTS.map((_, sl) => ({sl, rar: 5, lv: 1, q: 100, af: [[5, 99], [6, 99]]})); const cap = G.heroStats(s, 0); assert(cap.def === 0.6 && cap.dodge === 0.4, 'thủ và né có trần');
  s.gear[0] = Array(6).fill(null); s.b.st = null; const dmg = []; G.step(s, 0.1, () => 0, (t, e) => t === 'hit' && e.crit && dmg.push(e.dmg)); G.step(s, 0.1, () => 0, (t, e) => t === 'hit' && e.crit && dmg.push(e.dmg));
  assert(dmg.length && Math.abs(dmg[0] - G.heroStats(s, 0).atk * G.RACES[0].critDmg) < 1e-9, 'chí mạng nhân đúng hệ số');
}
// ---- trang bị ----
{
  const s = G.newGame(), base = wire(G.heroStats(s, 0));
  for (let i = 0; i < 300; i++) {
    const it = G.makeItem(50, rng, i % 2); s.bag = [it]; s.sellBelow = 0;
    assert(G.equip(s, 0, 0) && s.bag.length === 0 && G.unequip(s, 0, it.sl) && s.bag[0] === it);
  }
  assert.deepStrictEqual(wire(G.heroStats(s, 0)), base, 'tháo hết đồ thì chỉ số về như cũ');
  s.bag = []; for (let i = 0; i < 100; i++) G.stash(s, G.makeItem(1 + i, rng));
  assert(s.bag.length === G.BAG && s.gold > 0, 'túi đầy thì tự bán');
  const before = s.bag.length; s.sellBelow = 5; G.stash(s, {sl: 0, rar: 4, lv: 1, q: 100, af: []}); assert.strictEqual(s.bag.length, before, 'tự bán theo phẩm');
  s.sellBelow = 0; const top = G.SLOTS.map((_, sl) => Math.max(0, ...s.bag.filter(i => i.sl === sl).map(G.score)));
  G.equipBest(s); G.SLOTS.forEach((_, sl) => assert.strictEqual(G.score(s.gear[0][sl]), top[sl], 'mặc món mạnh nhất'));
}
// ---- cấp và đồ riêng từng người ----
{
  const s = G.newGame(); s.heroes[4] = s.heroes[8] = 1; G.place(s, 1, 4); s.gear[0][0] = G.makeItem(1, rng); s.gear[0][0].sl = 0;
  const alone = wire(G.heroStats(s, 4)); s.gear[0][0].q = 999; s.hlv[0] = 50; G.changed(s);
  assert.deepStrictEqual(wire(G.heroStats(s, 4)), alone, 'đồ và cấp của người này không cộng cho người kia');
  s.hlv[0] = 1; s.b.hp[1] = 0; s.b.enemy = {kind: 'slime', hp: 0, max: 1, atk: 0, t: 0}; G.step(s, 0.1, rng);
  assert(s.hxp[0] === 15 && s.hxp[4] === 3 && s.hxp[8] === 0, 'kết liễu được gấp 3, gục được một nửa, ngoài đội không có');
  const it = s.gear[0][0]; G.place(s, 0, 8);
  assert(s.gear[0][0] === it && !s.gear[8][0], 'rời đội vẫn giữ đồ của mình');
  s.gear[4][0] = null; const n = s.bag.length; assert(G.equipBest(s) >= 1 && [...s.gear[4], ...s.gear[8]].includes(it) && s.bag.length === n, 'mặc đồ tốt nhất thì đổi được với người ngoài đội');
}
// ---- nâng cấp và lối rèn riêng từng người ----
{
  const s = at({gold: 1e6}); s.heroes[4] = s.heroes[8] = 1; G.place(s, 1, 4);
  const other = wire(G.heroStats(s, 4)), me = G.heroStats(s, 0);
  assert(G.buy(s, 0, 'atk') && G.heroStats(s, 0).atk > me.atk); assert.deepStrictEqual(wire(G.heroStats(s, 4)), other, 'rèn người này không cộng cho người kia');
  s.auto = true; s.path[0] = 1; s.path[4] = 2; s.b.enemy = {kind: 'slime', hp: 0, max: 1, atk: 0, t: 0}; G.step(s, 0.1, rng);
  assert(s.up[0].atk > s.up[0].hp && s.up[4].hp > s.up[4].atk && s.up[8].atk === 0, 'tự nâng cấp theo lối rèn, chỉ cho người trong đội');
  const h = G.PATHS.map((_, p) => { s.path[0] = p; return G.heroStats(s, 0); });
  assert(h[1].atk > h[0].atk && h[2].hp > h[0].hp && h[3].skill > h[0].skill, 'mỗi lối mạnh một mặt');
  const strong = {sl: 0, rar: 3, lv: 10, q: 100, af: []}; s.bag = [strong]; for (let i = 0; i < G.BAG; i++) G.stash(s, {sl: 0, rar: 0, lv: 18, q: 100, af: []});
  assert(s.bag.length === G.BAG && s.bag.includes(strong) && G.price(strong) < G.price(s.bag[1]), 'túi đầy thì bán món yếu nhất, không phải món rẻ nhất');
}
// ---- bản lưu ----
{
  const back = G.restore(wire(G.pack(a)));
  for (const f of Object.keys(a)) if (f !== 'b') assert.deepStrictEqual(back[f], a[f], 'giữ ' + f);
  const full = G.restore(wire(G.pack(one))); full.dust = 0.12345678901234567; full.topLv = 1e4; full.gold = 1.234e60; full.hlv = full.hlv.map(() => 12345); full.hxp = full.hxp.map(() => 1.234e60); full.heroes = full.heroes.map(() => 10); full.dup = full.dup.map(() => 4); full.up.forEach(u => { for (const k in u) u[k] = G.UPS[k].max; }); full.pets = {cat: 20, turtle: 20, rabbit: 20, owl: 20};
  G.autoTeam(full); const big = sl => ({sl, rar: 5, lv: 12345, q: 115, af: [[0, 24], [1, 24], [2, 12], [3, 8]]});
  full.gear = full.gear.map(g => g.map((_, sl) => big(sl))); full.bag = Array.from({length: G.BAG}, () => big(5));
  // Supabase giới hạn 8000 ký tự, đo theo cách jsonb viết ra (có dấu cách, số viết đủ chữ số)
  const size = JSON.stringify({s: G.pack(full), at: Date.now()}, (k, v) => v === 1.234e60 ? '9'.repeat(61) : v).replace(/[,:]/g, '$& ').length;
  console.log('bản lưu lớn nhất:', size, 'ký tự'); assert(size < 7500);

  // v2: cả đội chung cấp, đồ gắn với ô
  const old = G.restore({v: 2, lv: 40, xp: 7, best: 60, topLv: 40, heroes: [1, 0, 0, 0, 2, 0, 0, 0, 1], team: [4, -1, 0], gear: [[[0, 2, 50, 100, 0, 9]], [null, [1, 1, 40, 90]], [[0, 0, 30, 100]]], bag: [[3, 1, 9, 100, 1, 5]]});
  assert(old.hlv[4] === 40 && old.hlv[0] === 40 && old.hlv[8] === 40 && old.hlv[1] === 1 && old.hxp[0] === 7 && old.topLv === 40);
  assert(old.gear[4][0].lv === 50 && old.gear[0][0].lv === 30 && old.gear[4][0].af[0][1] === 9, 'đồ theo người đang đứng ô');
  assert(G.restore({v: 3, heroes: [1, 0, 2], up: {atk: 14, crit: 7}}).up.map(u => u.atk + u.crit).join('') === '21021' + '0'.repeat(21), 'nâng cấp chung cũ chia cho người đã có');
  { const o = G.restore({v: 3, heroes: [7, 0, 2]}); assert(o.heroes[0] === 7 && o.dup.every(n => n === 0), 'ván cũ giữ nguyên sao'); }
  { // ván cũ 10 người: giữ 5 người mạnh nhất, không mất món đồ nào
    const ten = G.newGame(); ten.heroes = ten.heroes.map((_, id) => id < 10 ? 1 : 0); ten.gear = ten.gear.map((g, id) => id < 10 ? g.map((_, sl) => ({sl, rar: 0, lv: 1 + id, q: 100, af: []})) : g);
    const o = G.restore(wire({...G.pack(ten), team: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]})), all = x => x.gear.flat().concat(x.bag).filter(Boolean).map(i => i.sl + '.' + i.lv).sort().join();
    assert(o.team.join() === '3,7,2,6,1' && all(o) === all(ten) && o.gear[3].every(i => i.lv > 5) && o.hlv.length === 24, 'chuyển đội 10 người: ' + o.team);
    const late = G.restore({v: 2, lv: 9, heroes: [1, 0, 0, 0, 2], team: [-1, -1, -1, -1, -1, -1, 4, 0], gear: [,,,,,, [[0, 2, 50, 100]]]}); assert(late.team.join() === '4,0,-1,-1,-1' && late.gear[4][0].lv === 50, 'người ở ô thứ 7 không bị bỏ rơi');
  }
  assert(old.bag.length === 2 && old.bag.some(i => i.sl === 1 && i.lv === 40), 'đồ ở ô trống về túi');
  assert.deepStrictEqual(wire(G.restore(wire(G.pack(old)))), wire(old));

  // ván thời con cáo
  const v1 = {v: 1, lv: 78, xp: 5, gold: 1e6, stage: 97, best: 97, kills: 3, up: {atk: 60, hp: 60, spd: 50, crit: 80}, essence: 7, rebirths: 1, era: 2,
    gear: {weapon: {slot: 'weapon', rar: 2, power: 9e4}, armor: null, charm: {slot: 'charm', rar: 4, power: 5}}, pets: {owl: 3}, pet: 'owl', sk: {flare: 1}, boost: 0, auto: false};
  const m = G.restore(v1);
  assert(m.best === 97 && m.essence === 7 && m.era === 2 && m.pet === 'owl' && m.auto === false && m.topLv === 78 && m.hlv[0] === 78 && m.hlv[1] === 1 && m.gems > 1500);
  assert(m.gear[0][0].rar === 2 && m.gear[0][5].rar === 4 && !m.gear[0][3]);
  G.pull(m, 10, rng); G.advance(m, 1800, rng); console.log('ván cũ ải 97 sau 30 phút:', m.stage); assert(m.stage > 40, 'ván cũ chơi tiếp được');

  const evil = '<img src=x onerror=alert(1)>', ok = wire(G.pack(a));
  for (const bad of [{v: 9}, {stage: evil}, {gold: null}, {hlv: [0]}, {hlv: [evil]}, {hxp: [evil]}, {hxp: [-1]}, {up: {atk: evil}}, {up: [evil]}, {up: [5]}, {up: ['9' + '00'.repeat(5)]}, {up: ['0' + '00zz'.repeat(2)]}, {pets: {cat: 99}}, {heroes: [evil]}, {heroes: [11]}, {dup: [evil]}, {dup: [5]}, {dup: [-1]}, {team: [evil]}, {team: [99]}, {sellBelow: 1.5},
    {bag: [evil]}, {bag: ['092s.1']}, {bag: ['012s.' + evil]}, {bag: ['012s801.1']}, {bag: ['012s1.1']}, {bag: ['012s.']}, {bag: [[0, 1, 1, 100]]}, {bag: [{}]}, {gear: [[evil]]}])
    assert.throws(() => G.restore({...ok, ...bad}), undefined, JSON.stringify(bad));
  assert.throws(() => G.restore(null)); assert.throws(() => G.restore({}));
  const odd = G.restore({...ok, pet: evil, heroes: [1], team: [0, 0, 5]});
  assert(odd.pet in G.PETS && odd.team.join() === '0' + ',-1'.repeat(4), 'bỏ người trùng, người chưa có');
}
// ---- chọn ván giữa hai máy ----
assert(G.ahead(at({best: 5}), at({best: 4, hlv: [99]})) && !G.ahead(at({}), at({})));
assert(G.ahead(at({era: 1}), at({essence: 999})), 'tự xóa thì ván cũ không sống lại');
// ---- ngôn ngữ: không sót câu nào ----
{
  const fs = require('fs'), src = f => fs.readFileSync(__dirname + '/' + f, 'utf8');
  const lang = (saved, langs = ['fr-FR']) => new Function('localStorage', 'navigator', src('lang.js') + 'return {LANGS, WORDS, LANG, T};')({getItem: k => saved[k] ?? null}, {languages: langs});
  const {LANGS, WORDS} = lang({}), cols = Object.keys(LANGS).length - 1;
  const VI = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i, slots = s => (s.match(/\{\d\}/g) ?? []).sort().join();
  for (const [k, row] of Object.entries(WORDS)) {
    assert(row.length === cols && row.every(Boolean), 'thiếu bản dịch: ' + k);
    for (const w of row) assert(slots(w) === slots(k) && !VI.test(w), `bản dịch sai chỗ điền số hoặc còn tiếng Việt: ${k} → ${w}`);
  }
  assert.strictEqual((src('lang.js').match(/^  '.*': \[/gm) ?? []).length, Object.keys(WORDS).length, 'lang.js có câu bị lặp');
  const used = new Set(), use = (s, where) => { used.add(s); assert(s in WORDS, `chưa dịch (${where}): ${s}`); };
  // chữ có sẵn trong trang
  const body = html.slice(html.indexOf('<header>'), html.indexOf('<script id="core">'));
  for (const [, s] of body.matchAll(/>([^<]+)</g)) if (/\p{L}/u.test(s)) use(s.trim(), 'trang'); // bỏ qua biểu tượng
  for (const [, s] of body.matchAll(/ (?:title|placeholder|aria-label)="([^"]*)"/g)) use(s, 'thuộc tính');
  // tên trong luật chơi, kể cả tên không dấu như Lan, Orc
  const D = new Function(core + 'return [UPS, PATHS, RACES, SLOTS, AFFIX, PETS, MONSTERS, ZONES].flatMap(Object.values).flatMap(o => [o.name, o.skill, o.text, o.label, o.note, o.title]).concat(TIERS, NAMES, RARITY).filter(Boolean);')();
  for (const s of D) use(s, 'luật chơi');
  // chữ trong code: chuỗi tiếng Việt phải có bản dịch, và không được nằm trong `mẫu chuỗi`
  const ui = html.slice(html.lastIndexOf('<script>'));
  for (const [name, code] of [['giao diện', ui], ['account.js', src('account.js')]]) {
    const clean = code.replace(/^\s*\/\/.*$|\s\/\/ .*$/gm, '').replace(/new Error\('[^']*'\)/g, '');
    for (const [, s] of clean.matchAll(/T\('([^']*)'/g)) use(s, name);
    const rest = clean.replace(/'([^'\n]*)'/g, (_, s) => { if (VI.test(s) || Object.hasOwn(WORDS, s)) use(s, name); return ''; });
    assert(!VI.test(rest), `${name} còn chữ chưa qua T(): ` + rest.split('\n').find(l => VI.test(l)));
  }
  for (const k in WORDS) assert(used.has(k), 'bản dịch thừa: ' + k);
  // chọn tiếng
  assert(lang({}).LANG === 'en' && lang({}, ['ko-KR', 'en']).LANG === 'ko' && lang({}, ['zh-TW']).LANG === 'zh');
  assert(lang({'cao-giu-den': '{}'}, ['en']).LANG === 'vi' && lang({'cao-giu-den': '{}', 'cao-giu-den-lang': 'ja'}).LANG === 'ja' && lang({'cao-giu-den-lang': 'xx'}).LANG === 'en');
  assert(lang({}).T('Cấp {0}', 5) === 'Lv 5' && lang({}).T('không có') === 'không có');
  console.log(`ngôn ngữ: ${Object.keys(WORDS).length} câu × ${cols + 1} tiếng`);
}
// sprites.js: đủ 24 nhân vật, mỗi người một hình khác nhau, màu hợp lệ, vung hết tay không bị cắt ở mép
{
  const {heroGrid, petGrid, PW, PH, LOOKS, SW, SH} = new Function(require('fs').readFileSync(__dirname + '/sprites.js', 'utf8') + ';return {heroGrid, petGrid, PW, PH, LOOKS, SW, SH}')();
  assert.equal(LOOKS.length, 24);
  for (const k in G.PETS) for (const bob of [0, 1]) assert(petGrid(k, bob).slice(0, PW * PH).every(col => col === null || /^#[0-9a-f]{6}$/.test(col)), 'thú ' + k);
  assert.equal(new Set(Object.keys(G.PETS).map(k => petGrid(k).join())).size, 4);
  assert.equal(new Set(LOOKS.map((_, i) => heroGrid(i).join())).size, 24);
  for (let id = 0; id < 24; id++) for (let sl = 0; sl < 6; sl++) for (let n = 1; n < 7; n++) { // món nào mặc vào cũng nhìn ra được
    const look = '0'.repeat(sl) + n + '0'.repeat(5 - sl); assert(heroGrid(id, 0, 0, look).join() !== heroGrid(id, 0, 0).join(), `nhân vật ${id} mặc ${look} không đổi hình`);
  }
  for (let id = 0; id < 24; id++) for (const [bob, arm, look] of [[0, 0], [1, 1], [0, 1 / 3, '111111'], [0, 0, '666666'], [1, 1, '666666']]) heroGrid(id, bob, arm, look).slice(0, SW * SH).forEach((col, i) => {
    assert(col === null || /^#[0-9a-f]{6}$/.test(col), `nhân vật ${id}: màu ${col}`);
    assert(col === null || (i % SW > 0 && i % SW < SW - 1 && i >= SW), `nhân vật ${id} chạm mép khung`);
  });
}
// scenes.js: vùng nào cũng có cảnh, vẽ không lỗi, màu và tọa độ hợp lệ
{
  const fs = require('fs'), src = f => fs.readFileSync(__dirname + '/' + f, 'utf8');
  let n = 0;
  const ctx = {set fillStyle(v) { assert(/^#[0-9a-f]{6}([0-9a-f]{2})?$|^rgba\([\d., -]+\)$/.test(v), 'màu cảnh: ' + v); }, globalAlpha: 1, beginPath() {}, arc() {}, fill() {}, drawImage() {},
    fillRect(...a) { n++; assert(a.every(Number.isFinite), 'tọa độ cảnh'); }};
  const {SCENES, drawScene, drawBits, lamp} = new Function('document', src('sprites.js') + src('scenes.js') + ';return {SCENES, drawScene, drawBits, lamp}')({createElement: () => ({getContext: () => ctx})});
  assert.strictEqual(SCENES.length, G.ZONES.length, 'mỗi vùng một cảnh');
  SCENES.forEach((_, z) => { n = 0; for (const t of [0, 7.3]) { drawScene(ctx, z, z, t); drawBits(ctx, z, t); } assert(n > 1000); });
  lamp();
}
// icons.js: lưới đủ 12x12, màu có thật, chỗ nào gọi biểu tượng thì biểu tượng phải có
{
  const src = require('fs').readFileSync(__dirname + '/icons.js', 'utf8');
  const {ICONS, INK, EMOJI, LOGO, GLYPHS, dotsOf, num, pix, iconSheet} = new Function(src + ';return {ICONS, INK, EMOJI, LOGO, GLYPHS, dotsOf, num, pix, iconSheet}')();
  for (const [k, g] of Object.entries(ICONS)) assert(/^(.{12}\|){11}.{12}$/.test(g) && [...g].every(c => c === '.' || c === '|' || c in INK), 'biểu tượng sai lưới: ' + k);
  assert(/^(.{16}\|){15}.{16}$/.test(LOGO) && [...LOGO].every(c => c === '.' || c === '|' || c in INK), 'logo sai lưới');
  assert(Object.values(GLYPHS).every(g => g.length === 7 && g.every(row => row.length === g[0].length)), 'chữ số sai lưới');
  assert(dotsOf('1.2K').w === 4 + 1 + 2 + 1 + 6 + 1 + 6 && num('+48.2K').includes('+48.2K') && num('đ5') === 'đ5');
  const used = [...html.matchAll(/icon\('(\w+)'\)|data-ico="(\w+)"|#i-(\w+)|hot\('(\w+)'/g)].map(m => m[1] ?? m[2] ?? m[3] ?? m[4]).concat(Object.values(EMOJI));
  assert(used.length > 20 && used.every(k => ICONS[k]), 'thiếu biểu tượng: ' + used.filter(k => !ICONS[k]));
  assert(iconSheet().includes('id="i-coin"') && pix('💎 5') === pix('💎') + ' 5');
}
// build.sh: file nào trang cần tải cũng phải được đưa lên mạng
{
  const fs = require('fs'), src = f => fs.readFileSync(__dirname + '/' + f, 'utf8'), sh = src('build.sh');
  const need = [...(html + src('account.js')).matchAll(/src(?:=|: )["']([\w/.-]+\.js)["']/g)].map(m => m[1]);
  assert(need.length >= 5 && need.every(f => sh.includes(f)), 'build.sh thiếu file: ' + need.filter(f => !sh.includes(f)));
  // các đoạn code chung một không gian tên: trùng tên hoặc sai cú pháp thì trang trắng
  new Function(['icons.js', 'sprites.js', 'scenes.js', 'lang.js', 'account.js'].map(src).join('\n') + core + html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>')));
}
console.log('OK');
