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
