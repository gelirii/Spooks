'use strict';
const assert = require('node:assert/strict');
const World = require('../world.js');
global.Faith = require('../faith.js');
const W = World,
  day = 86400,
  year = day * 360;
const go = (s, t) => W.advance(s, t * day);
const perform = (s, p = 'bolt', hit = null, n = 0) => {
  const i = s.isles[n];
  return W.act(s, p, i.x + (hit === 'fox' ? 0.5 * i.rx : 0), i.y + (hit === 'fox' ? 0.3 * i.ry : 0), hit);
};
const get = (s, key, n = 0) => s.isles[n].customs.find((c) => c.key === key);
function audit(s) {
  assert(!Object.hasOwn(s, 'energy'));
  const copy = JSON.stringify(s, (k, x) => {
    if (typeof x === 'number') assert(Number.isFinite(x), 'Number failed to serialise ' + k);
    return x;
  });
  assert.equal(JSON.parse(copy).serial, s.events.length + 1);
  for (let i of s.isles) {
    for (const [key, condition] of Object.entries(i.fx)) {
      assert(W.powers[key].days > 0);
      assert.equal(s.events[condition.root - 1].isle, i.id);
      assert(condition.until > W.dayOf(s));
    }
    assert(Number.isInteger(i.pop) && i.pop >= 32);
    for (const a of W.animals) assert(i.animals[a] >= 0);
    for (const g of Faith.traditions.list(i)) {
      assert(g.rows.length > 1);
      const total = g.parts.reduce((n, p) => n + p.pct, 0);
      assert(total <= 100 && total >= g.pct);
      if (g.kind !== 'hunt') assert.equal(total, g.pct);
      for (const v of g.rows) assert.equal(Faith.traditions.following(i, v.c), v.pct);
      if (g.t.law) assert.equal(s.events[g.t.law - 1].isle, i.id);
    }
    for (const c of i.customs) {
      assert(c.share > 0 && c.share <= 100);
      assert.equal(s.events[c.root - 1].type, 'belief');
      assert.equal(s.events[c.latest - 1].isle, i.id);
    }
  }
  for (let [k, e] of s.events.entries()) {
    assert.equal(k + 1, e.id);
    assert(!e.text.includes('undefined'));
    for (let id of e.parents) {
      assert(id > 0 && id < e.id);
      assert(s.events[id - 1].d <= e.d, 'history out of order');
    }
  }
}
{
  let s = W.create(44),
    i = s.isles[0],
    n = i.animals.fox,
    p = i.pop;
  assert.equal(W.phase(W.dayOf(s)), 3);
  go(s, 3);
  const fire = perform(s);
  assert(i.pop < p && fire.result.ruin);
  const fox = perform(s, 'bolt', 'fox');
  assert.equal(i.animals.fox, n - 1);
  assert.equal(i.face, 'fire');
  assert(get(s, 'animal-fox').claim.includes('red coat'));
  assert(get(s, 'elect-fire').claim.includes('chosen'));
  assert(!get(s, 'moon-4'));
  go(s, 30);
  const later = perform(s);
  assert.equal(i.face, 'moon');
  const lunar = get(s, 'moon-4');
  assert.equal(lunar.cadence, 'moon0');
  assert.deepEqual(s.events[lunar.root - 1].parents, [fire.id, later.id]);
  assert(s.events[get(s, 'animal-fox').root - 1].parents.includes(fox.id));
  go(s, 14);
  assert.equal(lunar.rites, 0);
  go(s, 1);
  assert.equal(lunar.rites, 1);
  const first = lunar.latest;
  perform(s, 'accident');
  assert(get(s, 'fast').claim.includes('immortal'));
  assert(s.events[get(s, 'fast').root - 1].parents.includes(first));
  go(s, 30);
  assert.equal(lunar.rites, 2);
  go(s, 103 * 360);
  assert.equal(get(s, 'animal-fox').stage, 3);
  assert(lunar.rites >= 1238);
  audit(s);
}
{
  const s = W.create(445);
  go(s, 3);
  perform(s);
  perform(s);
  go(s, 1);
  perform(s);
  assert(!get(s, 'moon-4'), 'one full moon is insufficient');
}
{
  const s = W.create(4);
  go(s, 18);
  perform(s, 'rain');
  go(s, 30);
  perform(s, 'rain');
  const c = get(s, 'moon-0');
  assert.equal(c.cadence, 'moon4');
  go(s, 14);
  assert.equal(c.rites, 0);
  go(s, 1);
  assert.equal(c.rites, 1);
  go(s, 15);
  assert.equal(c.rites, 1);
  audit(s);
}
{
  const s = W.create(6);
  const point = [0.321, 0.411];
  const a = W.act(s, 'bolt', ...point),
    e = s.events[a.id - 1];
  assert.equal(e.x, point[0]);
  assert.equal(e.y, point[1]);
  const start = s.t;
  for (let j = 0; j < 200; j++) assert(perform(s));
  assert.equal(s.acts, 201);
  assert.equal(s.t, start);
  audit(s);
}
{
  const keys = Object.keys(W.powers);
  assert.equal(keys.length, 40);
  for (const key of keys) {
    const s = W.create(923),
      p = W.powers[key],
      t = s.t;
    const { id, result } = perform(s, key);
    const e = s.events[id - 1];
    assert.equal(e.p, key);
    assert(result.body.length > 10, key);
    assert(s.isles[0].customs.length, key);
    if (p.days) assert.equal(s.isles[0].fx[key].until, W.dayOf(s) + p.days, key);
    assert(perform(s, key));
    assert.equal(s.t, t);
    audit(s);
  }
}
{
  const s = W.create(11);
  perform(s, 'bolt');
  const history = JSON.stringify(s.events);
  s.energy = 0;
  for (const i of s.isles) {
    delete i.fx;
    delete i.nextChange;
  }
  const saved = W.restore(JSON.parse(JSON.stringify(s)));
  assert.equal(JSON.stringify(saved.events), history);
  assert(perform(saved, 'wildfire'));
  assert(perform(saved, 'wind'));
  assert.equal(saved.acts, 3);
  assert.equal(saved.t, s.t);
  audit(saved);
}
{
  const s = W.create(0),
    i = s.isles[0];
  perform(s, 'snow');
  perform(s, 'frost');
  const before = i.water;
  perform(s, 'sunshine');
  assert(!i.fx.snow && !i.fx.frost && i.water > before);
  assert(get(s, 'chain-snow-sunshine'));
  assert(!s.isles[1].fx.sunshine);
  perform(s, 'drought');
  const burn = perform(s, 'wildfire');
  const damage = i.damage,
    wood = i.wood;
  go(s, 3);
  assert(i.damage > damage && i.wood < wood);
  perform(s, 'wind');
  assert(get(s, 'chain-wildfire-wind'));
  const rain = perform(s, 'rain');
  assert(!i.fx.drought && !i.fx.wildfire);
  const story = get(s, 'chain-wildfire-rain');
  assert.deepEqual(s.events[story.root - 1].parents, [burn.id, rain.id]);
  perform(s, 'rain');
  perform(s, 'rain');
  assert(i.fx.flood && get(s, 'chain-rain-rain'));
  perform(s, 'wildfire');
  assert(!i.fx.wildfire, 'wet ground prevents an active fire');
  const soil = i.soil;
  go(s, 45);
  assert(!i.fx.flood && i.soil > soil);
  audit(s);
}
{
  const s = W.create(81),
    i = s.isles[0];
  perform(s, 'drought');
  const bolt = perform(s, 'bolt');
  assert(i.fx.wildfire && get(s, 'chain-drought-bolt'));
  const breeze = perform(s, 'wind');
  assert.deepEqual(s.events[get(s, 'chain-wildfire-wind').root - 1].parents, [bolt.id, breeze.id]);
  perform(s, 'snow');
  assert(!i.fx.wildfire && get(s, 'chain-wildfire-snow'));
  perform(s, 'sickness');
  perform(s, 'heal');
  assert(!i.fx.sickness && i.health === 100);
  assert(get(s, 'chain-sickness-heal'));
  perform(s, 'salt');
  perform(s, 'flood');
  assert(!i.fx.salt && i.soil >= 0);
  perform(s, 'blight');
  perform(s, 'frost');
  assert(!i.fx.blight && get(s, 'chain-blight-frost'));
  const pop = W.population(s),
    local = i.pop;
  perform(s, 'wander');
  assert.equal(W.population(s), pop);
  assert(i.pop < local);
  const b = JSON.parse(JSON.stringify(s));
  go(s, 3600);
  for (let j = 0; j < 3600; j++) go(b, 1);
  assert.deepEqual(s, b);
  assert.deepEqual(i.fx, {});
  audit(s);
}
{
  const [up, control, down] = ['fertility', null, 'barren'].map((p) => {
    const s = W.create(321);
    if (p) perform(s, p);
    go(s, 1800);
    assert.deepEqual(s.isles[0].fx, {});
    audit(s);
    return s.isles[0];
  });
  assert(up.pop > control.pop && control.pop > down.pop);
  const herd = (i) => Object.values(i.animals).reduce((a, b) => a + b, 0);
  assert(herd(up) > herd(down));
  const s = W.create(7);
  perform(s, 'barren');
  perform(s, 'fertility');
  assert(!s.isles[0].fx.barren && get(s, 'chain-barren-fertility'));
  audit(s);
}
{
  const s = W.create(51);
  perform(s, 'idea');
  let snapshot = JSON.stringify(s);
  const b = JSON.parse(snapshot);
  W.advance(b, year * 100);
  for (let n = 0; n < 1200; n++) go(s, 30);
  assert.equal(JSON.stringify(s), JSON.stringify(b), 'large jumps must preserve outcomes');
}
{
  const s = W.create(31);
  for (const i of s.isles) {
    while (i.animals.fox) {
      perform(s, 'bolt', 'fox', i.id);
    }
  }
  for (let n = 0; n < 240; n++) {
    perform(s, 'volcano');
  }
  assert.equal(s.isles[0].pop, 32);
  perform(s, 'herds');
  perform(s, 'fertility');
  go(s, 36000);
  assert(
    s.isles.every((i) => i.animals.fox === 0),
    'extinction must persist',
  );
  audit(s);
}
{
  const s = W.create(82);
  go(s, 3);
  perform(s, 'bolt');
  go(s, 30);
  perform(s, 'bolt');
  go(s, 15);
  perform(s, 'luck');
  const c = get(s, 'answer-moon-4');
  assert(c);
  assert(s.events[c.root - 1].parents.includes(get(s, 'moon-4').latest));
}
// In this world rain followed by wind and the pairing of a spring with
// wonder give rise to the two blue wedding customs through ordinary play.
{
  const s = W.create(109),
    i = s.isles[0],
    T = Faith.traditions;
  for (const p of ['rain', 'wind', 'spring', 'awe']) perform(s, p);
  for (const a of W.animals) perform(s, 'bolt', a);
  assert(!T.list(i).length, 'rumours do not count as practices');
  go(s, 7);
  assert.equal(T.list(i).length, 2);
  assert(i.customs.every((c) => !c.rule.includes('must oversee it')));
  const anchors = i.customs.map((c) => c.root);
  // Recreate an older browser save, which stored only prose and separate
  // percentages. A history entry must never change during the upgrade.
  for (const c of i.customs) {
    if (c.form?.kind === 'wedding') c.share = c.form.item === 'a smooth stone' ? 57 : 35;
    if (c.form?.kind === 'hunt') c.share = { hare: 33, deer: 34, fox: 52 }[c.form.animal];
    if (c.key.startsWith('sign-')) c.rule += ' The youngest of each household goes first.';
    delete c.form;
    delete c.anchor;
  }
  delete i.traditions;
  const legacy = JSON.stringify(s),
    history = JSON.stringify(s.events);
  W.restore(s);
  assert.equal(JSON.stringify(s.events), history);
  assert.deepEqual(
    i.customs.map((c) => c.root),
    anchors,
  );
  assert(i.customs.every((c) => !c.rule.includes('youngest')));
  const groups = () => Object.fromEntries(T.list(i).map((g) => [g.kind, g]));
  const { wedding, hunt } = groups();
  assert.equal(wedding.pct, 92);
  assert(wedding.rule.includes('wears blue'));
  assert.deepEqual(wedding.parts, [
    { label: 'Smooth stone', pct: 57 },
    { label: 'Clay cup', pct: 35 },
  ]);
  assert.deepEqual(
    hunt.parts.map((v) => v.pct),
    [33, 1, 18],
  );
  assert.deepEqual(
    hunt.rows.map((v) => v.pct),
    [33, 34, 52],
  );
  assert.equal(hunt.pct, 33);
  assert.equal(T.list(s.isles[1]).length, 0);
  const before = Faith.practice(s, i, W.dayOf(s));
  assert.deepEqual(before.protectedShare, { fox: 0.52, deer: 0.34, hare: 0.33 });
  assert.equal(before.vegetarian, 0);
  go(s, 360);
  // Two wedding variants and three species taboos count as two rites.
  assert.equal(i.rites, anchors.length - 3);
  go(s, 360);
  assert(!groups().hunt.t.law);
  const restart = W.restore(JSON.parse(JSON.stringify(s)));
  go(s, 360);
  go(restart, 360);
  assert.deepEqual(s, restart);
  for (const { t, rows } of T.list(i)) {
    const law = s.events[t.law - 1];
    assert.equal(law.type, 'law');
    assert(rows.every((v) => law.parents.includes(v.c.latest)));
  }
  assert(Faith.practice(s, i, W.dayOf(s)).vegetarian > 0.25);
  go(s, 120 * 360);
  assert(groups().wedding.pct <= 100);
  assert(groups().wedding.rows.every((v) => v.pct > 10));
  assert.equal(s.events.filter((e) => e.isle === 0 && e.tradition === 'wedding').length, 1);
  audit(s);

  const abundant = JSON.parse(legacy),
    j = abundant.isles[0];
  for (const c of j.customs) if (c.rule.startsWith('Each marriage')) c.share = 86;
  W.restore(abundant);
  const fixed = T.list(j).find((g) => g.kind === 'wedding');
  assert.equal(fixed.pct, 100);
  assert.deepEqual(
    fixed.rows.map((v) => v.pct),
    [50, 50],
  );
  assert(fixed.rows.every((v) => v.c.formerShare === 86));
  const again = W.restore(JSON.parse(JSON.stringify(abundant)));
  assert.deepEqual(again, abundant);
  audit(abundant);
}
{
  const s = W.create(44),
    i = s.isles[0],
    T = Faith.traditions;
  perform(s, 'bolt', 'fox');
  go(s, 5);
  assert.equal(T.list(i).length, 0);
  perform(s, 'rain', 'deer');
  go(s, 4 * 360);
  const previous = i.traditions.hunt.law;
  assert(previous);
  assert.equal(Faith.practice(s, i, W.dayOf(s)).vegetarian, 0);
  perform(s, 'rain', 'hare');
  go(s, 2);
  assert(!i.traditions.hunt.law);
  go(s, 3 * 360);
  assert(s.events[i.traditions.hunt.law - 1].parents.includes(previous));
  assert(Faith.practice(s, i, W.dayOf(s)).vegetarian > 0);
  audit(s);
}
{
  // Equal alternatives should not crowd the oldest traditions off the map.
  const i = { customs: [] };
  const T = Faith.traditions;
  for (let j = 0; j < 25; j++) {
    i.customs.push({
      stage: 1,
      share: 40,
      root: j + 1,
      latest: j + 1,
      form: { kind: 'wedding', colour: 'blue', item: 'object ' + j },
    });
    T.register(i);
  }
  const g = T.list(i)[0];
  assert.equal(g.pct, 100);
  assert(g.rows.every((v) => v.pct === 4));
  T.reinforce(i, i.customs[0], 13);
  assert(i.customs[0].share > i.customs[1].share);
  assert.equal(T.list(i)[0].pct, 100);
}
let earliest = Infinity,
  latest = 0,
  pop = 0,
  shortest = Infinity;
const count = Number(process.argv[2] || 12);
for (let k = 0; k < count; k++) {
  let s = W.create(k * 319 + 19);
  if (k % 2) {
    for (let j = 0; j < 90; j++) {
      const keys = Object.keys(W.powers),
        p = keys[(j + k) % keys.length],
        isle = (j + Math.floor(j / keys.length)) % s.isles.length;
      perform(s, p, [null, 'fox', 'deer', 'hare', 'human'][(Math.floor(j / 5) + k) % 5], isle);
      go(s, 137);
    }
  }
  W.advance(s, 1900 * year);
  assert(s.ended);
  assert(s.events.some((e) => e.type === 'legacy'));
  assert(s.events.some((e) => e.type === 'voyage'));
  assert.equal(s.isles[s.pioneer].stage, W.eras.length - 1);
  let t = s.t;
  go(s, 10);
  assert.equal(s.t, t);
  assert.equal(perform(s), null);
  audit(s);
  earliest = Math.min(earliest, Math.floor(t / year) + 1);
  latest = Math.max(latest, Math.floor(t / year) + 1);
  pop += W.population(s);
  shortest = Math.min(shortest, s.events.length);
}
console.log(
  'All checks passed.',
  count,
  'worlds finished in years',
  earliest,
  'to',
  latest,
  'with',
  W.amount(pop / count),
  'people on average and at least',
  shortest,
  'linked records.',
);
