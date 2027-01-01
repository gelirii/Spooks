'use strict';
// Run with node tests/cases.cjs. The assertions below contain spoilers.
const A = require('node:assert/strict'),
  G = require('../case.js');
const checks = { nights: 0, safeSkipped: 0, proofs: 0, secondaryHazards: 0 };
const outcomes = Object.fromEntries(G.kinds.map((k) => [k, 0]));
const routeCoverage = new Set();
function tryProof(c, runner) {
  // Follow a real path from scratch. These are the dependencies of each filing.
  let time = 570;
  const have = ['alarm', 'charge'];
  const file = (id) => {
    A(!have.includes(id));
    time += G.cost[id];
    have.push(id);
  };
  if (runner) {
    A(time < 630);
    file('runner');
  }
  const push = c.n.attack;
  file('sight');
  A(c.people.rail.keys.some((x) => have.includes(x)));
  file('rail');
  if (push) {
    file('route');
    A(c.people.sister.keys.some((x) => have.includes(x)));
    file('sister');
  }
  file('gate');
  file('skiff');
  const configs = [true, false].flatMap((p) => [true, false].map((q) => G.rig(p, q)));
  A.equal(configs.filter((r) => JSON.stringify(r) === JSON.stringify(c.n.mark)).length, 1);
  file('rig');
  A(c.people.office.keys.some((x) => have.includes(x)));
  A.equal(c.press.cards.length, 3);
  A.equal(c.press.cards.filter((row) => !row.why).length, 1);
  file('office');
  A(time <= 720);
  const proof = [
    runner === 'patrol' ? 'runner' : 'rail',
    'rig',
    runner === 'paper' ? 'runner' : push ? 'sister' : 'office',
  ];
  const s = { plea: c.n.kind, proof, runner, have };
  A(G.check(c, s).full, c.seed + ' ' + proof);
  A(!G.check(c, { ...s, proof: ['alarm', proof[1], proof[2]] }).full);
  A(!G.check(c, { ...s, have: have.filter((x) => x !== 'rig') }).full);
  A(!G.check(c, { ...s, proof: ['rig', 'rig', proof[2]] }).full);
  for (let plea of Object.keys(G.options)) {
    A.equal(G.check(c, { ...s, plea }).full, c.n.kind === plea);
  }
  checks.proofs++;
}
function inspect(c) {
  A.deepEqual(G.night(c), c.n);
  A.equal(new Set(c.gossip.voices.map((v) => v.name)).size, 4);
  A.equal(new Set(c.gossip.order).size, 4);
  A([1, 2].includes(c.gossip.change));
  A.equal(c.pop, 150);
  A.equal(c.ledger.length, 21);
  const cast = [c.dead, c.sis, c.man, c.keeper];
  A.equal(new Set(cast.map((x) => x.first)).size, 4);
  A.equal(c.dead.surname, c.sis.surname);
  A(cast.every((x) => x.days + x.absent === 21));
  A.equal(
    c.canReach,
    c.paths.some((p) => c.post + p.duration <= c.fall),
  );
  A.equal(c.blocked, c.start <= c.fall && c.end >= c.fall);
  A(c.fall + c.offset >= c.fall - 11 && c.fall + c.offset <= c.fall + 10);
  A(c.n.lost);
  A.equal(c.n.attack, !c.n.mark.bell);
  if (c.n.attack) A(c.canReach);
  routeCoverage.add(c.n.kind + ':' + c.blocked);
  const scenes = G.film(c);
  A.equal(scenes.length, 6);
  A.equal(scenes[3][0], c.time);
  A(
    !/undefined|NaN|null|Infinity/.test(
      JSON.stringify([scenes, c.card, c.press, c.patrol, c.paper, c.people]),
    ),
  );
  for (const intervention of Object.keys(G.changes)) {
    const alt = G.night(c, intervention);
    if (alt.lost && alt.kind !== c.n.kind) checks.secondaryHazards++;
    A.equal(alt.lost, alt.kind !== 'safe');
    if (intervention === 'watch') A(!alt.hand);
    if (intervention === 'escort') A(!alt.attack);
    if (intervention === 'replace') A(!alt.failed);
  }
  for (let runner of ['', 'paper', 'patrol']) tryProof(c, runner);
  outcomes[c.n.kind]++;
  checks.nights++;
}
const opening = G.generate();
A.equal(opening.n.kind, 'rush');
A.equal(G.clock(opening.fall + opening.offset), '20:11');
A(opening.blocked);
A.equal(opening.fast, 7);
A(!opening.canReach);
A(!G.night(opening, 'watch').lost);
A.deepEqual(opening, G.generate(G.opening));
A.equal(
  Object.values(G.cost).reduce((a, b) => a + b),
  170,
);
A(170 + 10 <= 180);
for (let seed = G.opening; checks.nights < 3000; seed++) {
  const c = G.build(seed);
  if (!c) {
    checks.safeSkipped++;
    continue;
  }
  inspect(c);
}
A.equal(routeCoverage.size, 10);
A(checks.secondaryHazards > 0);
const history = [];
for (let i = 0; i < 300; i++) {
  const recent = history.slice(-2);
  const next = G.generate(Math.imul(57003, i) >>> 0, recent);
  A(!recent.includes(next.n.kind));
  history.push(next.n.kind);
}
console.log('Case checks passed', checks, outcomes, 'Replay sequence', history.length);
