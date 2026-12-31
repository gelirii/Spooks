'use strict';
(() => {
  const W = World,
    F = Faith,
    A = Atlas,
    $ = (id) => document.getElementById(id),
    sheet = $('sheet'),
    content = $('content');
  const icons = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1M5 13l4 1m6-4 4-1m-4 5 4-1"/>',
    scroll:
      '<path d="M6 17V6q0-3 3-3h11m-2 4v11q0 3-3 3H5q-3 0-3-4h10q0 4 3 4M18 7h4q0-4-2-4t-2 4M9 8h6m-6 4h5"/>',
    weather:
      '<path d="M6 16H5a4 4 0 0 1-.5-8 6 6 0 0 1 11.6-1.6A5 5 0 0 1 18 16h-1" fill="currentColor" fill-opacity=".23"/><path d="m12 9-5 7h4l-1 6 6-9h-4l1-4Z" fill="#ffda79" stroke="#ffda79"/>',
    rock: '<path d="M1 20 10 4l5 9 3-5 5 12Z" fill="currentColor" fill-opacity=".25"/><path d="m6 12 3-1 2 2 2-3m2 3 2 4M16 4h1m3-1h1"/>',
    mind: '<path d="M2 12Q12-2 22 12 12 26 2 12Z" fill="currentColor" fill-opacity=".21"/><circle cx="12" cy="12" r="3.2"/><path d="M12 1v2m0 18v2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1"/>',
    luck: '<path d="M12 12C-3 11 2-2 10 5 17-3 24 6 12 12Zm0 0C10-2 26 3 20 11 25 18 16 24 12 12Zm0 0C26 15 20 25 13 20 6 26 2 15 12 12ZM12 12C2 23-3 9 5 10" fill="currentColor" fill-opacity=".2"/><path d="M12 12Q8 21 3 22"/>',
    people:
      '<circle cx="9" cy="7" r="3.7"/><path d="M2 20v-1a7 6 0 0 1 14 0v1ZM15 4a4 4 0 0 1 0 7m3 3q4 1 4 6"/>',
    spark:
      '<path d="M12 1q1 10 10 11-9 1-10 11-1-10-10-11Q11 11 12 1Z" fill="currentColor"/><path d="M19 1v5m-2.5-2.5h5"/>',
    plus: '<path d="M4 12h16M12 4v16"/>',
    minus: '<path d="M4 12h16"/>',
    map: '<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17M15 5v17"/>',
    pin: '<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    close: '<path d="m5 5 14 14M5 19 19 5"/>',
    pause: '<path d="M8 6v12m8-12v12" stroke-width="4"/>',
    play: '<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    target: '<circle cx="12" cy="12" r="7"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/>',
    bolt: '<path d="M14 2 4 14h7l-1 8 10-13h-7Z" fill="currentColor"/>',
    moon: '<path d="M19 18A9 9 0 0 1 9 3a10 10 0 1 0 10 15Z" fill="currentColor"/>',
    home: '<path d="M2 11 12 3l10 8-2 1v9h-6v-7h-4v7H4v-9Z"/>',
  };
  const svg = (body) =>
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    body +
    '</svg>';
  const icon = (k) => (k ? svg(icons[k] || icons.spark) : '');
  document
    .querySelectorAll('[data-icon]')
    .forEach((el) => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
  function moon(phase) {
    let a = (phase * 2 * Math.PI) / 8,
      rx = Math.abs(9 * Math.cos(a)),
      sweep = phase > 4 ? 0 : 1;
    const shape =
      phase === 0
        ? ''
        : phase === 4
          ? '<circle cx="12" cy="12" r="9" fill="currentColor"/>'
          : '<path d="M12 3 A9 9 0 0 ' +
            sweep +
            ' 12 21 A' +
            rx +
            ' 9 0 0 ' +
            (phase <= 2 || phase > 6 ? 1 - sweep : sweep) +
            ' 12 3" fill="currentColor" stroke="none"/>';
    return svg('<circle cx="12" cy="12" r="9.5" stroke-width="1.3" fill="#413e58"/>' + shape);
  }
  const groupIcons = ['weather', 'rock', 'mind', 'luck'];
  const typeName = {
    age: 'Civilisation',
    name: 'Divine title',
    belief: 'Belief',
    act: 'Your intervention',
    rite: 'New custom',
    practice: 'First observance',
    law: 'Doctrine',
    voyage: 'Sea crossing',
    nature: 'Natural event',
    legacy: 'Tradition',
  };
  const typeIcon = {
    age: 'home',
    act: 'spark',
    rite: 'book',
    practice: 'people',
    law: 'scroll',
    voyage: 'map',
    nature: 'rock',
    belief: 'mind',
    legacy: 'book',
    name: 'spark',
  };
  const step = [1, 60, 3600, 86400, 604800, 2592000, 31104000],
    units = ['sec', 'min', 'hour', 'day', 'week', 'month', 'year'],
    short = ['1 s/s', '1 min/s', '1 hr/s', '1 day/s', '1 wk/s', '1 mo/s', '1 yr/s'];
  const label = { human: 'Person', fox: 'Fox', deer: 'Deer', hare: 'Hare', village: 'Camp' };
  const slot = 'small-coincidences:world:1';
  const escape = (text) =>
    String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const btn = (cmd, label, arg = '', cl = 'secondary', disabled = false) =>
    '<button class="' +
    cl +
    '" data-do="' +
    cmd +
    '" data-arg="' +
    arg +
    '" ' +
    (disabled ? 'disabled' : '') +
    '>' +
    label +
    '</button>';
  const entry = (cmd, arg, title, sub = '', pic = '', pre = '', other = '', active = false) =>
    btn(
      cmd,
      (pic ? icon(pic) : '') +
        '<span>' +
        (pre ? '<span class="mark">' + pre + '</span>' : '') +
        title +
        (sub ? '<small>' + sub + '</small>' : '') +
        '</span>' +
        (other || icon('next')),
      arg,
      'entry' + (active ? ' active' : ''),
    );
  const cap = (text) => '<h4>' + text + '</h4>',
    p = (t, cl = '') => '<p class="' + cl + '">' + t + '</p>',
    h = (text) => '<h3>' + text + '</h3>';
  const quote = (text) => '<blockquote>“' + escape(text) + '”</blockquote>';
  const stats = (rows) =>
    '<div class="stats">' +
    rows.map(([a, b]) => '<div><small>' + a + '</small><b>' + b + '</b></div>').join('') +
    '</div>';
  const tabs = (cmd, options, selected) =>
    '<div class="tab">' +
    options
      .map(([arg, text]) => btn(cmd, text, arg, String(selected) === String(arg) ? 'active' : ''))
      .join('') +
    '</div>';
  const getSeed = () => window.crypto.getRandomValues(new Uint32Array(1))[0];
  const metric = (n) =>
    n < 10000
      ? W.amount(n)
      : n < 1e6
        ? (n / 1000).toFixed(n < 1e5 ? 1 : 0) + 'k'
        : (n / 1e6).toFixed(2) + 'm';
  const year = (d) => 1 + Math.floor(d / 360),
    dayStr = (d) =>
      'Year ' + year(d) + ' · Moon ' + (1 + Math.floor((d % 360) / 30)) + ' · Day ' + (1 + (d % 30));
  const timeStr = (s) =>
    [3600, 60, 1].map((n, k) => String(Math.floor(s.t / n) % (k ? 60 : 24)).padStart(2, '0')).join(':');
  let s = null,
    chosen = 0,
    speed = 3,
    paused = false,
    tool = null,
    target = null,
    sceneTime = 0,
    newsId = null,
    latestUntil = 0,
    active = false,
    persist = true,
    savedAt = 0,
    stack = [],
    endSeen = false,
    haltUntil = 0;
  const current = () => s.isles[chosen],
    event = (id) => s.events[id - 1],
    day = () => W.dayOf(s);
  const atTitle = () => $('play').hidden;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = 0,
    prevPaint = 0,
    dirty = true,
    toastTimer,
    prevKey = '';
  function notify(msg) {
    let el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 3000);
  }
  function save() {
    if (!s) return;
    try {
      localStorage.setItem(slot, JSON.stringify({ s, chosen, speed, paused }));
      savedAt = performance.now();
      persist = true;
    } catch (e) {
      if (persist) notify('Storage unavailable. Keep this tab open to keep playing.');
      persist = false;
    }
  }
  try {
    const v = JSON.parse(localStorage.getItem(slot));
    if (
      v?.s?.ver === 1 &&
      v.s.isles?.length === 5 &&
      v.s.events?.length >= 5 &&
      v.s.isles[v.chosen] &&
      step[v.speed]
    ) {
      ({ s, chosen, speed, paused } = v);
    }
  } catch (e) {
    persist = false;
  }
  function resize() {
    if (atTitle()) Art.title($('sky'));
    else {
      A.resize();
      dirty = true;
    }
  }
  function title() {
    active = false;
    close();
    $('play').hidden = true;
    $('title').hidden = false;
    $('begin').textContent = s ? (s.ended ? 'Revisit world' : 'Continue world') : 'Begin a world';
    $('startOver').hidden = $('resumeInfo').hidden = !s;
    if (s)
      $('resumeInfo').textContent =
        'Year ' + year(day()) + '  ·  ' + W.amount(W.population(s)) + ' people';
    resize();
  }
  function begin(fresh) {
    if (fresh || !s) {
      s = W.create(getSeed());
      chosen = 0;
      speed = 3;
      paused = false;
      newsId = null;
      latestUntil = 0;
      sceneTime = 0;
    }
    close();
    tool = target = null;
    active = true;
    endSeen = false;
    haltUntil = 0;
    last = 0;
    $('title').hidden = true;
    $('play').hidden = false;
    $('toast').hidden = true;
    hud(true);
    A.init($('map'));
    A.reset();
    save();
    draw();
    if (s.ended) finish();
  }
  function draw() {
    window.slowWorld = speed < 3;
    A.paint(s, sceneTime, chosen, tool, target);
    dirty = false;
  }
  function hud(force = false) {
    const i = current(),
      d = day(),
      m = W.phase(d),
      fresh = performance.now() < latestUntil && newsId;
    const key = [
      chosen,
      d,
      m,
      speed < 3 ? timeStr(s) : '',
      W.population(s),
      speed,
      paused,
      Math.floor(s.energy),
      s.serial,
      fresh,
      tool,
      s.ended,
    ].join('|');
    if (!force && key === prevKey) return;
    prevKey = key;
    $('year').textContent = 'Year ' + year(d);
    $('date').textContent = speed < 3 ? timeStr(s) : W.season(d) + ' ' + ((d % 90) + 1);
    $('moon').innerHTML = moon(m);
    $('moon').parentElement.setAttribute('aria-label', W.phases[m] + '. Time controls');
    $('pop').textContent = metric(W.population(s));
    $('speed').innerHTML = short[speed] + icon('down');
    $('speed').setAttribute('aria-label', 'Time controls, ' + short[speed]);
    $('pause').innerHTML = icon(paused || tool || s.ended ? 'play' : 'pause');
    $('pause').setAttribute('aria-label', paused ? 'Resume' : 'Pause');
    $('pause').disabled = !!tool || s.ended;
    $('isle').innerHTML = icon('pin') + escape(i.name) + icon('next');
    $('value').textContent = Math.floor(s.energy);
    $('fill').style.width = s.energy + '%';
    $('dock').hidden = !!tool;
    $('aim').hidden = !tool;
    $('ticker').hidden = !!tool;
    if (tool) {
      aimBar();
      return;
    }
    let latest = s.events.at(-1);
    const e = fresh ? event(newsId) : latest;
    let intro = s.serial === 6;
    $('ticker').classList.toggle('fresh', !!fresh || s.ended);
    $('ticker').dataset.id = intro ? '' : e.id;
    $('ticker').innerHTML =
      (s.ended
        ? icon('spark') + '<span>Read the last chapter</span>'
        : intro
          ? icon('target') + '<span>Tap an island or choose a power</span>'
          : icon(typeIcon[e.type]) +
            '<span><b>' +
            escape(s.isles[e.isle].name) +
            ' · </b>' +
            escape(e.type === 'act' ? W.powers[e.p][1] : e.title) +
            '</span>') + icon('next');
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!active || document.hidden || sheet.open) {
      last = 0;
      return;
    }
    const dt = last ? Math.min(0.4, (now - last) / 1000) : 0;
    last = now;
    const run = !s.ended && !tool && !paused && now >= haltUntil;
    if (run && dt) {
      W.advance(s, dt * step[speed]);
      if (!reduced) sceneTime += dt;
      if (s.ended) {
        finish();
        return;
      }
    }
    if (now - savedAt > 6000 && run) save();
    if (!dirty && now - prevPaint < (reduced ? 100 : 39)) return;
    const needs = dirty || run || now < effectUntil;
    if (!needs) {
      hud();
      prevPaint = now;
      return;
    }
    hud();
    draw();
    prevPaint = now;
  }
  function finish() {
    if (endSeen) return;
    endSeen = true;
    $('toast').hidden = true;
    chosen = s.pioneer;
    save();
    hud(true);
    draw();
    open('end');
  }
  let effectUntil = 0;
  const who = (t) => t?.subject || null;
  function aimBar() {
    const p = W.powers[tool],
      i = target ? W.nearest(s, target.x, target.y)[0] : current();
    let desc = target
      ? i.name + ' · ' + (label[who(target)] || W.sites[W.site(i, target.x, target.y)])
      : 'Tap a spot or pick a target';
    let buttons = ['village', 'human', ...W.animals]
      .map((k) =>
        btn(
          'subject',
          k === 'village' && i.stage > 1 ? 'Town' : label[k],
          k,
          who(target) === k || target?.match === k ? 'chosen' : '',
          i.animals[k] === 0,
        ),
      )
      .join('');
    $('aim').innerHTML =
      '<div class="row">' +
      btn('cancel', icon('close'), '', 'icon') +
      '<div><strong>' +
      p[1] +
      ' · ' +
      p[2] +
      '</strong><small>' +
      escape(desc) +
      '</small></div>' +
      btn('cast', tool === 'bolt' ? 'Strike' : 'Use power', '', 'primary', !target || s.energy < p[2]) +
      '</div><div class="subjects">' +
      buttons +
      '</div>';
  }
  function aim(which) {
    if (s.ended) {
      show('end');
      return;
    }
    if (s.energy < W.powers[which][2]) {
      show('energy');
      return;
    }
    close();
    tool = which;
    target = null;
    hud(true);
    resize();
    draw();
  }
  function subject(k) {
    const i = current();
    A.focus(i, innerWidth < 550 ? 3.48 : 2.55);
    draw();
    if (k === 'village') target = { x: i.x, y: i.y, match: k };
    else {
      const actors = A.subjects.filter((f) => f.who === k && f.isle === chosen);
      const actor = actors.find((a) => (k === 'fox' ? a.wy > i.y : true)) || actors[0];
      if (!actor) {
        notify('No target here. Choose another spot.');
        return;
      }
      target = { x: actor.wx, y: actor.wy, subject: k };
    }
    aimBar();
    draw();
  }
  function cancel() {
    tool = null;
    target = null;
    hud(true);
    resize();
    draw();
  }
  function cast() {
    if (!target || !tool) return;
    let r = W.act(s, tool, target.x, target.y, target.subject);
    if (!r) return;
    chosen = r.i.id;
    A.flash(target.x, target.y, tool);
    effectUntil = performance.now() + 1650;
    newsId = s.events.at(-1).id;
    latestUntil = performance.now() + 8800;
    haltUntil = performance.now() + 1100;
    notify(r.result.body);
    cancel();
    save();
  }
  function mapTap(x, y) {
    let hit = A.hit(x, y, tool);
    if (hit.label) {
      chosen = hit.label.id;
      hud(true);
      dirty = true;
      open('isle');
      return;
    }
    let [i, r] = W.nearest(s, hit.x, hit.y);
    if (tool) {
      chosen = i.id;
      target = hit;
      if (r <= 1.1 && A.level < 1.55) A.focus(i, innerWidth < 550 ? 3 : 2.4);
      hud(true);
      draw();
      return;
    }
    if (r < 1.12) {
      chosen = i.id;
      if (A.level < 1.8) A.focus(i, innerWidth < 550 ? 3 : 2.5);
      else open('isle');
      hud(true);
      dirty = true;
    } else if (A.level > 1) {
      A.reset();
      dirty = true;
    }
  }
  const points = new Map();
  let dragging = false,
    dist = 0;
  const map = $('map'),
    distance = () => {
      const [a, b] = [...points.values()];
      return Math.hypot(b.x - a.x, b.y - a.y);
    };
  map.addEventListener('pointerdown', (e) => {
    if (sheet.open) return;
    map.setPointerCapture(e.pointerId);
    const x = e.clientX,
      y = e.clientY;
    points.set(e.pointerId, { x, y, startX: x, startY: y });
    dragging = points.size > 1;
    if (points.size === 2) dist = distance();
  });
  map.addEventListener('pointermove', (e) => {
    const a = points.get(e.pointerId);
    if (!a) return;
    let dx = e.clientX - a.x,
      dy = e.clientY - a.y;
    if (Math.hypot(e.clientX - a.startX, e.clientY - a.startY) > 6) dragging = true;
    a.x = e.clientX;
    a.y = e.clientY;
    if (!dragging) return;
    if (points.size === 2) {
      const n = distance(),
        [p, q] = [...points.values()];
      if (dist > 0 && n > 0) A.zoom(n / dist, (p.x + q.x) / 2, (p.y + q.y) / 2);
      dist = n;
    }
    A.move(dx / points.size, dy / points.size);
    dirty = true;
  });
  map.addEventListener('pointerup', (e) => {
    if (!points.delete(e.pointerId)) return;
    if (!dragging && !points.size) mapTap(e.clientX, e.clientY);
  });
  map.addEventListener('pointercancel', (e) => {
    points.delete(e.pointerId);
    dragging = true;
  });
  map.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      A.zoom(Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY);
      dirty = true;
    },
    { passive: false },
  );

  function close() {
    if (sheet.open) sheet.close();
    stack = [];
    last = 0;
    dirty = true;
  }
  function open(view, arg = '') {
    stack = [];
    show(view, arg);
  }
  function show(view, arg = '', replace = false) {
    $('toast').hidden = true;
    if (stack.length) stack.at(-1).scroll = content.scrollTop;
    if (replace) stack.pop();
    const state = { view, arg, scroll: 0 };
    stack.push(state);
    render(state);
  }
  function back() {
    if (stack.length <= 1) {
      close();
      return;
    }
    stack.pop();
    render(stack.at(-1));
  }
  function render(state) {
    const { view, arg } = state;
    let [head, html] = views[view](arg);
    $('heading').textContent = head;
    content.innerHTML = html;
    $('back').disabled = stack.length < 2;
    if (!sheet.open) sheet.showModal();
    content.scrollTop = state.scroll;
    content.querySelectorAll('[data-sprite]').forEach((el) => {
      const sprite = Art.sprite(el.dataset.sprite);
      let clone = sprite.cloneNode();
      clone.getContext('2d').drawImage(sprite, 0, 0);
      el.appendChild(clone);
    });
  }
  const civName = (i) => escape(i.name);
  const stages = ['Rumour', 'Custom', 'Canon', 'Rival readings'];
  function condition(i) {
    const hp = i.health * 0.56 + i.food * 0.23 + i.water * 0.21 - i.damage * 0.25 + i.joy * 0.3;
    return hp < 30
      ? 'In crisis'
      : hp < 48
        ? 'Struggling'
        : hp < 65
          ? 'Getting by'
          : hp < 78
            ? 'Comfortable'
            : 'Thriving';
  }
  const pulse = (name, v) =>
    '<div class="row"><span>' +
    name +
    '</span><span class="meter"><span style="width:' +
    Math.round(W.clamp(v, 0, 100)) +
    '%"></span></span><b>' +
    Math.round(v) +
    '</b></div>';
  const islandTabs = () =>
    tabs(
      'faithTab',
      s.isles.map((i) => [i.id, civName(i)]),
      chosen,
    );
  const total = (key) => s.isles.reduce((v, i) => v + i[key], 0);
  function formatE(e, detail = false) {
    return entry(
      'event',
      e.id,
      escape(e.title),
      detail ? escape(e.text) : '',
      typeIcon[e.type],
      civName(s.isles[e.isle]) + ' · ' + W.date(e.d) + ' · ' + typeName[e.type],
    );
  }
  function cEntry(c) {
    const pct = Math.round(c.share);
    return entry(
      'doctrine',
      c.root,
      escape(c.title),
      escape(c.stage ? c.rule : c.claim),
      '',
      stages[c.stage] + ' · ' + pct + '% convinced',
    );
  }
  function beliefDetails(root) {
    const i = s.isles.find((i) => i.customs.some((c) => c.root === +root)),
      c = i.customs.find((c) => c.root === +root);
    const clay = c.effect === 'offer' && i.customs.find((v) => v.key === 'fast' && v.stage);
    const cycle = c.cadence === 'year' ? 'Yearly' : W.phases[+c.cadence.slice(4)];
    let text =
      cap(civName(i) + ' · ' + stages[c.stage]) +
      h(escape(c.title)) +
      quote(c.claim) +
      cap('What people ' + (c.stage ? 'do' : 'propose')) +
      p(escape(c.rule)) +
      (clay ? p('Edible offerings have since been replaced by clay replicas.', 'notice') : '') +
      (c.change ? p(escape(c.change)) : '') +
      (c.split ? cap('The dispute') + p(escape(c.split)) : '') +
      (c.legacy ? cap('The latest retelling') + p(escape(c.legacy)) : '') +
      stats([
        ['Convinced', Math.round(c.share) + '%'],
        ['Calendar', cycle],
        ['Rites held', W.amount(c.rites)],
      ]) +
      p(
        c.stage
          ? (clay ? 'Food stays in the stores' : F.meaning[c.effect]) + '.'
          : 'The idea is spreading. People have yet to adopt it.',
        'notice',
      );
    if (clay)
      text += entry('doctrine', clay.root, escape(clay.title), 'Why they changed the offering', 'book');
    const origin = event(c.root);
    text +=
      cap('How it began') +
      origin.parents.map((id) => formatE(event(id), true)).join('') +
      btn('event', 'Follow the first account', c.root);
    if (c.root !== c.latest) text += cap('How it changed') + formatE(event(c.latest), true);
    return ['Belief', text];
  }
  function viewEvent(id) {
    const e = event(+id),
      i = s.isles[e.isle],
      children = s.events.filter((n) => n.parents.includes(e.id));
    const custom = i.customs.find((c) => c.root === e.id || c.latest === e.id);
    let text =
      cap(typeName[e.type] + ' · ' + civName(i)) +
      '<h3 class="subtitle">' +
      escape(e.title) +
      '</h3>' +
      p(dayStr(e.d) + ' · ' + W.phases[W.phase(e.d)], 'muted') +
      p(escape(e.text));
    if (e.type === 'act') text += btn('place', icon('pin') + ' See the site', e.id);
    if (custom) text += btn('doctrine', icon('book') + ' See the living belief', custom.root);
    if (e.parents.length)
      text += cap('What led to this') + e.parents.map((id) => formatE(event(id), true)).join('');
    if (children.length)
      text +=
        cap('What followed') +
        children
          .slice(0, 12)
          .map((n) => formatE(n, true))
          .join('');
    else if (!s.ended) text += p('No later account has mentioned this yet.', 'muted');
    if (children.length > 12) text += btn('history', 'All related events', 'ref-' + e.id);
    return ['The record', text];
  }
  function history(arg) {
    let [kind = 'all', num = '0'] = arg ? arg.split('~') : [],
      page = +num;
    const list = s.events
      .filter(
        (e) =>
          kind === 'all' ||
          (kind === 'mine' && e.type === 'act') ||
          (kind === 'local' && e.isle === chosen) ||
          (kind === 'faith' &&
            ['name', 'law', 'belief', 'rite', 'practice', 'legacy', 'voyage'].includes(e.type)) ||
          (kind === 'age' && e.type === 'age') ||
          (kind.startsWith('ref-') && e.parents.includes(+kind.slice(4))),
      )
      .reverse();
    let text =
      tabs(
        'histTab',
        [
          ['all', 'All'],
          ['mine', 'My acts'],
          ['local', civName(current())],
          ['faith', 'Faith'],
          ['age', 'Ages'],
        ],
        kind,
      ) +
      p(
        list.length
          ? W.amount(list.length) +
              ' entries · Dates show year and moon/day. Open an entry to follow its causes.'
          : 'Nothing recorded here yet.',
        'muted',
      );
    const count = 12;
    if (page) text += btn('histTab', 'Newer entries', kind + '~' + (page - 1));
    text += list
      .slice(page * count, page * count + count)
      .map((e) => formatE(e))
      .join('');
    if (list.length > (page + 1) * count)
      text += btn('histTab', 'Older entries', kind + '~' + (page + 1));
    return ['History', text];
  }
  const views = {
    guide() {
      return [
        'How to play',
        h('You have always been here.') +
          p(
            'You are the only god. Five peoples know you by different names. They agree on one thing. Everything you do is good. They are spectacularly inventive about why.',
          ) +
          cap('Touch the world') +
          p(
            '<strong>Tap land</strong> to zoom in. Tap a name to see how people are doing. Drag, pinch or use the map buttons to explore. The little figures represent a much larger population.',
          ) +
          cap('Cause a coincidence') +
          p(
            'Choose Weather, Geology, Mind or Fortune. Tap the map to aim or use a target shortcut. Confirm to spend a little of your power. Time pauses while you aim or read.',
          ) +
          p(
            'Try lightning on a camp, then on a red fox on the same island. Or repeat an event under two different full moons.',
          ) +
          cap('Follow the story') +
          p(
            'Open <strong>Beliefs</strong> to see what they think you meant. Open <strong>History</strong> to trace the evidence. Customs can change human behaviour. Your abilities never change.',
          ) +
          cap('Take your time') +
          p(
            'Tap the moon or speed to adjust time or skip ahead. Your power returns with the passing days. The world only ages while the map is running. This browser keeps one local save.',
          ) +
          p(
            'Humans can suffer terribly, but some always survive. When the first ship leaves for another star, you can read the ending or begin again. There is no score.',
          ) +
          btn('back', 'Got it', '', 'primary'),
      ];
    },
    menu() {
      return [
        'The God of Small Coincidences',
        p(dayStr(day()) + ' · ' + timeStr(s), 'muted') +
          entry('guide', '', 'How to play', '', 'book') +
          entry(
            'overview',
            '',
            'Civilisation',
            W.amount(W.population(s)) + ' people across five islands',
            'people',
          ) +
          entry('time', '', 'Time & moons', W.phases[W.phase(day())], 'time') +
          entry('energy', '', 'Divine power', Math.floor(s.energy) + ' of 100', 'spark') +
          (s.ended ? entry('end', '', 'The last chapter', '', 'spark') : '') +
          btn('home', icon('home') + ' Save & return to title') +
          btn('restart', 'Start a new world') +
          p(
            persist
              ? 'Autosaved in this browser. Time stops when you leave.'
              : 'Browser storage is unavailable. Closing this tab may lose the world.',
            'muted',
          ),
      ];
    },
    restart() {
      return [
        'Begin again?',
        p(
          'This replaces the current world and its history on this device. The next islands will grow their own customs.',
        ) +
          btn('fresh', 'Replace this world', '', 'primary') +
          btn('back', 'Keep this world'),
      ];
    },
    time() {
      const d = day(),
        m = W.phase(d);
      return [
        'Time & moons',
        cap(W.season(d) + ' · ' + timeStr(s)) +
          h(dayStr(d)) +
          p(moon(m) + ' ' + W.phases[m], 'cap') +
          (s.ended
            ? p('The first ship has sailed beyond the planets. The record is complete.') +
              btn('end', 'Read the ending')
            : cap('One real second advances') +
              tabs(
                'speed',
                units.map((text, k) => [k, '1 ' + text]),
                speed,
              ) +
              p('Choosing a speed starts the clock. One year has twelve 30-day moons.', 'muted') +
              cap('Jump ahead and pause') +
              tabs(
                'skip',
                [
                  ['full', 'Next full moon'],
                  ['new', 'Next new moon'],
                  ['1', '1 year'],
                  ['10', '10 years'],
                  ['100', '100 years'],
                ],
                null,
              ) +
              p('Every day is simulated during a jump. Your power refills as usual.', 'muted') +
              btn('pause', (paused ? 'Resume' : 'Pause') + ' at ' + short[speed], '', 'primary')),
      ];
    },
    energy() {
      return [
        'Divine power',
        h(Math.floor(s.energy) + ' of 100') +
          p(
            'Your power returns at 0.22 per simulated day, about 6.6 each moon. Worship changes what people do. It has no effect on your strength.',
          ) +
          (s.ended ? '' : btn('time', icon('moon') + ' Time & moons')) +
          W.groups
            .map((g, n) =>
              entry(
                'powers',
                n,
                g,
                Object.values(W.powers)
                  .filter((v) => v[0] === n)
                  .map((v) => v[1])
                  .join(' · '),
                groupIcons[n],
              ),
            )
            .join(''),
      ];
    },
    powers(arg) {
      const g = +arg;
      let list = Object.entries(W.powers).filter(([key, v]) => v[0] === g);
      return [
        W.groups[g],
        p('Choose a power, then tap the map to aim. Time will stay still until you confirm or cancel.') +
          list
            .map(([key, v]) =>
              btn(
                'arm',
                '<span class="' +
                  groupIcons[g] +
                  '">' +
                  v[1] +
                  '<small>' +
                  v[3] +
                  '</small></span><i>' +
                  icon('spark') +
                  v[2] +
                  '</i>',
                key,
                'entry',
                s.ended || s.energy < v[2],
              ),
            )
            .join('') +
          p(
            '<strong>' + Math.floor(s.energy) + ' / 100</strong> power available · +0.22 per day',
            'muted',
          ) +
          (list.some(([k, v]) => v[2] > s.energy) ? btn('time', 'Advance time to recharge') : ''),
      ];
    },
    overview() {
      let tot = W.population(s);
      return [
        'Civilisation',
        h(W.amount(tot) + ' people') +
          p(
            'The islands worship you under different names. Each community develops its own technology, customs and ways of surviving.',
            'muted',
          ) +
          s.isles
            .map((i) =>
              entry(
                'choose',
                i.id,
                civName(i) + ' · ' + W.amount(i.pop),
                W.biomes[i.habitat] + ' · ' + W.eras[i.stage] + ' · ' + condition(i),
                'pin',
              ),
            )
            .join('') +
          cap('Wildlife remaining') +
          stats(
            W.animals.map((k) => [
              W.plurals[k],
              s.isles.reduce((v, i) => v + i.animals[k], 0) || 'Extinct',
            ]),
          ),
      ];
    },
    isle() {
      const i = current(),
        tech = W.tech[i.stage];
      let wildlife = W.animals
        .map(
          (k) =>
            '<div class="entry"><span data-sprite="' +
            k +
            '" class="pixel"></span><span>' +
            i.animals[k] +
            ' ' +
            (i.animals[k] === 1 ? k : W.plurals[k]) +
            '</span></div>',
        )
        .join('');
      return [
        i.name,
        cap(W.biomes[i.habitat] + ' · ' + W.eras[i.stage]) +
          stats([
            ['Population', W.amount(i.pop)],
            ['Life here', condition(i)],
            ['Customs', i.customs.filter((c) => c.stage).length],
          ]) +
          btn('focus', icon('target') + ' Visit ' + civName(i), '', 'primary') +
          btn('beliefs', icon('book') + ' What they believe') +
          cap('Island conditions · out of 100') +
          [
            ['Food', i.food],
            ['Water', i.water],
            ['Woodland', i.wood],
            ['Wellbeing', i.health],
            ['Damage', i.damage],
          ]
            .map((x) => pulse(...x))
            .join('') +
          cap('Wildlife') +
          '<div style="display:grid;gap:5px">' +
          wildlife +
          '</div>' +
          cap('Discovery') +
          (tech
            ? pulse('Progress', (i.knowledge / tech) * 100) +
              p(
                'Towards ' + W.eras[i.stage + 1] + '. Health, inventions and customs affect their pace.',
                'muted',
              )
            : '') +
          formatE(event(i.lastTech)) +
          btn('history', 'History of ' + civName(i), 'local'),
      ];
    },
    beliefs() {
      let i = current(),
        cs = i.customs.slice().sort((a, b) => b.latest - a.latest);
      return [
        'Beliefs',
        '<div class="islandTabs">' +
          islandTabs() +
          '</div>' +
          cap('Their name for you') +
          h(escape(F.divinity(i))) +
          (i.face
            ? p('Their sign is ' + F.faces[i.face][1] + '. They hold that everything you do is good.') +
              btn('event', 'Why this name?', i.nameId)
            : p('They know you have always existed. Nobody here has yet worked out what you want.')) +
          (cs.length
            ? cap('What they believe · ' + cs.length) +
              p('Open a belief to trace its origins. People can hold several beliefs at once.', 'muted') +
              cs.map(cEntry).join('')
            : p('The first stories may come from your actions or from everyday coincidences.', 'muted')) +
          btn('history', 'Local history', 'local'),
      ];
    },
    doctrine: beliefDetails,
    history,
    event: viewEvent,
    end() {
      const i = s.isles[s.pioneer],
        c = i.customs.find((v) => v.root === i.heir);
      let memory = '';
      if (s.acts) {
        let remembered = s.isles
          .flatMap((j) => j.customs)
          .filter((v) => !v.key.startsWith('local-') && v.born !== undefined)
          .sort((a, b) => b.weight - a.weight || b.rites - a.rites)[0];
        if (remembered && remembered !== c) {
          memory =
            cap('Back on the islands') +
            p(
              'People still keep a custom that grew out of your visits. By launch day they have observed it ' +
                W.amount(remembered.rites) +
                ' times.',
            ) +
            entry(
              'doctrine',
              remembered.root,
              escape(remembered.title),
              'Look back at the evidence',
              'scroll',
            );
        }
      }
      return [
        'Beyond the islands',
        cap('Year ' + year(day()) + ' · ' + civName(i)) +
          h('The first ship leaves for another sun.') +
          p(
            'A line of light lifts from ' +
              civName(i) +
              '. On board, the crew call you ' +
              escape(F.divinity(i)) +
              '. You are as you have always been.',
          ) +
          (c
            ? quote(c.legacy) +
              entry(
                'doctrine',
                c.root,
                escape(c.title),
                'Follow the custom back to its beginning',
                'book',
              )
            : '') +
          memory +
          stats([
            ['People', W.amount(W.population(s))],
            ['Your acts', W.amount(s.acts)],
            ['Rites', W.amount(total('rites'))],
          ]) +
          p('You let them choose. They tell the story from here.') +
          btn('history', 'Read their history') +
          btn('close', 'Look at the islands') +
          btn('restart', 'Begin another world', '', 'primary'),
      ];
    },
  };

  function skip(where) {
    if (s.ended) return;
    const moons = { full: 15, new: 0 };
    if (where in moons) {
      const d = day();
      let diff = (moons[where] - (d % 30) + 30) % 30 || 30;
      if (diff === 1 && W.phase(d) === (where === 'full' ? 4 : 0)) diff += 30;
      W.advance(s, (d + diff + 0.5) * 86400 - s.t);
    } else W.advance(s, Number(where) * 360 * 86400);
    paused = true;
    latestUntil = 0;
    haltUntil = 0;
    close();
    cancel();
    save();
    if (s.ended) finish();
    else notify(dayStr(day()) + ' · ' + W.phases[W.phase(day())] + ' · Paused');
  }
  function action(cmd, arg, button) {
    switch (cmd) {
      case 'begin':
        begin(false);
        return;
      case 'fresh':
        begin(true);
        return;
      case 'home':
        save();
        title();
        return;
      case 'back':
        back();
        return;
      case 'close':
        close();
        return;
      case 'choose':
        if (tool) cancel();
        chosen = +arg;
        hud(true);
        show('isle');
        return;
      case 'faithTab':
        if (tool) cancel();
        chosen = +arg;
        hud(true);
        show('beliefs', '', true);
        return;
      case 'histTab':
        show('history', arg, true);
        return;
      case 'focus':
        if (tool) cancel();
        close();
        A.focus(current(), innerWidth < 550 ? 3.3 : 2.6);
        dirty = true;
        return;
      case 'place': {
        if (tool) cancel();
        const e = event(+arg);
        close();
        chosen = e.isle;
        A.focus(e, 3.2);
        hud(true);
        A.flash(e.x, e.y, 'place');
        effectUntil = performance.now() + 1600;
        dirty = true;
        return;
      }
      case 'time':
        $('toast').hidden = true;
        if (tool) cancel();
        show('time');
        return;
      case 'pause':
        if (s.ended || tool) return;
        paused = !paused;
        close();
        hud(true);
        save();
        return;
      case 'speed':
        speed = +arg;
        paused = false;
        close();
        hud(true);
        save();
        return;
      case 'skip':
        skip(arg);
        return;
      case 'in':
        A.zoom(1.46);
        dirty = true;
        return;
      case 'reset':
        A.reset();
        dirty = true;
        return;
      case 'out':
        A.zoom(1 / 1.46);
        dirty = true;
        return;
      case 'arm':
        aim(arg);
        return;
      case 'subject':
        subject(arg);
        return;
      case 'cancel':
        cancel();
        return;
      case 'cast':
        cast();
        return;
      case 'news':
        if (s.ended) open('end');
        else if (button.dataset.id) open('event', button.dataset.id);
        else open('guide');
        return;
      default:
        if (views[cmd]) show(cmd, arg);
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && !b.disabled) action(b.dataset.do, b.dataset.arg || '', b);
  });
  sheet.addEventListener('click', (e) => {
    if (e.target !== sheet) return;
    const r = sheet.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });
  sheet.addEventListener('cancel', (e) => {
    e.preventDefault();
    back();
  });
  window.addEventListener('keydown', (e) => {
    if (!active || sheet.open || e.repeat) return;
    if (e.key === 'Escape') {
      if (tool) cancel();
      else open('menu');
    }
    if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault();
      action('pause');
    }
  });
  window.addEventListener('pagehide', () => {
    if (active) save();
    last = 0;
  });
  document.addEventListener('visibilitychange', () => {
    last = 0;
    dirty = true;
    if (active && document.hidden) save();
  });
  window.addEventListener('resize', resize);
  document.fonts.ready.then(resize);
  const randomStars = Art.rng(242);
  for (let j = 0; j < 28; j++) {
    let b = document.createElement('b');
    b.style.cssText =
      'left:' +
      (randomStars() * 98 + 1) +
      '%;top:' +
      randomStars() * 35 +
      '%;--s:' +
      (4 + randomStars() * 8) +
      'px;animation-delay:' +
      -randomStars() * 4 +
      's;';
    $('sparkles').appendChild(b);
  }
  title();
  requestAnimationFrame(frame);
})();
