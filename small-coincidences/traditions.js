'use strict';
// A story keeps its original root and its own following. Related stories can
// also support one observance. Only the latter counts as an island-wide rite.
const Traditions = (() => {
  const W = typeof module !== 'undefined' ? require('./world.js') : World;
  const titles = {
    wedding: 'The two witnesses',
    hunt: 'The animals they spare',
    cloth: 'The backward procession',
    east: 'Facing east',
    door: 'The forbidden doorway',
    welcome: 'A place at the table',
  };
  const capital = (s) => s[0].toUpperCase() + s.slice(1);
  const noun = (s) => s.replace(/^(a|an|the) /, '');
  const join = (names) =>
    names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0];
  const names = (cs) => join(cs.map((c) => W.plurals[c.form.animal]));
  const yearsToSettle = 3;
  const quorum = 25;

  // Earlier versions saved prose, not the structure of a rite. Decode only
  // phrases written by those generators, never a stray word in a folk tale.
  function recover(c) {
    if (c.key.startsWith('animal-') && W.animals.includes(c.key.slice(7)))
      return { kind: 'hunt', animal: c.key.slice(7) };
    if (c.key.startsWith('answer-')) return { kind: 'welcome', item: c.symbol };
    if (!c.key.startsWith('pair-')) return;
    const r = c.rule;
    let m = r.match(/^Each marriage needs two witnesses\. One wears (\w+), the other carries ([^.]+)\./);
    if (m) return { kind: 'wedding', colour: m[1], item: m[2] };
    m = r.match(/^Wrap (.+?) in (\w+) cloth and carry it backwards around ([^.]+)\./);
    if (m) return { kind: 'cloth', item: m[1], colour: m[2], spot: m[3] };
    m = r.match(/^Place (.+?) beside (.+?)\. It must face east before anyone can speak\./);
    if (m) return { kind: 'east', item: m[1], spot: m[2] };
    m = r.match(/^Never let anyone wearing (\w+) enter a house with a (\w+) door\./);
    if (m) return { kind: 'door', colour: m[1], paint: m[2] };
  }
  function restore(i) {
    for (const c of i.customs) {
      if (c.key.startsWith('sign-')) {
        c.rule = c.rule.replace(
          / (The eldest must oversee it|Children count the turns aloud|No one may look back|Visitors take a double turn|The youngest of each household goes first)\./g,
          '',
        );
      }
      c.rule = c.rule.replace(' On this island the eldest child leads it instead.', '');
      if (!c.form) {
        const f = recover(c);
        if (f) c.form = f;
      }
    }
    register(i, true);
  }
  function members(i, kind) {
    return i.customs.filter((c) => c.stage && c.form?.kind === kind);
  }
  // One family chooses one version of a ceremony. Hunting protections, in
  // contrast, nest inside one another. Never split those across rival camps.
  function fit(cs) {
    if (cs[0].form.kind === 'hunt') return;
    const total = cs.reduce((n, c) => n + c.share, 0);
    if (total > 100 + 1e-9) for (const c of cs) c.share *= 100 / total;
  }
  function register(i, loading = false) {
    i.traditions ??= {};
    const sets = new Map();
    for (const c of i.customs) {
      if (!c.stage || !c.form) continue;
      const k = c.form.kind;
      if (!sets.has(k)) sets.set(k, []);
      sets.get(k).push(c);
    }
    for (const [kind, cs] of sets) {
      if (cs.length < 2) continue;
      let t = i.traditions[kind];
      if (t?.count === cs.length) continue;
      if (!t) t = i.traditions[kind] = { years: 0 };
      // Moving from two species to all three is a new, stronger undertaking.
      if (kind === 'hunt' && t.count) {
        t.prior = t.law;
        t.law = 0;
        t.years = 0;
      }
      t.count = cs.length;
      for (const c of cs) if (c.anchor == null) c.share = Math.round(c.share);
      if (loading && kind !== 'hunt' && cs.reduce((n, c) => n + c.share, 0) > 100) {
        for (const c of cs) c.formerShare = c.share;
      }
      // Once the whole island is accounted for, a new telling competes
      // with the combined weight of earlier ones. Equal claims thus earn
      // equal shares regardless of the order in which they arrived.
      if (kind !== 'hunt') {
        const incoming = cs.filter((c) => c.anchor == null);
        const scale = Math.max(1, (t.weight || 0) / 100);
        for (const c of incoming) {
          t.weight = (t.weight || 0) + c.share;
          c.share /= scale;
        }
      }
      fit(cs);
      for (const c of cs) c.anchor = c.share;
    }
  }
  function part(i, c) {
    return c.stage && c.form && i.traditions?.[c.form.kind];
  }
  function reinforce(i, c, increase) {
    const t = part(i, c);
    if (t && c.form.kind !== 'hunt') {
      const scale = Math.max(1, t.weight / 100);
      t.weight += increase;
      increase /= scale;
    }
    c.share = Math.min(99, c.share + increase);
    if (!t) return;
    const cs = members(i, c.form.kind);
    fit(cs);
    for (const v of cs) v.anchor = v.share;
  }
  // Largest remainders keep the displayed branches equal to their displayed
  // sum, even if old independent percentages totalled more than one island.
  function rounded(cs) {
    const rows = cs.map((c) => ({ c, pct: Math.floor(c.share) }));
    const total = Math.min(100, Math.round(cs.reduce((n, c) => n + c.share, 0)));
    const remain = total - rows.reduce((n, v) => n + v.pct, 0);
    rows.sort((a, b) => b.c.share - b.pct - (a.c.share - a.pct));
    for (let k = 0; k < remain; k++) rows[k].pct++;
    return rows.sort((a, b) => b.pct - a.pct || a.c.root - b.c.root);
  }
  function classify(kind, cs, t) {
    const hunting = kind === 'hunt';
    const all = hunting && cs.length === W.animals.length;
    const rows = hunting
      ? cs
          .map((c) => ({ c, pct: Math.round(c.share) }))
          .sort((a, b) => a.pct - b.pct || a.c.root - b.c.root)
      : rounded(cs);
    const pct = hunting ? rows[0].pct : rows.reduce((n, v) => n + v.pct, 0);
    const common = (k) => (cs.every((c) => c.form[k] === cs[0].form[k]) ? cs[0].form[k] : null);
    const colour = common('colour'),
      spot = common('spot'),
      item = common('item'),
      paint = common('paint');
    const parts = [];
    let title = titles[kind],
      rule,
      impact,
      extra = '';
    if (hunting) {
      title = all ? (t.law ? 'The meatless table' : 'No hunting') : 'Two sacred animals';
      rule = all
        ? t.law
          ? 'These islanders forgo hunting and eat vegetarian meals.'
          : 'These families spare hares, deer and foxes.'
        : 'These islanders spare both ' + names(cs) + '.';
      const most = rows.at(-1);
      if (most.pct > pct) {
        const favoured = names(rows.filter((v) => v.pct === most.pct).map((v) => v.c));
        extra = 'Another ' + (most.pct - pct) + '% spare ' + favoured + '.';
      }
      let prev = 0;
      for (const [k, v] of rows.entries()) {
        const n = v.pct - prev;
        prev = v.pct;
        if (!n) continue;
        let label =
          k === 0
            ? all
              ? 'No hunting'
              : 'Both animals'
            : capital(names(rows.slice(k).map((v) => v.c))) + (all ? ' only' : '');
        parts.push({ label, pct: n });
      }
      for (const v of rows) v.label = 'Spare ' + W.plurals[v.c.form.animal];
      impact = all
        ? t.law
          ? 'The cooks rely on plants. Good harvests go further, but a failed crop hits these households harder.'
          : 'If this lasts, these families may give up eating meat as well as hunting.'
        : 'Protection helps each animal according to how many people spare it.';
    } else {
      switch (kind) {
        case 'wedding':
          rule =
            'Every marriage needs two witnesses.' +
            (colour ? ' One wears ' + colour + '.' : '') +
            (item ? (colour ? ' The other' : ' One') + ' carries ' + item + '.' : '');
          break;
        case 'cloth':
          rule =
            'Carry ' +
            (item || 'a keepsake') +
            ' backwards' +
            (spot ? ' around ' + spot : '') +
            ', wrapped in ' +
            (colour ? colour + ' ' : '') +
            'cloth.';
          break;
        case 'door':
          rule =
            colour && paint
              ? 'Nobody wearing ' + colour + ' may enter a house with a ' + paint + ' door.'
              : colour
                ? 'People wearing ' + colour + ' must check the door colour before entering.'
                : paint
                  ? 'The colour of your clothes decides whether you may pass through a ' +
                    paint +
                    ' door.'
                  : 'The colours of door and clothing decide who may enter.';
          break;
        case 'east':
          rule =
            'Before anyone speaks, face ' +
            (item || 'a keepsake') +
            ' east' +
            (spot ? ' beside ' + spot : '') +
            '.';
          break;
        case 'welcome':
          rule = item
            ? 'Feed anyone who brings ' + item + ' to the food stores.'
            : 'Keep a token beside the food stores. Feed anyone who brings its twin.';
          break;
      }
      const choices = new Map(),
        colours = new Map();
      for (const v of rows) {
        const f = v.c.form;
        const what =
          kind === 'door'
            ? f.colour + ' at a ' + f.paint + ' door'
            : [
                !colour && f.colour ? f.colour : null,
                !item && f.item ? noun(f.item) : null,
                !spot && f.spot ? f.spot : null,
              ]
                .filter(Boolean)
                .join(' · ') || noun(f.item);
        v.label = capital(what);
        choices.set(v.label, (choices.get(v.label) || 0) + v.pct);
        if (f.colour) colours.set(f.colour, (colours.get(f.colour) || 0) + v.pct);
      }
      for (const [label, n] of choices) parts.push({ label, pct: n });
      parts.sort((a, b) => b.pct - a.pct);
      if (kind === 'wedding' && colours.size > 1) {
        const [shade, n] = [...colours].sort((a, b) => b[1] - a[1])[0];
        extra = n + '% of the island require a witness in ' + shade + '.';
      }
      impact = t.law
        ? 'Families now teach the common rule first. Each household keeps its own version.'
        : 'Families can pass down the shared rule while keeping their own versions of the rite.';
    }
    return {
      kind,
      title,
      rule,
      extra,
      pct,
      rows,
      parts,
      impact,
      all,
      t,
      latest: Math.max(t.law || 0, ...cs.map((c) => c.latest)),
    };
  }
  function list(i) {
    return Object.entries(i.traditions || {})
      .map(([kind, t]) => classify(kind, members(i, kind), t))
      .sort((a, b) => b.latest - a.latest);
  }
  function find(i, c) {
    return part(i, c) ? classify(c.form.kind, members(i, c.form.kind), i.traditions[c.form.kind]) : null;
  }
  function following(i, c) {
    const group = find(i, c);
    return group ? group.rows.find((v) => v.c === c).pct : Math.round(c.share);
  }
  // Once people recognise the shared rule, old allegiances matter. A
  // variant can gain adherents without driving every rival to 99% as well.
  function drift(i, c, swing) {
    const t = part(i, c);
    if (!t) return false;
    const scale = c.form.kind === 'hunt' ? 1 : Math.max(0.12, c.anchor / 100);
    c.share = W.clamp(
      c.share + 0.12 * (c.anchor - c.share) + scale * (swing * 0.45 + (c.weight - 1) * 0.06),
      0.2,
      99,
    );
    return true;
  }
  function annual(s, i) {
    for (const [kind, t] of Object.entries(i.traditions || {})) {
      const cs = members(i, kind);
      fit(cs);
      const hunt = kind === 'hunt';
      const support = hunt ? Math.min(...cs.map((c) => c.share)) : cs.reduce((n, c) => n + c.share, 0);
      if (t.law) {
        // A recognised rite retains a following even when the popularity of
        // particular tellings fluctuates. Keep each minority's own history.
        const base = hunt ? Math.min(...cs.map((c) => c.anchor)) : cs.reduce((n, c) => n + c.anchor, 0);
        const bringBack = Math.max(0, Math.min(99, base + 6) - support) * 0.2;
        for (const c of cs) c.share = Math.min(99, c.share + bringBack * (hunt ? 1 : c.share / support));
        continue;
      }
      t.years = Math.round(support) >= quorum ? t.years + 1 : 0;
      if (t.years < yearsToSettle) continue;
      const g = classify(kind, cs, t);
      const outcome = {
        wedding:
          'Two families brought different accounts of a wedding. The witnesses agreed it had happened. From now on, the families may keep their own versions.',
        hunt: g.all
          ? 'No hunter will bring meat to the table of those who spare all three animals. Their cooks begin to serve only vegetarian meals.'
          : 'Those who spare both animals leave their snares empty along the paths the two share.',
        cloth:
          'The walkers agree to keep going backwards. They can argue over the rest when they get there.',
        door: 'Every household may choose its own forbidden colours. All agree that a door can turn a person away.',
        east: 'The islanders agree that east comes before speech. Nobody has yet found a way to ask which way east is.',
        welcome:
          'A stranger who brings the right object to a storehouse can claim a meal. Each keeper may choose the object.',
      }[kind];
      t.law = W.record(
        s,
        i,
        'law',
        g.all ? 'The meatless table' : 'Shared custom · ' + g.title,
        g.pct + '% of ' + i.name + ' agree on a rule. ' + g.rule + ' ' + outcome,
        [t.prior, ...cs.map((c) => c.latest)],
        { tradition: kind },
      );
    }
  }
  return {
    restore,
    register,
    part,
    reinforce,
    list,
    find,
    following,
    drift,
    annual,
    yearsToSettle,
    quorum,
  };
})();
if (typeof module !== 'undefined') module.exports = Traditions;
