const W = require('../watch.js'),
  assert = require('node:assert/strict'),
  fs = require('fs');
let summary = {};
const eq = assert.equal;
function listen(s, id) {
  const st = W.get(s, id);
  s.freq = st.f;
  s.gain = st.g;
  if (!st.heard) assert(W.receive(s));
  eq(W.receive(s), false);
  if (st.cw) {
    const init = s.power;
    eq(W.decode(s, st.id, '?'), false);
    for (let ch of st.cw.slice(st.decoded.length)) assert(W.decode(s, st.id, ch));
    eq(init, s.power);
    eq(st.cw, st.decoded);
  }
  if (st.clip)
    assert(fs.existsSync(require('node:path').join(__dirname, '..', 'voice', st.clip + '.mp3')));
}
function plot(s, id) {
  let st = W.get(s, id);
  for (let a = 0; a < 2; a++) {
    const t = W.bearing(st, a);
    s.aim = (t + 15) % 360;
    eq(W.pin(s, st), false);
    s.aim = (t + 357) % 360;
    assert(W.pin(s, st));
  }
  assert(W.fixed(st));
  eq(W.pin(s, st), false);
}
function track(s) {
  let signals = new Set(s.stations.map((a) => a.f));
  eq(signals.size, s.stations.length);
  for (let st of s.stations) assert(st.f >= 3000 && st.f <= 4000 && st.f % 5 === 0);
  let [req, st] = W.need(s),
    guard = 0;
  while (req !== 'send' && guard++ < 10) {
    if (req === 'listen') listen(s, st.id);
    else if (req === 'plot') plot(s, st.id);
    else throw new Error(req);
    [req, st] = W.need(s);
  }
  eq(req, 'send');
}
function assertRetry(s) {
  let c = W.retry(s);
  eq(c.power, s.checkpoint.power);
  eq(c.people, s.checkpoint.people);
  eq(c.records.length, s.checkpoint.records.length);
  eq(c.min, 0);
  eq(c.brief, null);
  eq(c.ended, null);
  eq(c.stations[0].f, s.stations[0].f);
}
for (let i = 0; i < 1500; i++) {
  let s = W.fresh(i % 2 === 0),
    optional = i % 3 === 0,
    picked = (i >>> 2) % 8;
  eq(W.time(s), '21:00');
  eq(s.power, 100);
  eq(W.can(s, 'crank'), 'used');
  for (let a = 0; a < 3; a++) {
    const wrong = picked & (1 << a);
    if (optional) for (let st of s.stations) listen(s, st.id);
    track(s);
    if (optional) eq(s.evidence.length, a + 1);
    let ans = [
      wrong ? 'Pier' : s.channel,
      wrong ? s.flooded : s.flooded === 'Dunes' ? 'Ridge' : 'Dunes',
      wrong ? (s.boat === 'one' ? 'two' : 'one') : s.boat,
    ][a];
    assert(W.decide(s, ans));
    assertRetry(s);
    if (a < 2) assert(W.next(s));
  }
  eq(s.ended, picked & 4 ? 'echo' : 'launch');
  eq(s.people, (picked & 1 ? 0 : 4) + (picked & 2 ? 0 : 5));
  assert(s.power >= 0);
  let k = s.ended + '-' + s.people;
  summary[k] = (summary[k] || 0) + 1;
}
for (let i = 0; i < 30; i++) {
  let s = W.fresh(i % 2 === 0);
  for (let act = 0; act < 2; act++) {
    for (let st of s.stations) {
      listen(s, st.id);
      if (!st.cw && (i % 2 || act === 0 || st.id !== 'crew')) plot(s, st.id);
    }
    if (!W.can(s, 'send'))
      assert(W.decide(s, act ? (s.flooded === 'Dunes' ? 'Ridge' : 'Dunes') : s.channel));
    else assert(W.decide(s, null));
    W.next(s);
  }
  if (W.stranded(s)) {
    s = W.rewind(s);
    eq(s.act, 1);
    eq(s.min, 0);
    track(s);
    assert(W.decide(s, 'Ridge'));
    W.next(s);
    assert(!W.stranded(s));
  }
  if (!s.crank) assert(W.crank(s));
  eq(W.crank(s), false);
  track(s);
  assert(W.decide(s, s.boat));
}
let s = W.fresh();
s.min = 58;
eq(W.can(s, 'pin'), 'time');
eq(W.can(s, 'receive'), 'time');
eq(W.can(s, 'send'), 'time');
for (let i = 0; i < 3; i++) {
  W.decide(s, null);
  W.next(s);
}
eq(s.ended, 'storm');
console.log('1500 generated campaigns plus 30 power edge cases passed.', summary);
