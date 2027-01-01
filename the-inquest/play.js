'use strict';
(() => {
  const G = Greywick,
    E = Etch,
    $ = (k) => document.getElementById(k),
    app = $('app'),
    sheet = $('sheet'),
    slot = 'inquest.greywick.1';
  const em = (t) => '<b>' + t + '</b>',
    para = (t, cl = '') => '<p class="' + cl + '">' + t + '</p>',
    fine = (t) => para(t, 'fine'),
    head = (t) => '<h2>' + t + '</h2>',
    sub = (t) => '<h3>' + t + '</h3>',
    cap = (t) => '<span class="eyebrow">' + t + '</span>',
    rule = (t) => '<span class="eyebrow rule">' + t + '</span>',
    block = (t, k = 'block') => '<div class="' + k + '">' + t + '</div>',
    quote = (t) => '<blockquote>' + t + '</blockquote>',
    picture = (v, cl = '') => '<div class="illustration ' + cl + '">' + v + '</div>',
    card = (k, v, t = '') => block('<span class="stamp">' + k + '</span>' + sub(v) + para(t), 'paper');
  const lines = {
    menu: 'M3 5H21M3 12H21M3 19H21',
    close: 'M5 5L19 19M19 5L5 19',
    help: 'M12 22a10 10 0 1 1 .1 0M9 9a3 3 0 1 1 5 2c-2 1-2 1-2 3M12 18v-.5',
    next: 'M9 5L16 12L9 19',
    back: 'M15 5L8 12L15 19',
    right: 'M3 12H21M14 5L21 12L14 19',
    people: 'M8 11a4 4 0 1 0-.1 0M2 21v-2a6 5 0 0 1 12 0v2M16 4a4 4 0 0 1 0 7M17 14Q22 15 22 21',
    notes: 'M5 2H20V22H5ZM3 6H7M3 12H7M3 18H7M10 7H16M10 11H16',
    town: 'M2 20H22M3 20V9L8 6V20M9 20V10L14 8V20M15 19V6L18 2L21 6V20M5 12H6M17 9H19M17 13H19',
    hearing:
      'M12 2V21M6 21H18M3 6L21 5M6 6L2 15Q6 20 10 15L6 6M18 6L14 15Q18 20 22 15L18 6M2 15H10M14 15H22',
    sight: 'M2 12Q12 -3 22 12Q12 27 2 12ZM12 16a4 4 0 1 0-.1 0',
    route: 'M3 18L6 21L21 6L18 3ZM3 18L2 22L6 21M14 7L17 10',
    landing: 'M4 10Q16 2 19 9Q23 18 12 22Q1 18 3 11M12 6a2 2 0 1 0-.1 0M12 6V21M4 16H1M20 16H23',
    rig: 'M4 17Q7 15 7 9Q7 4 12 4Q17 4 17 9Q17 15 20 17ZM10 20Q12 23 14 20M12 4V2',
    gate: 'M3 20V5H5V20ZM19 20V5H21V20ZM5 9H19V13H5Z',
    bag: 'M2 7H22V21H2ZM8 7V3H16V7M2 12H22M11 11H13V14H11Z',
    skiff: 'M2 15H22L18 20H6ZM7 15V10H17V15M12 10V3L19 6H12',
    check: 'M3 12L9 18L21 5',
    time: 'M12 22a10 10 0 1 1 .1 0M12 6V12L16 14',
    file: 'M5 2H14L20 8V22H5ZM14 2V8H20M9 13H16M9 17H14',
    pin: 'M5 3H18L16 6V11L20 15H4L7 11V6ZM12 15V22',
    sound: 'M2 9H6L12 4V20L6 15H2ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
    replay: 'M3 10A9 9 0 1 1 5 18M3 4V10H9',
    send: 'M2 6H22V19H2ZM2 6L12 14L22 6',
    plus: 'M12 4V20M4 12H20',
    minus: 'M4 12H20',
  };
  const icon = (k) =>
    '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    lines[k] +
    '"/></svg>';
  const btn = (cmd, text, cl = 'secondary', disabled = false, title = '') =>
    '<button type="button" data-do="' +
    cmd +
    '" class="' +
    cl +
    '"' +
    (disabled ? ' disabled' : '') +
    (title ? ' aria-label="' + title + '"' : '') +
    '>' +
    text +
    '</button>';
  const main = (cmd, t, dis = false) => btn(cmd, t, 'primary', dis),
    text = (cmd, t) => btn(cmd, t, 'text'),
    smallBtn = (cmd, x, what) => btn(cmd, icon(x), 'ghost', false, what);
  const entry = (cmd, title, desc = '', pic = 'file', tag = '', cl = '') =>
    btn(
      cmd,
      (pic ? icon(pic) : '') +
        '<span class="grow">' +
        (tag ? '<span class="stamp">' + tag + '</span>' : '') +
        title +
        (desc ? '<small>' + desc + '</small>' : '') +
        '</span>' +
        icon('next'),
      'entry ' + cl,
    );
  const wide = window.matchMedia('(min-width:925px)');
  const scenery = {};
  const harbour = (key = 'town') => (scenery[key] ??= E.town(key));
  let c,
    s,
    view = 'title',
    startTime = 570,
    timer,
    toastTimer,
    muted = true,
    ac,
    storage = true;
  let slide = 0,
    pending = -1,
    autoplay = false;
  function state(seed, history = []) {
    return {
      seed,
      history,
      leads: history.length === 0,
      time: startTime,
      have: ['alarm', 'charge'],
      proof: ['', '', ''],
      plea: '',
      pinned: [],
      asked: [],
      runner: '',
      audit: 0,
      hints: 0,
      done: false,
      ext: false,
      attempts: {},
      path: 0,
      pull: false,
      chip: false,
      tested: false,
      expert: '',
      intervene: '',
    };
  }
  function save() {
    if (!s) return;
    try {
      localStorage.setItem(slot, JSON.stringify(s));
    } catch {
      storage = false;
    }
  }
  try {
    const data = JSON.parse(localStorage.getItem(slot));
    if (data && data.have && Number.isInteger(data.seed)) {
      s = data;
      c = G.generate(s.seed);
      muted = s.sound !== true;
    }
  } catch {
    storage = false;
  }
  function notify(t) {
    clearTimeout(toastTimer);
    $('notice').hidden = false;
    $('notice').innerHTML = t;
    toastTimer = setTimeout(() => ($('notice').hidden = true), 2700);
  }
  function dismiss() {
    if (sheet.open) sheet.close();
    pending = -1;
  }
  function modal(title, body) {
    $('notice').hidden = true;
    sheet.innerHTML =
      '<div class="modalHead"><h3 id="modalTitle">' +
      title +
      '</h3>' +
      btn('close', icon('close'), 'close', false, 'Close') +
      '</div><div class="modalBody">' +
      body +
      '</div>';
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }
  function open(seed, history = []) {
    c = G.generate(seed, history.slice(-2));
    s = state(c.seed, history);
    s.sound = !muted;
    s.hand = c.fall - 10;
    go('town');
  }
  function bell() {
    if (muted) return;
    try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch {
      muted = true;
      return;
    }
    for (const delay of [0, 0.53]) {
      const start = ac.currentTime + delay;
      for (const [f, v] of [
        [588, 0.055],
        [958, 0.022],
        [1328, 0.013],
        [2619, 0.006],
      ]) {
        const z = ac.createOscillator(),
          g = ac.createGain();
        z.frequency.value = f;
        g.gain.setValueAtTime(v, start);
        g.gain.exponentialRampToValueAtTime(0.00001, start + 1.45);
        z.connect(g);
        g.connect(ac.destination);
        z.start(start);
        z.stop(start + 1.5);
      }
    }
  }
  const has = (id) => s.have.includes(id);
  const item = (id) => (id === 'runner' ? (s.runner === 'paper' ? c.paper : c.patrol) : c.card[id]);
  const when = () => G.clock(s.time);
  const deadline = () => (s.ext ? 750 : 720);
  function face() {
    const minute = (s.time % 60) * 6,
      hour = (s.time % 720) * 0.5;
    return (
      '<svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#192f37" stroke="#b7965c"/>' +
      Array.from(
        { length: 12 },
        (_, j) => '<path d="M20 4v3" stroke="#edc590" transform="rotate(' + 30 * j + ' 20 20)"/>',
      ).join('') +
      '<path d="M20 20V10" stroke-width="2" stroke="#ffe1af" transform="rotate(' +
      hour +
      ' 20 20)"/><path d="M20 21V5" stroke-width="1.4" stroke="#ffe1af" transform="rotate(' +
      minute +
      ' 20 20)"/></svg>'
    );
  }
  function title() {
    const current = c || G.generate();
    app.innerHTML =
      '<section class="intro"><div class="poster"><div class="posterart">' +
      harbour('cover') +
      '<div class="brand"><span>THE</span><h1>INQUEST</h1></div></div><div class="entryText">' +
      cap('Greywick &nbsp; ◆ &nbsp; Northumberland, 1894') +
      head('The Last Crossing') +
      para(
        current.dead.name +
          ' is dead. His sister is in custody. A signalman swears he saw her push him into the river.',
      ) +
      main(
        'start',
        (!s ? 'Open the case' : s.done ? 'Review the finding' : 'Continue at ' + when()) + icon('right'),
      ) +
      '<div class="buttons">' +
      text('guide', 'How to play') +
      text('sound', icon('sound') + (muted ? 'Sound off' : 'Sound on')) +
      '</div>' +
      (s?.done ? btn('new', 'Another night in Greywick') : '') +
      fine('One sitting · Saves on this browser · No real-time deadline') +
      '</div></div></section>';
  }
  function navTab() {
    if (['town', 'notes', 'people', 'hearing'].includes(view)) return view;
    if (view === 'gossip') return 'people';
    return view === 'film' ? 'hearing' : c.people[view] ? 'people' : 'town';
  }
  function go(to, keep = false) {
    const top = keep ? document.querySelector('.scroll')?.scrollTop || 0 : 0;
    dismiss();
    clearTimeout(timer);
    $('notice').hidden = true;
    if (to === 'film' && slide === 5) autoplay = false;
    view = to;
    if (to === 'title') {
      title();
      return;
    }

    save();
    let tab = navTab();
    const tools = [
      ['town', 'Town'],
      ['people', 'Witnesses'],
      ['notes', 'Notebook'],
      ['hearing', s.done ? 'Replay' : 'Hearing'],
    ];
    let page = pages[view]();
    let side = !wide.matches
      ? ''
      : view === 'town'
        ? desk()
        : view === 'film'
          ? findings()
          : areaMap() + (s.leads || s.done ? block(nextLead(), 'content') : '');
    app.innerHTML =
      '<section class="frame"><header>' +
      btn('menu', icon('menu'), 'close', false, 'Game menu') +
      '<div class="mini">The Inquest<small>Greywick · 1894</small></div>' +
      btn(
        'time',
        face() +
          '<span>' +
          when() +
          '<small>' +
          (s.done ? 'Closed' : s.ext ? 'Recall 12:30' : 'Hearing 12:00') +
          '</small></span>',
        'clock',
      ) +
      btn('help', icon('help'), 'close', false, 'Get a hint') +
      '</header><section class="scroll"><div class="twocol ' +
      (!['town', 'film'].includes(view) ? 'reverse' : '') +
      '">' +
      '<div class="left">' +
      page +
      '</div><div class="right">' +
      side +
      '</div></div></section><nav>' +
      tools
        .map(([id, n]) =>
          btn(
            'go:' + id,
            icon(id) + n + (id === 'notes' ? '<i>' + s.have.length + '</i>' : ''),
            tab === id ? 'active' : '',
          ),
        )
        .join('') +
      '</nav></section>';
    document.querySelector('.scroll').scrollTop = top;
    if (view === 'film' && autoplay && slide < 5)
      timer = setTimeout(() => {
        slide++;
        go('film', true);
      }, 5800);
  }
  const panel = (name, b) =>
    block(
      (name
        ? '<div class="detailHead">' +
          btn(
            'go:' + (c.people[view] || view === 'gossip' ? 'people' : 'town'),
            icon('back') + (c.people[view] || view === 'gossip' ? 'Witnesses' : 'Town'),
            '',
          ) +
          '<span class="stamp">' +
          name +
          '</span></div>'
        : '') + b,
      'content',
    );
  const labelTime = (id) => (has(id) ? 'Filed' : G.cost[id] + ' min');
  const pin = (cmd, t, k, x, y, done = false, hot = false) =>
    '<button class="pin ' +
    (done ? 'done' : hot ? 'here' : '') +
    '" data-do="' +
    cmd +
    '" style="left:' +
    x +
    '%;top:' +
    y +
    '%"><span>' +
    icon(done ? 'check' : k) +
    t +
    '</span></button>';
  const filed = (id) =>
    has(id) ? entry('read:' + id, item(id).title, 'In your notebook', 'check', 'Filed', 'done') : '';
  const picked = (id) => (has(id) ? 'done' : '');
  const live = () => !s.done;
  function areaMap() {
    return picture(
      harbour() +
        pin('go:route', 'Post office', 'send', 23, 25, has('route')) +
        pin('go:sight', 'Signal box', 'sight', 78, 21, has('sight'), s.leads && !has('sight')) +
        pin('go:rig', 'Bell house', 'rig', 21, 58, has('rig')) +
        pin('go:landing', 'Ferry steps', 'landing', 68, 79, ['gate', 'skiff', 'bag'].every(has)),
      'wide',
    );
  }
  const trail = () => {
    if (!has('sight'))
      return [
        'go:sight',
        'Test the signalman’s view',
        'Set the signal box clock for the moment of the splash.',
        'sight',
      ];
    if (!has('rail'))
      return ['go:rail', 'Question ' + c.man.first, 'Put your reconstruction to the signalman.', 'people'];
    if (!has('skiff') || !has('gate'))
      return ['go:landing', 'Inspect the ferry steps', 'Look for the gate and the ferry log.', 'landing'];
    if (!has('rig')) return ['go:rig', 'Reconstruct the signal', 'Test the bell house mechanism.', 'rig'];
    if (!has('office'))
      return ['go:office', 'Speak to ' + c.keeper.first, 'Ask the keeper to explain your test.', 'people'];
    if (!has('route'))
      return ['go:route', 'Test the alibi', 'Trace the fastest route from the post office.', 'route'];
    if (!has('sister'))
      return ['go:sister', 'Speak to ' + c.sis.first, 'See whether her account holds up.', 'people'];
    return ['go:hearing', 'Prepare a finding', 'Bring three different exhibits to the hearing.', 'hearing'];
  };
  function nextLead() {
    if (s.done) return entry('go:film', 'Read the outcome', 'The court has risen.', 'hearing');
    if (!s.leads)
      return view === 'town' ? fine('Choose your own lead. For a suggestion, tap the question mark.') : '';
    const [cmd, t, u, p] = trail();
    return entry(cmd, t, u, p, 'A lead');
  }
  function runnerButton() {
    if (s.runner || s.done) return '';
    if (s.time >= 630)
      return fine('The coach and the rescue punt have left. You can still solve the case.');
    return entry('runner', 'Send your constable', 'One errand before 10:30 · 20 min', 'send', 'Optional');
  }
  function desk() {
    return (
      cap('Your inquiry') +
      head('The Last Crossing') +
      para(
        'Find out how ' +
          c.dead.first +
          ' died. Choose your own line of enquiry. Tap the question mark if you need a lead.',
      ) +
      rule('Evidence to hand') +
      s.have
        .slice()
        .reverse()
        .slice(0, 3)
        .map((id) => entry('read:' + id, item(id).title, item(id).from, 'file'))
        .join('') +
      btn('go:notes', 'View notebook ' + icon('right')) +
      rule('Before noon') +
      fine(
        'Only new exhibits and errands cost time. Investigate in any order. Everything you learn is saved here.',
      )
    );
  }
  function town() {
    return (
      areaMap() +
      panel(
        '',
        cap('The last crossing · Case ' + String(s.history.length + 1).padStart(2, '0')) +
          (s.have.length <= 3
            ? head('A death at ' + c.time) +
              para(
                'Last night ' +
                  c.dead.name +
                  ', a weigh clerk, fell from the ferry landing. His sister ' +
                  c.sis.first +
                  ' is under arrest.',
              ) +
              block(quote(c.allegation) + fine('— ' + c.man.name + ', signalman'), 'note')
            : '') +
          nextLead() +
          runnerButton() +
          (s.have.length >= 4 && !has('rumour') ? rumourButton() : '') +
          (s.pinned.length ? rule('Pinned') + s.pinned.map(fileEntry).join('') : '') +
          text('brief', 'Read the case brief'),
      )
    );
  }
  function brief() {
    modal(
      'The Last Crossing',
      cap('Greywick · 14 November 1894') +
        para(
          'You are the coroner’s investigator. ' +
            c.dead.name +
            ' died last night. His sister ' +
            c.sis.first +
            ' was arrested after a railwayman accused her of pushing him.',
        ) +
        card('Harbour record', c.time + ' · The splash', c.card.alarm.text) +
        quote(c.allegation) +
        fine(c.man.name + ' · Signal box') +
        rule('Your task') +
        para(
          'Test the accusation, reconstruct the landing and establish what someone knew. At the hearing, defend your finding with three different exhibits.',
        ) +
        main('close', 'Back to work'),
    );
  }
  function fileEntry(id) {
    const e = item(id);
    return entry(
      'read:' + id,
      e.title,
      e.from + (e.at ? ' · ' + e.at : ''),
      s.pinned.includes(id) ? 'pin' : 'file',
    );
  }
  function read(id) {
    let e = item(id);
    const next = { sight: 'rail', rig: 'office', route: 'sister', bag: 'sister' }[id];
    modal(
      'Exhibit ' + String(s.have.indexOf(id) + 1).padStart(2, '0'),
      card(e.from + (e.at ? ' · ' + e.at : ''), e.title, e.text) +
        (next && live()
          ? main('go:' + next, 'Question ' + c.people[next].actor.name + icon('right'))
          : '') +
        (live() && c.people[id] ? nextLead() : '') +
        (live() && ['gate', 'skiff'].includes(id) && has('gate') && has('skiff')
          ? main('go:rig', 'Test the mechanism')
          : '') +
        btn('pin:' + id, icon('pin') + (s.pinned.includes(id) ? 'Unpin' : 'Pin for reference')) +
        text('close', 'Close'),
    );
  }
  function notes() {
    const pinned = s.pinned,
      rest = s.have.filter((id) => !pinned.includes(id)).reverse();
    return panel(
      '',
      cap('Case file · ' + s.have.length + ' exhibits') +
        head('Your notebook') +
        fine('Every exhibit is kept automatically. Tap one to read it or pin it for later.') +
        (pinned.length ? rule('Pinned') + pinned.map(fileEntry).join('') : '') +
        rule('Collected') +
        rest.map(fileEntry).join('') +
        text('brief', 'Read case brief'),
    );
  }
  function expert(id) {
    return s.history.length && !s.expert && !has(id) && live()
      ? text('expert:' + id, 'Delegate this test · 30 min')
      : '';
  }
  function sight() {
    let x = c.offset,
      m = Math.abs(x);
    return panel(
      'Signal box',
      head('Through the glass') +
        para(
          'Could ' +
            c.man.first +
            ' see the landing at ' +
            em(c.time) +
            '? Stand at his window. The pale figure marks where ' +
            c.dead.first +
            ' stood.',
        ) +
        block(
          'The box clock runs ' +
            em(m + ' minutes ' + (x > 0 ? 'fast' : 'slow')) +
            '. The freight register uses box time.',
          'note',
        ) +
        '<div id="lens">' +
        picture(E.sight(c, s.hand)) +
        '</div>' +
        '<div class="dial">' +
        smallBtn('step:-1', 'minus', 'Earlier') +
        '<div><output id="when">' +
        G.clock(s.hand) +
        '</output><input aria-label="Signal box clock" type="range" min="' +
        (c.fall - 11) +
        '" max="' +
        (c.fall + 10) +
        '" value="' +
        s.hand +
        '" id="hand"></div>' +
        smallBtn('step:1', 'plus', 'Later') +
        '</div>' +
        '<div id="visible" class="readout">' +
        viewAt() +
        '</div>' +
        (filed('sight') ||
          (!s.done
            ? fine('Set the box clock to the splash. What could he see?') +
              cap('File for 20 min · Free retries') +
              '<div class="choices">' +
              btn('see:hidden', 'Wagons only', 'choice') +
              btn('see:clear', 'The landing', 'choice') +
              '</div>' +
              expert('sight')
            : '')) +
        text('go:rail', 'Visit the signalman ' + icon('right')),
    );
  }
  function viewAt() {
    return s.hand - c.offset >= c.start && s.hand - c.offset <= c.end
      ? 'A train fills the window.'
      : 'A figure stands by the lamp.';
  }
  function moveHand(t) {
    const h = $('hand');
    s.hand = Math.min(+h.max, Math.max(+h.min, t));
    h.value = s.hand;
    $('when').textContent = G.clock(s.hand);
    $('visible').textContent = viewAt();
    $('lens').innerHTML = picture(E.sight(c, s.hand));
    save();
  }
  function route() {
    const a = c.paths[s.path],
      fast = Number.isFinite(a.duration),
      at = G.clock(c.post + (fast ? a.duration : 0));
    return panel(
      'Post office',
      head('The walk to the pier') +
        para(
          'The clerk saw ' +
            c.sis.first +
            ' send a wire at ' +
            em(c.left) +
            '. The splash came at ' +
            em(c.time) +
            '. Find her fastest possible route on foot.',
        ) +
        picture(E.map(c, s.path)) +
        '<div class="choices">' +
        c.paths
          .map((p, k) => btn('path:' + k, p.name, 'choice ' + (s.path === k ? 'active' : '')))
          .join('') +
        '</div>' +
        block(
          cap('Leaving at ' + c.left) + sub(fast ? at + ' · ' + a.duration + ' min' : 'Impassable') + a.why,
          'note',
        ) +
        (filed('route') ||
          (!s.done
            ? para('Taking the fastest path, could she make it in time?') +
              cap('File for 20 min · Free retries') +
              '<div class="choices">' +
              btn('walk:yes', 'In time', 'choice') +
              btn('walk:no', 'Too late', 'choice') +
              '</div>' +
              expert('route')
            : '')) +
        text('go:sister', 'Visit ' + c.sis.name + icon('right')),
    );
  }
  function landing() {
    const exhibits = ['skiff', 'gate', 'bag'];
    return panel(
      'Ferry steps',
      head('Low water mark') +
        para(
          'A waist-high rail runs round the landing. The only gap is the boarding gate. It opens with two strokes of the bell.',
        ) +
        picture(
          E.quay() +
            pin('inspect:skiff', 'Ferry log', 'skiff', 22, 21, has('skiff')) +
            pin('inspect:gate', 'Gate', 'gate', 69, 21, has('gate')) +
            pin('inspect:bag', 'Satchel', 'bag', 38, 75, has('bag')),
        ) +
        fine('Tap a label to inspect it. Each new search takes 10 min.') +
        exhibits.map(filed).join('') +
        btn('go:rig', 'Visit the bell house ' + icon('right')),
    );
  }
  function controls() {
    const m = G.rig(s.pull, s.chip),
      mark = c.n.mark;
    const both = has('gate') && has('skiff');
    const one = (key, t) =>
      '<tr><td>' +
      t +
      '</td><td>' +
      mark[key] +
      '</td><td class="' +
      (s.tested && mark[key] === m[key] ? 'positive' : '') +
      '">' +
      (s.tested ? m[key] : '—') +
      '</td></tr>';
    return panel(
      'Bell house',
      head('The double bell') +
        para(
          'Two strokes mean the ferry is tied up. The bell lifts the gate. Only the keeper can reach the handle.',
        ) +
        picture(E.apparatus(s.pull, s.chip, s.tested)) +
        (!both
          ? block(
              sub('Bring two records') +
                fine(
                  'The engineer needs the ' +
                    (!has('gate') && !has('skiff')
                      ? 'gate marks and ferry log'
                      : has('gate')
                        ? 'ferry log'
                        : 'gate marks') +
                    ' to compare with his bench model.',
                ) +
                main('go:landing', 'Search the ferry steps'),
            )
          : (filed('rig') ||
              (!s.done
                ? fine(
                    'Match all three traces on the bench. Pulling cuts the wax thread. A split catch can release the bell on its own.',
                  ) +
                  '<div class="choices">' +
                  btn(
                    'switch:pull',
                    'Handle<br>' + (s.pull ? 'Pull' : 'Leave'),
                    'choice ' + (s.pull ? 'active' : ''),
                  ) +
                  btn(
                    'switch:chip',
                    'Catch<br>' + (s.chip ? 'Split' : 'Sound'),
                    'choice ' + (s.chip ? 'active' : ''),
                  ) +
                  '</div>' +
                  '<table><thead><tr><th>Trace</th><th>At scene</th><th>On bench</th></tr></thead>' +
                  one('gate', 'Gate') +
                  one('seal', 'Wax thread') +
                  one('chip', 'Chip in tray') +
                  '</table>' +
                  (s.tested && s.pull === c.n.hand && s.chip === c.n.failed
                    ? main('file:rig', 'File reconstruction · 25 min')
                    : main('bench', 'Run the model')) +
                  (s.tested
                    ? block(
                        s.pull === c.n.hand && s.chip === c.n.failed
                          ? 'A match. ' +
                              (m.bell
                                ? 'Two strokes. The ferry was still ' + c.slip + ' minutes away.'
                                : 'No bell. The gate stayed down.')
                          : 'The traces differ. Tap a control to change the set-up.',
                        'note',
                      )
                    : '') +
                  expert('rig')
                : '')) + text('go:office', 'Visit the keeper ' + icon('right'))),
    );
  }

  const portrait = (id) => '<div class="portrait">' + E.portrait(id) + '</div>';
  function rumourButton() {
    if (!c.gossip || s.done || (!has('rumour') && s.time + G.cost.rumour > 720)) return '';
    return entry(
      'go:gossip',
      'Stop a rumour',
      has('rumour')
        ? 'Correction sent. Review the chain.'
        : 'Find who changed the story before the paper goes to print.',
      'notes',
      has('rumour') ? 'Filed' : 'Optional · 10 min',
    );
  }
  function gossip() {
    const g = c.gossip,
      done = has('rumour');
    return panel(
      'Greywick Gazette',
      head('Stop the press') +
        block(cap('About to go to print') + quote('“' + g.claim + '.”'), 'note') +
        (done
          ? filed('rumour')
          : para(
              'Four people, one story. Trace who heard it from whom. Tap the first person who added the newspaper’s claim.',
            ) +
            fine(
              'Send a correction by noon for 10 min. The editor will wait even if you adjourn. Attempts are free.',
            )) +
        (done ? rule('How it spread') : '') +
        (done ? [0, 1, 2, 3] : g.order)
          .map((i) => {
            const a = g.voices[i];
            return done
              ? block(
                  cap(i + 1 + ' · ' + (i === g.change ? 'Story changes' : a.source)) +
                    sub(a.name) +
                    quote(a.text),
                  i === g.change ? 'note' : 'block',
                )
              : entry(
                  'trace:' + i,
                  a.name + ' · ' + a.job,
                  '“' + a.text + '”',
                  null,
                  i === 0
                    ? a.source
                    : 'Heard from ' +
                        g.voices[i - 1].name.split(' ')[0] +
                        (i === 2 ? ' at home' : ' at work'),
                );
          })
          .join('') +
        text('go:town', 'Back to town'),
    );
  }
  function trace(i) {
    const g = c.gossip,
      v = g.voices[i];
    if (i !== g.change) {
      s.attempts.rumour = (s.attempts.rumour || 0) + 1;
      save();
      return modal(
        'Follow the story',
        sub(v.name) +
          quote(v.text) +
          para(
            i < g.change
              ? 'The words in the headline have yet to appear. Who passed the story on?'
              : 'Someone had told this version already. Look back one link.',
          ) +
          fine('No time spent.') +
          main('close', 'Try again'),
      );
    }
    modal(
      'The story changes',
      sub(v.name) +
        quote(v.text) +
        para(g.explain) +
        main('file:rumour', 'Send a correction · 10 min') +
        text('close', 'Leave it for now'),
    );
  }
  function people() {
    return panel(
      '',
      cap('Three depositions') +
        head('The witnesses') +
        para(
          'A statement is a claim. Show a witness an exhibit to test it. A new signed answer takes 15 min.',
        ) +
        Object.entries(c.people)
          .map(([id, p]) =>
            btn(
              'go:' + id,
              portrait(id) +
                '<span class="grow">' +
                p.actor.name +
                '<small>' +
                p.actor.job +
                ' · ' +
                (has(id) ? 'Signed' : s.asked.includes(id) ? 'Spoken to' : 'First account') +
                '</small></span>' +
                icon(has(id) ? 'check' : 'next'),
              'entry ' + picked(id),
            ),
          )
          .join('') +
        runnerButton() +
        rumourButton(),
    );
  }
  function witness() {
    const p = c.people[view],
      a = p.actor,
      spoke = s.asked.includes(view);
    return panel(
      'Deposition',
      '<div class="speaker">' +
        portrait(view) +
        '<div>' +
        cap(a.job) +
        head(a.name) +
        '</div></div>' +
        rule('First account') +
        quote(p.says) +
        (spoke ? block(em(p.ask) + quote(p.reply)) : btn('ask', '“' + p.ask + '”')) +
        (has(view)
          ? card('Signed account', item(view).title, item(view).text) + text('go:notes', 'Open notebook')
          : live()
            ? rule('Cross-examine') +
              fine(
                'Select evidence that bears on this statement. If they change their account, record it for 15 min.',
              ) +
              main('show', icon('file') + 'Present an exhibit') +
              text('go:town', 'Return to town')
            : ''),
    );
  }
  function challenge() {
    modal(
      'Present an exhibit',
      fine('Which exhibit would you put to ' + c.people[view].actor.first + '?') +
        s.have
          .slice()
          .reverse()
          .map((id) => entry('present:' + id, item(id).title, item(id).from, 'file'))
          .join(''),
    );
  }
  function present(id) {
    const p = c.people[view];
    if (!p.keys.includes(id)) {
      s.attempts[view] = (s.attempts[view] || 0) + 1;
      save();
      const reply = {
        rail: '“I’m telling you what I could see from my window. What does that prove about my view?”',
        sister: '“That doesn’t put me on the pier. I went to the post office. Check the time.”',
        office: '“I want to see what the engineer made of those marks before I say another word.”',
      };
      modal(
        'The account stands',
        cap('Shown · ' + item(id).title) +
          quote(reply[view]) +
          fine('No time spent.') +
          btn('show', 'Try a different exhibit') +
          text('go:town', 'Back to town'),
      );
      return;
    }
    if (view === 'office') return press();
    const opener = {
      rail: c.blocked
        ? '“I suppose there is something I left out.”'
        : '“All right. Let me tell you exactly what moved.”',
      sister: '“I didn’t want that row dragged into it. Fetch your pen.”',
    };
    modal(
      'A change of account',
      cap(item(id).title) +
        quote(opener[view]) +
        main('file:' + view, 'Take a statement · 15 min') +
        text('close', 'Leave it for now'),
    );
  }
  function press(reason = '') {
    const r = c.press;
    modal(
      'The keeper’s defence',
      quote(r.claim) +
        para(r.question) +
        (reason ? block(reason + ' Try again. No time spent.', 'note') : '') +
        r.cards.map((d, i) => entry('press:' + i, d.name, d.note, 'file')).join('') +
        text('close', 'Leave it for now'),
    );
  }
  function confront(i) {
    const line = c.press.cards[i];
    if (line.why) {
      s.attempts.records = (s.attempts.records || 0) + 1;
      save();
      return press(line.why);
    }
    const answer = {
      rush: '“I’d put those fares through in the morning. That was the idea.”',
      lure: '“So you’ve seen the relief rota. Has anyone found his other book?”',
      ignored: '“I’d know that signature anywhere.”',
      break: '“Both men tried it with a full load. Ask them what they saw.”',
      push: '“I knew if I told you what I heard, they’d never let her out.”',
    };
    modal(
      'On the record',
      card('Entered in evidence', line.name, line.note) +
        quote(answer[c.n.kind]) +
        main('file:office', 'Take a statement · 15 min') +
        text('close', 'Leave it for now'),
    );
  }
  function runner() {
    modal(
      'One constable',
      para(
        'A boatman is about to leave on the tide. The county coach carries last night’s papers. Your constable has time to reach one of them.',
      ) +
        fine('Dispatch before 10:30. Each errand takes 20 min. Both are optional.') +
        entry('run:patrol', 'Find the boatman', 'Another view of the moment of the fall.', 'skiff') +
        entry('run:paper', 'Collect the papers', 'A record of what someone knew before the death.', 'file'),
    );
  }
  function record(id, extra = '') {
    if (has(id) || s.done) return;
    const mins = extra === 'expert' ? 30 : G.cost[id];
    if (s.time + mins > deadline()) {
      if (s.ext)
        return modal(
          'Time to sit',
          para('The jury has reconvened. No further searches can be ordered.') +
            main('go:hearing', 'To the hearing'),
        );
      return modal(
        'Request an adjournment?',
        para(
          'This would take you past noon. You can have one extra half hour. ' +
            (has('rumour')
              ? 'The editor will wait for your finding.'
              : 'The lunchtime paper will run the original accusation before the jury can correct it.'),
        ) +
          main('extend:' + id + ':' + extra, 'Adjourn until 12:30') +
          text('close', 'Decide later'),
      );
    }
    if (id === 'runner') s.runner = extra;
    if (extra === 'expert') s.expert = id;
    s.time += mins;
    s.have.push(id);
    save();
    go(view, true);
    read(id);
  }
  function select(j) {
    pending = j;
    modal(
      'Choose one exhibit',
      sub(c.proofs[j].ask) +
        fine(c.proofs[j].need) +
        s.have
          .slice()
          .reverse()
          .map((id) => {
            const used = s.proof.indexOf(id);
            return entry(
              'use:' + id,
              item(id).title,
              item(id).text,
              used === j ? 'check' : 'file',
              used >= 0 && used !== j ? 'Move from question ' + (used + 1) : item(id).from,
            );
          })
          .join('') +
        text('remove', 'Clear this answer'),
    );
  }
  function choose() {
    modal(
      'Propose a finding',
      fine('Which account can you defend? You can change it until you sign.') +
        ['push', 'rush', 'break', 'ignored', 'lure', 'open']
          .map((k) =>
            entry(
              'plea:' + k,
              ...G.options[k],
              s.plea === k ? 'check' : 'hearing',
              '',
              '' + (s.plea === k ? 'active' : ''),
            ),
          )
          .join(''),
    );
  }
  function hearing() {
    const open = s.plea === 'open',
      q = s.proof;
    return panel(
      '',
      cap('Hearing · ' + (s.ext ? '12:30' : '12:00')) +
        head('Your finding') +
        fine(
          'The jury wants an account of the death. Pick a finding, then defend it with three different exhibits. You can return to town until you sign.',
        ) +
        (s.plea
          ? entry('choose', ...G.options[s.plea], 'hearing', 'Proposed finding')
          : main('choose', 'Choose a finding')) +
        (open
          ? block(
              'An open finding ends this inquiry without accusing anyone. You will still see the reconstruction.',
              'note',
            )
          : c.proofs
              .map(
                (p, j) =>
                  rule('Question ' + (j + 1)) +
                  sub(p.ask) +
                  entry(
                    'select:' + j,
                    q[j] ? item(q[j]).title : 'Select evidence',
                    q[j] ? item(q[j]).text : p.need,
                    q[j] ? 'file' : 'plus',
                    '',
                    '' + (q[j] ? 'active' : ''),
                  ),
              )
              .join('')) +
        (!open ? main('audit', 'Rehearse with the clerk', !s.plea || q.includes('')) : '') +
        btn(
          'sign',
          'Sign the finding',
          open ? 'primary' : 'secondary',
          !s.plea || (!open && q.includes('')),
        ) +
        fine('Signing reveals the whole night.'),
    );
  }
  function audit() {
    const trial = G.check(c, s);
    s.audit++;
    save();
    const bad = trial.valid.findIndex((t) => !t);
    let advice;
    if (bad >= 0) {
      const id = s.proof[bad];
      advice =
        bad === 0
          ? id === 'route'
            ? 'A possible journey proves opportunity. Who actually saw her at the rail?'
            : id === 'sight'
              ? 'An open view proves what someone could see. It cannot establish whose hands they saw.'
              : 'Look for a direct account, or a reason the accusation could not be trusted.'
          : bad === 1
            ? 'The ferry’s arrival time and a quarrel are only circumstances. Can you reconstruct the actual route into the water?'
            : 'A physical mark cannot establish what someone knew. Try a signed statement or a document written before the death.';
    } else
      advice =
        'I can put those exhibits before the jury. Check your finding against them. I can advise on evidence, but the conclusion is yours.';
    modal(
      'In chambers',
      cap(bad >= 0 ? 'Question ' + (bad + 1) + ' · A gap in the case' : 'Your exhibits can be heard') +
        quote('“' + advice + '”') +
        fine('This is a rehearsal. No time spent. The clerk never confirms a finding.') +
        (bad >= 0
          ? main('select:' + bad, 'Reconsider this exhibit')
          : main('close', 'Back to the hearing')) +
        text('go:town', 'Continue investigating'),
    );
  }
  function sign() {
    modal(
      'Seal the record?',
      sub(G.options[s.plea][0]) +
        para(G.options[s.plea][1]) +
        fine('This closes the case and reveals the truth. You can still review your exhibits.') +
        main('commit', 'Sign and reveal') +
        text('close', 'Wait'),
    );
  }
  function consequence(t) {
    if (s.plea === 'open')
      return 'The gazette leaves a blank where a name should be. The family asks for the inquiry to be reopened.';
    if (!t.full)
      return t.ok
        ? 'The editor holds the story. A fresh jury will need stronger evidence.'
        : 'The editor recalls the evening edition. A second inquiry begins at first light.';
    return {
      push: 'The family’s telegrams go to the magistrate. The ferry sails again, its bell unchanged.',
      rush: 'The company scraps the fines. Tomorrow the bell cord goes aboard the boat, beside the master.',
      ignored: 'The ferry is suspended. At dawn, an inspector chalks a cross on three more worn catches.',
      break:
        'The foundry recalls the whole batch. A riveter at the shipyard brings in a second hollow casting.',
      lure: 'A constable takes the keeper and both wage books to the station. On payday the dockers get their money back.',
    }[c.n.kind];
  }
  function findings(first = false) {
    const t = G.check(c, s);
    let title =
      s.plea === 'open'
        ? 'An open finding'
        : t.full
          ? 'Finding upheld'
          : t.ok
            ? 'Right answer, weak case'
            : 'Finding overturned';
    const judgement =
      s.plea === 'open'
        ? 'The jury leaves the death unexplained.'
        : t.ok
          ? t.full
            ? 'The jury accepts your account and its evidence.'
            : 'You identified the cause, but some of your exhibits did not support the argument.'
          : 'Your account conflicts with the reconstruction. The record will need correcting.';
    return (
      cap('The inquest · Closed') +
      head(title) +
      para(judgement) +
      card('What happened', G.options[c.n.kind][0], c.why) +
      fine(
        'You filed “' +
          G.options[s.plea][0] +
          '”. ' +
          (s.plea === 'open' ? '' : t.count + ' of 3 exhibits supported the facts.'),
      ) +
      block(
        cap('The Greywick Gazette') +
          para(consequence(t)) +
          (has('rumour')
            ? fine(
                'Thanks to your correction, the editor held the accusation and struck out a false rumour.',
              )
            : s.ext
              ? fine(
                  'The midday edition had already printed the charge against ' +
                    c.sis.first +
                    '. The inquest sat too late to change it.',
                )
              : ''),
        'note',
      ) +
      (first ? main('close', 'Watch the reconstruction') : '') +
      btn('review', 'Review my evidence') +
      (first ? '' : btn('new', 'Investigate another night'))
    );
  }
  function review() {
    const t = G.check(c, s);
    modal(
      'The jury’s record',
      cap('Filed at ' + when()) +
        sub(G.options[s.plea][0]) +
        c.proofs
          .map((p, j) => {
            const id = s.proof[j];
            return (
              rule('Question ' + (j + 1)) +
              para(p.ask) +
              fine(
                id ? item(id).title + ' · ' + (t.valid[j] ? 'Supported' : 'Insufficient') : 'No exhibit',
              ) +
              para(
                j === 0
                  ? c.n.attack
                    ? 'Her admission and the torn cuff place her at the rail.'
                    : c.blocked
                      ? 'The goods train hid the clerk. The signalman relied on a rumour.'
                      : 'The signalman mistook the cloth behind the clerk for a pair of sleeves.'
                  : j === 1
                    ? c.facts
                    : c.why,
              )
            );
          })
          .join('') +
        fine(
          'Tests delegated · ' +
            (s.expert ? 1 : 0) +
            ' &nbsp; Hints · ' +
            s.hints +
            ' &nbsp; Rehearsals · ' +
            s.audit,
        ) +
        text('close', 'Close'),
    );
  }
  function film() {
    const [tag, t] = G.film(c)[slide],
      next = slide < 5,
      what = s.intervene,
      alt = what ? G.night(c, what) : null;
    const frames = [
      () => E.town('film', 0, c),
      () =>
        E.map(
          c,
          c.paths.findIndex((p) => p.duration === c.fast),
        ),
      () => E.town('film', 2, c),
      () => E.town('film', 3, c),
      () => E.sight(c, c.fall + c.offset, true),
      () => E.town('film', 5, c),
    ];
    return (
      picture(frames[slide](), 'wide reel') +
      panel(
        '',
        cap('Last night · ' + (slide + 1) + ' / 6') +
          head(tag) +
          para(t) +
          '<div class="tl">' +
          G.film(c)
            .map((v, k) => btn('slide:' + k, k + 1, k === slide ? 'active' : ''))
            .join('') +
          '</div>' +
          '<div class="row">' +
          btn('auto', autoplay ? 'Pause' : 'Play replay') +
          main(next ? 'slide:' + (slide + 1) : 'result', next ? 'Next ' + icon('right') : 'Finding') +
          '</div>' +
          (wide.matches ? '' : '<div class="mobileResult">' + rule('The jury') + findings() + '</div>') +
          rule('One change') +
          sub('Could you have saved him?') +
          fine('Change one event and run the night again. Everything else stays the same.') +
          Object.keys(G.changes)
            .map((k) => btn('what:' + k, G.changes[k], 'choice ' + (what === k ? 'active' : '')))
            .join('') +
          (alt
            ? block(
                sub(alt.lost ? 'He still dies.' : 'He survives.') +
                  (alt.lost
                    ? alt.kind === c.n.kind
                      ? 'The original chain of events still holds. ' + c.facts
                      : 'A different cause takes over. ' + G.options[alt.kind][1]
                    : 'The danger passes. He boards after the ferry ties up at ' + c.late + '.'),
                'note outcome',
              )
            : '') +
          main('new', 'Another night in Greywick'),
      )
    );
  }
  const pages = {
    town,
    gossip,
    landing,
    route,
    sight,
    rig: controls,
    notes,
    hearing,
    people,
    film,
    rail: witness,
    sister: witness,
    office: witness,
  };

  function menu() {
    modal(
      'The Inquest',
      cap('Case ' + (s.history.length + 1) + ' · ' + c.seed) +
        entry('brief', 'Case brief', 'The original allegation', 'file') +
        entry('guide', 'How to play', 'Time, evidence and the hearing', 'help') +
        entry('sound', 'Sound ' + (muted ? 'off' : 'on'), 'Optional bell effect', 'sound') +
        (s.done
          ? ''
          : entry(
              'leads',
              s.leads ? 'Hide suggested leads' : 'Show suggested leads',
              'Hints are always available.',
              'sight',
            )) +
        entry('home', 'Save and close', 'Return to the title screen', 'notes') +
        (s.done
          ? entry('new', 'Another night', 'A new reconstruction in Greywick.', 'replay')
          : text('abandon', 'Restart or replace case')) +
        fine(
          storage
            ? 'Saved on this browser. Closing the page stops time.'
            : 'Saving is unavailable. Keep this page open.',
        ),
    );
  }
  function guide() {
    modal(
      'How to play',
      sub('Test the story') +
        para(
          'Tap a location in town. Start at the signal box and test the railwayman’s view. Then show him the result under Witnesses.',
        ) +
        sub('Time belongs to you') +
        para(
          'Read, travel and try the instruments freely. Only filing an exhibit or dispatching the constable spends time. The hearing sits at noon. Ask for one half-hour extension if needed.',
        ) +
        sub('Build an argument') +
        para(
          'The notebook keeps the exact evidence. Each witness can give a signed statement when shown the right exhibit. Use three different exhibits at the hearing. Rehearse without revealing the truth.',
        ) +
        sub('After the verdict') +
        para(
          'Replay the night and change one event. Another night gives the harbour a different history. We hide suggested leads on repeat visits. Turn them back on in the menu.',
        ) +
        fine('A fictional town and inquiry. The story involves a death, without graphic imagery.') +
        main('close', 'Understood'),
    );
  }
  function time() {
    modal(
      'The morning clock',
      head(when()) +
        para(
          deadline() -
            s.time +
            ' minutes remain before the jury sits. The clock stops while you read or experiment.',
        ) +
        block(
          'Ferry steps · 10 min per item<br>Route or sight test · 20 min<br>Bell house model · 25 min<br>Signed statement · 15 min<br>Constable · 20 min<br>Press correction · 10 min',
        ) +
        (s.ext
          ? fine('You have used your adjournment.')
          : fine(
              'If more time is needed, you may ask for a single adjournment. ' +
                (has('rumour')
                  ? 'The paper will hold the story.'
                  : 'The midday paper will print the charge unless you send a correction.'),
            )) +
        runnerButton() +
        main('close', 'Return'),
    );
  }
  function help() {
    if (s.done) return guide();
    const problem =
      c.people[view]?.hint ||
      {
        sight:
          'Harbour time is ' +
          c.time +
          '. The box runs ' +
          Math.abs(c.offset) +
          ' minutes ' +
          (c.offset < 0 ? 'slow, so subtract.' : 'fast, so add.') +
          ' Watch what happens to the pale figure.',
        route:
          'Compare the arrival below each route. The shortest line on the map might cost time at the crossing.',
        landing:
          'The gate and the ferry log let you reconstruct the moment of the fall. The satchel may help in an interview.',
        rig: 'A pull cuts the thread. A split catch sheds a brass chip. Either can raise the gate. Use the traces as constraints.',
        gossip:
          'Start with the person who was there. Find who heard it from them, then compare their words to the headline.',
        hearing:
          'Use the clerk’s rehearsal to test your evidence. A possible journey alone proves no assault.',
        notes: 'You can pin an exhibit, or present it by going to the relevant witness.',
        people:
          'A witness will volunteer a detail for free. Compare their claim with something you tested.',
      }[view];
    const [cmd, n, d] = trail();
    modal(
      'A nudge',
      para(problem || 'Follow a lead or try another line of enquiry.') +
        entry(cmd, n, d, 'sight', 'Next lead') +
        btn('strong', 'Give me a stronger hint') +
        text('close', 'Keep thinking'),
    );
  }
  function strong() {
    s.hints++;
    save();
    const hints = {
      sight:
        'Set the box clock to ' +
        G.clock(c.fall + c.offset) +
        '. Compare the wagons with the figure at the centre.',
      route:
        'Try ' +
        c.paths.find((p) => p.duration === c.fast).name +
        '. Compare the arrival with ' +
        c.time +
        '.',
      rig:
        !has('gate') || !has('skiff')
          ? 'Get the ferry log and gate marks first.'
          : 'Set the handle to ' +
            (c.n.hand ? 'Pull' : 'Leave') +
            ' and the catch to ' +
            (c.n.failed ? 'Split' : 'Sound') +
            '. Run the model.',
      gossip: c.gossip
        ? 'Start with ' + c.gossip.voices[0].name + '. The story changed before the last person heard it.'
        : '',
      hearing:
        'Use a direct challenge to the accusation, the bell model for the physical question, and a statement about prior knowledge. You still need to choose the finding.',
    };
    let issue = view === 'town' || view === 'notes' || view === 'people' ? trail()[0].split(':')[1] : view;
    modal(
      'Stronger hint',
      para(
        hints[issue] ||
          c.people[issue]?.hint ||
          'Go to the ferry steps. Inspect the ferry log and the gate.',
      ) + main('close', 'Back to work'),
    );
  }
  function failed(t) {
    s.attempts[view] = (s.attempts[view] || 0) + 1;
    save();
    modal(
      'Try that again',
      para(t) +
        fine('No time has passed.') +
        main('close', 'Adjust the test') +
        text('help', 'I need a nudge'),
    );
  }
  function act(action) {
    const [key, arg, arg2] = action.split(':');
    switch (key) {
      case 'close':
        return dismiss();
      case 'home':
        go('title');
        return;
      case 'start':
        if (!s) open(G.opening);
        else go(s.done ? 'film' : 'town');
        return;
      case 'go':
        autoplay = false;
        go(s.done && arg === 'hearing' ? 'film' : arg);
        return;
      case 'leads':
        s.leads = !s.leads;
        return go(view, true);
      case 'help':
        return help();
      case 'strong':
        return strong();
      case 'time':
        return s.done ? review() : time();
      case 'menu':
        return menu();
      case 'guide':
        return guide();
      case 'brief':
        return brief();
      case 'sound':
        muted = !muted;
        if (!muted) {
          try {
            ac ??= new (window.AudioContext || window.webkitAudioContext)();
            ac.resume();
            bell();
          } catch {
            muted = true;
            notify('Sound unavailable in this browser.');
          }
        }
        if (s) {
          s.sound = !muted;
          save();
        }
        if (view === 'title') title();
        else menu();
        return;
      case 'new':
        return modal(
          'A different night?',
          para(
            'Another family, a different cause and new evidence at the same landing. This replaces the current case on this browser.',
          ) +
            main('next', 'Begin another case') +
            text('close', 'Stay here'),
        );
      case 'abandon':
        return modal(
          'Replace this case?',
          para('You will lose your notes and progress for this inquiry.') +
            btn('restart', 'Start this inquiry again') +
            btn('next', 'Generate another night') +
            text('close', 'Keep investigating'),
        );
      case 'next':
        slide = 0;
        autoplay = false;
        open(crypto.getRandomValues(new Uint32Array(1))[0], [...s.history, c.n.kind]);
        return;
      case 'restart':
        slide = 0;
        open(c.seed, s.history);
        return;
      case 'step':
        return moveHand(s.hand + Number(arg));
      case 'see':
        if (s.hand - c.offset !== c.fall)
          return failed(
            'That view belongs to ' +
              G.clock(s.hand - c.offset) +
              ' harbour time. The alarm sounded at ' +
              c.time +
              '. Check which clock runs ahead.',
          );
        if ((arg === 'hidden') !== c.blocked)
          return failed('Look directly below the gold arrow. Can you see the pale figure at the rail?');
        return record('sight');
      case 'path':
        s.path = Number(arg);
        return go(view, true);
      case 'walk':
        if (c.paths[s.path].duration !== c.fast)
          return failed(
            'There is a quicker way. Compare all three routes, including any wait at the crossing.',
          );
        if ((arg === 'yes') !== c.canReach)
          return failed(
            'Compare the arrival at ' +
              G.clock(c.post + c.fast) +
              ' with the splash at ' +
              c.time +
              '. Arrival in the same minute counts.',
          );
        return record('route');
      case 'inspect':
        if (has(arg)) return read(arg);
        if (s.done) return notify('The record is closed.');
        return modal(
          'At the ferry steps',
          para(
            {
              skiff: 'The master has the mooring times in his log.',
              gate: 'Check what the police sealed at the gate before anyone could touch it.',
              bag: 'The clerk’s leather satchel washed up under the pier.',
            }[arg],
          ) +
            main('file:' + arg, 'Examine · 10 min') +
            text('close', 'Leave it'),
        );
      case 'file':
        return record(arg);
      case 'switch':
        s[arg] = !s[arg];
        s.tested = false;
        return go(view, true);
      case 'bench':
        s.tested = true;
        if (s.pull || s.chip) bell();
        return go(view, true);
      case 'expert':
        return modal(
          'Use your engineer?',
          para(
            'Once per repeat case you may skip a familiar test. The engineer will file the result for you.',
          ) +
            main('delegate:' + arg, 'Delegate · 30 min') +
            text('close', 'Do it myself'),
        );
      case 'delegate':
        return record(arg, 'expert');
      case 'ask':
        if (!s.asked.includes(view)) s.asked.push(view);
        return go(view, true);
      case 'show':
        return challenge();
      case 'present':
        return present(arg);
      case 'trace':
        return trace(+arg);
      case 'press':
        return confront(+arg);
      case 'runner':
        return runner();
      case 'run':
        if (!s.runner && s.time < 630) return record('runner', arg);
        return;
      case 'read':
        return read(arg);
      case 'pin':
        s.pinned = s.pinned.includes(arg) ? s.pinned.filter((k) => k !== arg) : [arg, ...s.pinned];
        go(view, true);
        return notify(s.pinned.includes(arg) ? 'Pinned in Town and Notebook' : 'Unpinned');
      case 'extend':
        s.ext = true;
        return record(arg, arg2);
      case 'select':
        return select(+arg);
      case 'remove':
        s.proof[pending] = '';
        return go(view, true);
      case 'use':
        s.proof = s.proof.map((v) => (v === arg ? '' : v));
        s.proof[pending] = arg;
        return go(view, true);
      case 'choose':
        return choose();
      case 'plea':
        s.plea = arg;
        return go(view, true);
      case 'audit':
        return audit();
      case 'sign':
        return sign();
      case 'commit':
        s.done = true;
        slide = 0;
        autoplay = false;
        go('film');
        return act('result');
      case 'result':
        autoplay = false;
        clearTimeout(timer);
        return modal('The finding', findings(true));
      case 'review':
        return review();
      case 'slide':
        slide = +arg;
        autoplay = false;
        return go('film', true);
      case 'auto':
        autoplay = !autoplay;
        if (slide === 5) slide = 0;
        return go('film', true);
      case 'what':
        s.intervene = arg;
        autoplay = false;
        go('film', true);
        document.querySelector('.left .note.outcome')?.scrollIntoView({ block: 'nearest' });
        return;
    }
  }
  document.addEventListener('input', (e) => {
    if (e.target.id === 'hand') moveHand(+e.target.value);
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-do]');
    if (b && !b.disabled) {
      if (autoplay && b.dataset.do !== 'auto') stopFilm();
      act(b.dataset.do);
    } else if (e.target === sheet) {
      const r = sheet.getBoundingClientRect();
      if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) dismiss();
    }
  });
  wide.addEventListener('change', () => {
    if (view === 'title') return;
    if (sheet.open)
      sheet.addEventListener(
        'close',
        () => {
          if (view !== 'title' && !sheet.open) go(view, true);
        },
        { once: true },
      );
    else go(view, true);
  });

  function stopFilm() {
    clearTimeout(timer);
    autoplay = false;
    const btn = document.querySelector('[data-do=auto]');
    if (btn) btn.textContent = 'Play replay';
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopFilm();
    }
  });
  title();
})();
