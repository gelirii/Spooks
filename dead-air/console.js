'use strict';
(() => {
  const $ = (id) => document.getElementById(id),
    S = RadioSound,
    W = Watch;
  const symbols = {
    tower:
      '<circle cx="12" cy="8" r="1.6" fill="currentColor"/><path d="M7 22l5-14 5 14M9 17l6 3m0-3-6 3M7.8 4a5.8 5.8 0 0 0 0 8m8.4 0a5.8 5.8 0 0 0 0-8M5 1.7a9.5 9.5 0 0 0 0 12.6m14 0a9.5 9.5 0 0 0 0-12.6"/>',
    play: '<path fill="currentColor" stroke="none" d="M5 2.6a1 1 0 0 1 1.5-.8l15 9.4a1 1 0 0 1 0 1.6l-15 9.4a1 1 0 0 1-1.5-.8z"/>',
    audio: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
    pause: '<path stroke-width="3.6" d="M8 5v14M16 5v14"/>',
    guide: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9h3m-3 4h3m8-4h3m-3 4h3"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.4 2.7c-1.2.6-1.4 1.2-1.4 2.1m0 3.4v-.25"/>',
    phones: '<path d="M3 16V12a9 9 0 0 1 18 0v4M3 13h4v8H5a2 2 0 0 1-2-2zm18 0h-4v8h2a2 2 0 0 0 2-2z"/>',
    map: '<path d="M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15m6-12v15"/>',
    radio:
      '<path d="M5 8l13-6M3 8h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zm2 5h5m-5 3h5"/><circle cx="16.3" cy="14.5" r="3"/>',
    book: '<path d="M5 3h15v18H5V3zm-2 4h4m-4 5h4m-4 5h4m4-9h5m-5 4h5m-5 4h3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    people:
      '<circle cx="9" cy="8" r="3.3"/><path d="M2 20v-1.4c0-6 14-6 14 0V20M16 4.7a3.3 3.3 0 0 1 0 6.5m2 3.2q4 .5 4 5.5"/>',
    bolt: '<path d="M14 2 4 14h7l-1 8L20 10h-7z"/>',
    cross: '<path d="M6 6l12 12M6 18 18 6"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    target:
      '<circle cx="12" cy="12" r="8"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/><circle cx="12" cy="12" r="1.5"/>',
    wave: '<path d="M2 12h4l2-8 4 16 4-14 2 6h4"/>',
    replay: '<path d="M4 9a8 8 0 1 1 1 8M4 4v5h5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
    eye: '<path d="M1 12Q12-4 23 12 12 28 1 12Z"/><circle cx="12" cy="12" r="3"/>',
  };
  const icon = (type) =>
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="icon">' + symbols[type] + '</svg>';
  document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    pad = (n) => String(n).padStart(3, '0');
  const escape = (x) =>
    String(x)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const key = 'dead-air.station04.v1',
    dialog = $('dialog');
  const cost = (what) => {
    const [t, p] = W.costs[what];
    return '<small>' + t + ' MIN · ' + (p > 0 ? '−' : '+') + Math.abs(p) + '%</small>';
  };
  const btn = (act, label, sym = '', cls = 'primary', extra = '') =>
    '<button data-action="' +
    act +
    '" class="' +
    cls +
    '" ' +
    extra +
    '>' +
    (sym ? icon(sym) : '') +
    label +
    '</button>';
  const tag = (t) => '<span class="tag">' + t + '</span>';
  let s = null,
    view = 'receiver',
    toastTimer,
    saving = true,
    hold,
    repeat;
  const arrow = ' ' + icon('arrow');
  function load() {
    try {
      let x = JSON.parse(localStorage.getItem(key));
      if (
        x?.version === 1 &&
        x.stations?.length >= 4 &&
        x.checkpoint &&
        x.act >= 0 &&
        x.act <= 2 &&
        W.need(x)[1]
      )
        s = x;
    } catch {}
  }
  function save() {
    if (!s) return;
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      if (saving) notice('Storage unavailable. Keep this tab open.');
      saving = false;
    }
  }
  function notice(text) {
    clearTimeout(toastTimer);
    $('toast').textContent = text;
    $('toast').hidden = false;
    toastTimer = setTimeout(() => ($('toast').hidden = true), 2800);
  }
  function soundUI() {
    $('sound').innerHTML = icon(S.muted ? 'mute' : 'audio');
    $('sound').setAttribute('aria-label', S.muted ? 'Enable sound' : 'Mute sound');
  }
  function setHome(on) {
    document.body.classList.toggle('playing', !on);
    $('start').hidden = !on;
    $('game').hidden = on;
    $('help').hidden = on;
    $('pause').hidden = on;
    $('startLabel').textContent = s ? (s.ended ? 'View ending' : 'Resume watch') : 'Start watch';
    $('newBtn').hidden = !s;
    window.scrollTo(0, 0);
    if (on) S.set(false);
  }
  function launch(fresh, hard = false) {
    close();
    if (fresh || !s) {
      s = W.fresh(hard);
      save();
    }
    setHome(false);
    view = 'receiver';
    S.click(true);
    if (!S.muted) S.beep(715, 0.1, 0.08, 0.1);
    render();
    if (s.ended) ending();
    else if (s.brief) report();
    else if (!fresh && W.need(s)[0] === 'plot') switchTo('chart');
  }
  function modal(type, kicker, title, body, canClose = true) {
    S.hush();
    S.set(false);
    dialog.dataset.mode = type;
    $('modal').innerHTML =
      '<div class="modalHead"><div><div class="eyebrow">' +
      kicker +
      '</div><h2 id="modalTitle">' +
      title +
      '</h2></div>' +
      (canClose ? btn('close', '', 'cross', 'iconBtn', 'aria-label="Close"') : '') +
      '</div>' +
      body;
    dialog.dataset.fixed = canClose ? '0' : '1';
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modalOpen');
    dialog.scrollTop = 0;
  }
  function close() {
    S.hush();
    if (dialog.open) dialog.close();
    document.body.classList.remove('modalOpen');
    if (s && !$('game').hidden) updateSound();
  }
  function updateSound() {
    let { strength, df } = W.signal(s);
    S.set(!dialog.open && view === 'receiver' && !s.ended && !s.brief, strength, df);
  }
  dialog.addEventListener('cancel', (ev) => {
    ev.preventDefault();
    if (dialog.dataset.fixed === '0') close();
  });
  dialog.addEventListener('click', (ev) => {
    if (ev.target !== dialog || dialog.dataset.fixed === '1') return;
    const r = dialog.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)
      close();
  });
  document.addEventListener('audioerror', () => {
    $('audioMsg') && ($('audioMsg').textContent = 'Audio unavailable · transcript below');
  });
  function guide() {
    const opened = !$('game').hidden;
    modal(
      'guide',
      'Station 04 · Field manual',
      'Operator’s guide',
      '<p class="lead">An October storm has cut the island off. You have three hours to bring nine people to the relay and call in a rescue launch.</p>' +
        '<div class="instructions">' +
        [
          [
            'radio',
            'Find a voice',
            'Tap a peak on the spectrum. Slide the ridged wheel or use + and − for 5 kHz steps. Adjust RF gain until the display says LOCKED, then receive.',
          ],
          [
            'target',
            'Locate the source',
            'On the chart, tap a direction or slide the antenna control. Follow the arrows until the meter peaks. Pin a bearing at A, then at B. The lines cross at the transmitter.',
          ],
          [
            'wave',
            'Copy the Morse',
            'Short marks are dots, long marks are dashes. Match the highlighted group to a key in the codebook. All codes are visible with the sound off.',
          ],
          [
            'book',
            'Think before you transmit',
            'A familiar voice can mislead you. Replay calls in the log and check where they came from. The right route can change on each new game.',
          ],
          [
            'clock',
            'Beat the surge',
            'Every watch lasts an hour. Finish the first two rescues by 40 minutes past to save everyone. Only actions showing a cost advance time. Listening again is free.',
          ],
          [
            'bolt',
            'Mind the battery',
            'Tap the battery for one emergency charge. It costs 12 minutes. Run short of power and you can retry the current hour from the pause menu.',
          ],
        ]
          .map(
            ([i, title, copy]) =>
              '<section>' + icon(i) + '<div><h3>' + title + '</h3><p>' + copy + '</p></div></section>',
          )
          .join('') +
        '</div><p class="muted">Progress saves automatically in this browser. There are three fragments of the island’s history to find, one per watch.</p>' +
        '<h3>Expert watch</h3><p class="muted">Tune to the exact frequency, peak the meters without arrows, and copy Morse from audio or the signal lamp. Use Repeat to hear and see one group again, or reveal its marks if you get stuck.</p><div class="actions">' +
        (opened
          ? btn('close', 'Back to watch', 'arrow')
          : btn('start', s ? 'Resume' : 'Start watch', 'play')) +
        (!s ? btn('expert', 'Start expert watch', 'wave', 'steel') : '') +
        '</div>',
    );
  }
  function pause() {
    modal(
      'pause',
      'Station 04 · ' + W.time(s),
      'Watch paused',
      '<p>' +
        (saving ? 'Your watch is saved on this device.' : 'Save storage is unavailable on this device.') +
        '</p>' +
        '<div class="actions">' +
        btn('close', 'Resume watch', 'play') +
        btn('guide', 'Operator’s guide', 'guide', 'steel') +
        retryButton() +
        btn('home', 'Title screen', '', 'textBtn') +
        '</div>',
    );
  }
  function retryButton() {
    const back = W.stranded(s);
    return btn('retryPrompt', back ? 'Rewind to 22:00' : 'Restart this hour', 'replay', 'steel');
  }
  function askNew(retry = false) {
    const back = retry && W.stranded(s);
    modal(
      'reset',
      'Station 04',
      back ? 'Rewind one hour?' : retry ? 'Restart this hour?' : 'Start a new watch?',
      '<p>' +
        (back
          ? 'The battery was already too low at 23:00. Rewind to 22:00 and keep 30% in reserve for the launch.'
          : retry
            ? 'Return to ' + (21 + s.act) + ':00 with the battery and rescue tally you had then.'
            : 'This replaces your current save. Frequencies, routes and the landing code will change.') +
        '</p><div class="actions">' +
        btn(
          back ? 'rewind' : retry ? 'retry' : 'fresh',
          back ? 'Rewind to 22:00' : retry ? 'Restart hour' : 'Standard watch',
          'replay',
        ) +
        (!retry ? btn('expert', 'Expert watch', 'wave', 'steel') : '') +
        btn('close', 'Cancel', '', 'textBtn') +
        '</div>',
    );
  }
  function status() {
    $('stats').innerHTML =
      '<span>' +
      icon('clock') +
      W.time(s) +
      '</span><span aria-label="' +
      s.people +
      ' of 9 safe">' +
      icon('people') +
      s.people +
      '<em>/9 SAFE</em></span>' +
      '<button class="' +
      (s.power < 25 ? 'low' : '') +
      '" data-action="power" aria-label="Battery ' +
      s.power +
      ' percent. Power options"><span class="battery"><i style="width:' +
      s.power +
      '%"></i></span>' +
      s.power +
      '%' +
      (!s.crank ? icon('bolt') : '') +
      '</button>';
    let [kind, st] = W.need(s),
      text = '',
      action = 'hint';
    if (kind === 'listen') {
      if (s.act === 0) text = 'Blackout. A trawler is calling for help. Tune to <b>3240 kHz</b>.';
      if (s.act === 1)
        text =
          st.id === 'road'
            ? 'The lighthouse is flooding. Find Jim below <b>3200 kHz</b>.'
            : 'Find the flood gauge between <b>3500 and 3700 kHz</b>.';
      if (s.act === 2)
        text =
          st.id === 'one'
            ? 'Find Rescue Control near <b>3100 kHz</b>. The launch is offshore.'
            : st.id === 'two'
              ? 'Check a second control signal near <b>3700 kHz</b>.'
              : 'Find the landing lamp near <b>3500 kHz</b>.';
    } else if (kind === 'plot') {
      text =
        s.act === 0
          ? 'Plot <b>Petrel</b> on the chart. Take a bearing from each mast.'
          : 'Two identical calls. Use the <b>chart</b> to trace one to its source.';
      if (view !== 'chart') action = 'plot:' + st.id;
    } else if (kind === 'decode') {
      text = 'Decode the <b>' + st.name.toLowerCase() + '</b> message in Morse.';
      action = 'decode:' + st.id;
    } else {
      text = [
        'Send <b>Petrel</b> a route before the surge.',
        'Guide the <b>lighthouse group</b> to the relay.',
        'Send the <b>landing code</b> to the launch at sea.',
      ][s.act];
      action = 'transmit';
    }
    let danger = s.min >= (s.act === 2 ? 44 : 28);
    const limit = s.act === 2 ? 'SAIL 00:00' : 'SURGE ' + (21 + s.act) + ':40';
    document.body.classList.toggle('expert', s.hard);
    document.body.dataset.hour = s.act;
    if (s.hard && !s.act && kind === 'listen')
      text = 'Mayday on <b>3240 kHz</b>. Tune exactly and peak RF gain.';
    $('objective').innerHTML =
      '<button data-action="' +
      action +
      '"><span><span class="chapter">0' +
      (s.act + 1) +
      ' / 03 &nbsp; ' +
      W.titles[s.act] +
      '<em>' +
      limit +
      '</em></span><span class="task">' +
      text +
      '</span></span>' +
      icon(action === 'hint' ? 'help' : 'arrow') +
      '</button>' +
      (danger
        ? '<div class="warning">' +
          (s.act !== 2 && s.min <= 40
            ? 'Surge at ' + (21 + s.act) + ':40 · Allow 8 min to send.'
            : s.act !== 2
              ? 'Surge underway · Fewer people can reach safety.'
              : 'Launch leaves at midnight · Allow 8 min to send.') +
          '</div>'
        : '');
    $('count').textContent = s.records.length || '';
  }
  function showHint() {
    let [kind, st] = W.need(s);
    let text =
      kind === 'listen'
        ? 'Tap the peak at <strong>' +
          st.f +
          ' kHz</strong>. Drag the RF gain slider to about <strong>' +
          st.g +
          '</strong>. Press Receive when locked.'
        : kind === 'plot'
          ? 'Choose ' +
            st.f +
            ' kHz on the chart. Aim at the strongest reading. The green lines cross at the source.'
          : kind === 'decode'
            ? 'Use the reference under the dots and dashes to fill in the highlighted letter.'
            : 'Check the chart or the log, then choose a route.';
    if (s.hard)
      text =
        kind === 'listen'
          ? 'Tap the spectrum, then use + and − for 5 kHz steps. Tune exactly to the peak. Maximise the green signal meter by adjusting RF gain.'
          : kind === 'plot'
            ? 'Sweep the antenna slowly through north. The meter fills as the signal gets stronger. Pin both bearings.'
            : text;
    modal(
      'hint',
      'Watch 0' + (s.act + 1),
      'Next step',
      '<p class="lead">' +
        text +
        '</p><p class="muted">' +
        (s.act !== 2
          ? 'Transmit by ' + (21 + s.act) + ':40 to beat the surge.'
          : 'Call the rescue launch by midnight.') +
        '</p>' +
        btn(
          kind === 'listen'
            ? 'view:receiver'
            : kind === 'plot'
              ? 'plot:' + st.id
              : kind === 'decode'
                ? 'decode:' + st.id
                : 'transmit',
          kind === 'listen'
            ? 'Back to radio'
            : kind === 'plot'
              ? 'Open chart'
              : kind === 'decode'
                ? 'Open decoder'
                : 'Transmit',
          'arrow',
        ),
    );
  }
  function switchTo(v) {
    close();
    view = v;
    render();
    window.scrollTo(0, 0);
  }
  function render() {
    status();
    for (let b of document.querySelectorAll('[data-view]')) {
      $(b.dataset.view).hidden = b.dataset.view !== view;
      b.setAttribute('aria-pressed', String(b.dataset.view === view));
    }
    if (view === 'receiver') radio();
    if (view === 'chart') chart();
    if (view === 'log') log();
    updateSound();
  }
  function range(el, v, max = 100) {
    el.value = v;
    el.style.setProperty('--level', (v / max) * 100 + '%');
  }
  function radio() {
    let { st, ok, df, dg, strength, carrier } = W.signal(s);
    $('freq').textContent = s.freq;
    $('db').textContent = s.gain;
    range($('gain'), s.gain);
    for (let id of ['roller', 'spectrum']) $(id).setAttribute('aria-valuenow', s.freq);
    $('roller').style.backgroundPositionX = -((s.freq / 5) * 8.5) + 'px';
    $('signal').textContent = ok
      ? 'Locked'
      : carrier
        ? dg > 0
          ? 'Weak'
          : 'Overload'
        : Math.abs(df) <= 50
          ? 'Carrier'
          : 'Static';
    $('signal').className = ok ? 'good' : '';
    let n = Math.round(strength * 16);
    $('bars').innerHTML = Array.from(
      { length: 16 },
      (_, i) => '<i class="' + (i < n ? 'lit' : '') + '"></i>',
    ).join('');
    let msg;
    if (ok)
      msg =
        (st.heard ? escape(st.name) : st.cw ? 'Morse signal' : 'Voice signal') + ' · ' + st.f + ' kHz';
    else if (s.hard)
      msg = carrier
        ? 'Adjust <b>RF gain</b> to peak the meter.'
        : 'Use <b>+ / −</b> to centre the signal.';
    else if (carrier)
      msg = dg > 0 ? 'Weak signal. <b>Raise RF gain →</b>' : 'Overloaded. <b>← Lower RF gain</b>';
    else if (Math.abs(df) < 55)
      msg = df > 0 ? 'Turn right <b>+ ' + df + ' kHz</b>' : 'Turn left <b>− ' + Math.abs(df) + ' kHz</b>';
    else msg = 'Tap a <b>signal peak</b> to tune in.';
    $('prompt').innerHTML = icon(ok ? 'check' : 'wave') + '<span>' + msg + '</span>';
    let action;
    const [kind, goal] = W.need(s);
    if (ok && !st.heard) action = btn('receive', 'Receive' + cost('receive'), 'phones');
    else if (kind === 'send') action = btn('transmit', 'Transmit', 'tower');
    else if (ok && st.heard && st.cw && !W.ready(st))
      action = btn('decode:' + st.id, 'Decode Morse', 'wave');
    else if (ok && st.heard && kind === 'plot' && (goal === st || st.clip === 'code'))
      action = btn('plot:' + st.id, 'Take bearings', 'target');
    else if (ok && st.heard) action = btn('listen:' + st.id, 'Replay call', 'replay', 'steel');
    else if (carrier || s.hard)
      action = '<button class="primary" disabled>' + icon('phones') + 'No lock</button>';
    else action = btn('scan', 'Seek next signal', 'radio', 'steel');
    if (kind === 'send' && action.includes('data-action="receive"'))
      action += btn('transmit', 'Transmit now', 'tower', 'textBtn');
    $('mainAction').innerHTML = action;
    updateSound();
    plotSpectrum(performance.now(), true);
  }
  function tune(val, force = false) {
    if (!s || view !== 'receiver') return;
    const f = clamp(Math.round(val / 5) * 5, 3000, 4000);
    if (s.freq === f && !force) return;
    const locked = W.signal(s).ok;
    s.freq = f;
    radio();
    if (!locked && W.signal(s).ok) S.beep(790, 0.05, 0.05);
    save();
  }
  function seek() {
    let st = s.stations.find((x) => x.f > s.freq + 5) || s.stations[0];
    tune(st.f);
  }
  let lastFrame = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function plotSpectrum(t, force = false) {
    if (
      !s ||
      view !== 'receiver' ||
      $('game').hidden ||
      (!force && (dialog.open || document.hidden || t - lastFrame < 68 || reduced.matches))
    )
      return;
    lastFrame = t;
    const el = $('spectrum'),
      ctx = el.getContext('2d');
    let w = el.clientWidth,
      h = el.clientHeight;
    if (w < 10 || h < 10) return;
    let dpr = Math.min(devicePixelRatio || 1, 2);
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const x = (f) => 14 + ((f - 3000) / 1000) * (w - 28),
      y = h - 22;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 50; i++) {
      let p = x(3000 + i * 20);
      ctx.fillStyle = i % 5 ? '#a2e6d80b' : '#a2e6d81c';
      ctx.fillRect(p, 0, 1, y);
      ctx.fillStyle = i % 5 ? '#8cbeb060' : '#a1d8ca8a';
      ctx.fillRect(p, y, 1, i % 5 ? 3 : 6);
      if (i % 10 === 0) {
        ctx.fillStyle = '#88a9a5';
        ctx.textAlign = 'center';
        ctx.font = '11px Radio,monospace';
        ctx.fillText(3000 + i * 20, p, h - 3);
      }
    }
    ctx.fillStyle = '#87dcc821';
    for (let i = 0; i <= 4; i++) ctx.fillRect(0, (y * i) / 4, w, 1);
    const { st, ok } = W.signal(s),
      col = ok ? '#97f6c6' : '#77e3cf';
    let g = ctx.createLinearGradient(0, 0, 0, y);
    g.addColorStop(0, '#69f5be8c');
    g.addColorStop(1, '#4cdab006');
    ctx.beginPath();
    let seed = Math.floor(t / 75) % 7001;
    for (let i = 0; i <= w; i++) {
      const f = ((i - 14) * 1000) / (w - 28) + 3000;
      let a = 0;
      for (let p of s.stations) {
        let v = (f - p.f) / 18;
        a += ((p.g % 13) * 0.023 + 0.48 + (p === st && ok ? 0.13 : 0)) / (1 + v * v);
      }
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      let z = seed / 4294967296;
      let b =
        0.035 +
        a * (0.84 + 0.24 * z) +
        z * z * (0.105 + 0.00048 * s.gain) +
        0.024 * Math.sin(i * 0.25 + t / 240);
      ctx.lineTo(i, y - y * Math.min(0.98, b));
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.35;
    ctx.shadowColor = col;
    ctx.shadowBlur = 4;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineTo(w, y);
    ctx.lineTo(0, y);
    ctx.fillStyle = g;
    ctx.fill();
    for (const p of s.stations)
      if (p.heard) {
        ctx.fillStyle = '#aaefd0';
        ctx.beginPath();
        ctx.arc(x(p.f), y, 2.8, 0, 2 * Math.PI);
        ctx.fill();
      }
    let u = x(s.freq);
    ctx.fillStyle = '#ff9a53';
    ctx.fillRect(u - 1, 2, 2, y + 3);
    ctx.beginPath();
    ctx.moveTo(u - 6, 0);
    ctx.lineTo(u, 8);
    ctx.lineTo(u + 6, 0);
    ctx.fill();
  }
  function tick(t) {
    if (s && !$('game').hidden) plotSpectrum(t);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // Direction finding and the physical chart share a single compass frame.
  function target() {
    const selected = W.get(s, s.target);
    if (selected?.heard && !selected.cw) return selected;
    return s.stations.find((x) => x.heard && !x.cw);
  }
  function chart() {
    const st = target();
    let a = s.stations.filter((x) => x.heard && !x.cw);
    let menu =
      a.length === 1
        ? '<div class="chartName">' +
          icon('target') +
          escape(st.name) +
          '<span>' +
          st.f +
          ' kHz</span></div>'
        : a.length
          ? '<div class="stations">' +
            a
              .map((x) =>
                btn(
                  'plot:' + x.id,
                  x.f + (W.fixed(x) ? ' ✓' : ''),
                  '',
                  x === st ? 'selected' : '',
                  'aria-label="' + x.name + ' ' + x.f + ' kHz"',
                ),
              )
              .join('') +
            '</div>'
          : '';
    $('chart').innerHTML =
      menu +
      '<canvas id="map" width="1020" height="654" aria-label="Island chart, relay A to the west, lighthouse B to the east, North Pier between the channels"></canvas><div id="locate"></div>';
    const c = $('map');
    if (!st) {
      Chart.paint(c, s, null);
      $('locate').innerHTML =
        '<p class="remark">Receive a voice signal to trace its source.</p>' +
        btn('view:receiver', 'Back to radio', 'radio', 'steel');
      return;
    }
    if (W.fixed(st)) {
      Chart.paint(c, s, st);
      const info =
        st.id === 'petrel'
          ? 'The reef divides the bay. Stay on Petrel’s side.'
          : st.clip === 'code'
            ? 'The launch is at sea. The pier was lost in 1962.'
            : 'Position logged. You can trace another call.';
      $('locate').innerHTML =
        '<div class="fix">' +
        tag(st.f + ' kHz · FIX') +
        '<strong>' +
        st.origin +
        '</strong></div><p class="remark">' +
        info +
        '</p>' +
        nextButton();
      return;
    }
    $('locate').innerHTML =
      '<div class="bearingTop"><span class="eyebrow">ANTENNA ' +
      (st.bearings.length ? 'B' : 'A') +
      ' · ' +
      st.f +
      ' kHz</span><b id="degree"></b><span class="meter"><i id="aimBar"></i></span></div>' +
      '<input type="range" id="aim" aria-label="Antenna angle in degrees" min="0" max="359" step="1">' +
      '<div id="aimHint"></div>' +
      btn('pin', 'Pin bearing' + cost('pin'), 'target', 'primary', 'id="pin"');
    $('aim').addEventListener('input', (ev) => setAim((Number(ev.target.value) + 180) % 360));
    slide(c, (ev) => setAim(Chart.xy(ev, c, st.bearings.length)));
    updateAim();
  }
  function setAim(a) {
    if (a === 180) a = 179;
    const st = target(),
      b = W.bearing(st, st.bearings.length);
    if (Math.abs(W.off(b, a)) <= (s.hard ? 3 : 6) && Math.abs(W.off(b, s.aim)) > (s.hard ? 3 : 6))
      S.beep(690, 0.08);
    s.aim = a;
    updateAim();
    save();
  }
  function updateAim() {
    let st = target(),
      i = st.bearings.length;
    const d = W.off(W.bearing(st, i), 0) - W.off(s.aim, 0),
      err = Math.abs(d),
      aligned = err <= (s.hard ? 3 : 6);
    Chart.paint($('map'), s, st);
    range($('aim'), (s.aim + 180) % 360, 360);
    $('aim').setAttribute('aria-valuetext', pad(s.aim) + ' degrees');
    $('degree').textContent = pad(s.aim) + '°';
    $('aimBar').style.width = (aligned ? 100 : Math.max(4, 100 - err * 0.98)) + '%';
    $('aimHint').textContent = aligned
      ? 'Strongest signal · Pin this bearing'
      : s.hard
        ? 'Sweep to find the strongest signal'
        : (d > 0 ? 'Slide right →' : '← Slide left') + ' to peak the signal';
    $('aimHint').className = aligned ? 'good' : '';
    $('pin').disabled = !aligned;
  }
  function nextButton() {
    const [what, x] = W.need(s);
    if (what === 'send')
      return btn('transmit', s.act === 2 ? 'Send landing code' : 'Transmit directions', 'tower');
    if (what === 'decode') return btn('decode:' + x.id, 'Decode Morse', 'wave');
    if (what === 'plot') return btn('plot:' + x.id, 'Plot ' + x.f + ' kHz', 'target');
    return btn('view:receiver', 'Back to radio', 'radio', 'steel');
  }
  function log() {
    const latest = [...s.records].reverse();
    $('log').innerHTML =
      '<div class="logHead"><h3>Station log</h3>' +
      btn('evidence', 'Fragments ' + s.evidence.length + '/3', 'eye', 'mini') +
      '</div>' +
      '<div class="entries">' +
      latest
        .map(
          (r) =>
            '<button data-action="entry:' +
            s.records.indexOf(r) +
            '"><span class="stamp">' +
            r.stamp +
            '</span><span><strong>' +
            escape(r.title) +
            '</strong><em>' +
            escape(r.f ? r.f + ' kHz · ' + r.body : r.body) +
            '</em></span>' +
            icon(r.clip || r.cw ? 'replay' : 'arrow') +
            '</button>',
        )
        .join('') +
      '<section class="hand"><div class="stamp">20:58 &nbsp; / &nbsp; HANDOVER</div><p>All mains power lost. Nine people missing. Hold the relay until midnight. The surge hits at forty past each hour.</p></section></div>' +
      nextButton();
  }
  function formatCode(value, idx = -1, blind = false, reveal = false) {
    return (
      '<div class="morse">' +
      Array.from(
        value,
        (ch, i) =>
          '<span class="' +
          (idx === i ? 'current' : i < idx ? 'copied' : '') +
          '">' +
          (blind && i >= idx + Number(reveal)
            ? '&nbsp;'
            : W.morse[ch].replaceAll('.', '·').replaceAll('-', '−')) +
          '<b>' +
          (i < idx ? ch : '') +
          '</b></span>',
      ).join('') +
      '</div>'
    );
  }
  function playButton() {
    return (
      '<div class="playbar"><span id="audioMsg">' +
      (S.muted ? 'Sound off' : 'Radio playback') +
      '</span>' +
      btn('replay', S.muted ? 'Sound on' : 'Replay', S.muted ? 'mute' : 'replay', 'mini') +
      '</div>'
    );
  }
  let replay = () => {};
  function showMessage(st) {
    const text = st.cw
      ? s.hard && !W.ready(st)
        ? '<div class="note">Listen, then copy one group at a time.</div>'
        : formatCode(st.cw, W.ready(st) ? st.cw.length : -1)
      : '';
    let actions = '';
    if (st.cw)
      actions = W.ready(st)
        ? '<p class="note">' + W.meaning(st) + '</p>' + nextButton()
        : btn('decode:' + st.id, 'Decode Morse', 'wave');
    else {
      actions = nextButton();
      if (!W.fixed(st) && W.need(s)[0] !== 'plot')
        actions += btn('plot:' + st.id, 'Trace this call', 'target', 'textBtn');
    }
    modal(
      'message',
      (st.cw ? 'Morse' : 'Voice') + '  /  ' + st.f + ' kHz',
      st.name,
      '<div class="transcript">' +
        escape(st.msg) +
        '</div>' +
        text +
        playButton() +
        (st.fragment && W.ready(st)
          ? '<p class="note">Fragment found · ' + s.evidence.length + '/3</p>'
          : '') +
        '<div class="actions">' +
        actions +
        '</div>',
    );
    replay = () => (st.cw ? S.cw(st.cw) : S.play(st.clip));
    replay();
  }
  function entry(i) {
    let r = s.records[i];
    if (!r) return;
    if (r.act === s.act && r.id && W.get(s, r.id)) return showMessage(W.get(s, r.id));
    modal(
      'entry',
      r.stamp + (r.f ? ' / ' + r.f + ' kHz' : ''),
      escape(r.title),
      '<p class="transcript">' +
        escape(r.body) +
        '</p>' +
        (r.cw ? formatCode(r.cw) : '') +
        (r.cw || r.clip ? playButton() : '') +
        btn('close', 'Back to log', 'book', 'steel'),
    );
    replay = () => (r.cw ? S.cw(r.cw) : r.clip && S.play(r.clip));
    replay();
  }
  function evidence() {
    modal(
      'history',
      'Station 04 · ' + s.evidence.length + '/3',
      'The North Pier file',
      '<p>The last entry in the old watch book is dated 1962. Someone has cut out the page.</p>' +
        [0, 1, 2]
          .map(
            (i) =>
              '<p class="note">' + (s.evidence[i] ? escape(s.evidence[i]) : 'Fragment missing') + '</p>',
          )
          .join('') +
        (s.evidence.length === 3
          ? '<p>Three timestamps on three scraps of paper. Each is exactly one hour ahead of the time you took the call. Someone has been relaying the calls backwards.</p>'
          : '<p class="muted">There is one fragment in each hour. Try the weaker signals.</p>') +
        btn('close', 'Back to log', 'book', 'steel'),
    );
  }
  let activeDecoder = '';
  function decoder(id, reveal = false) {
    let st = W.get(s, id);
    if (!st?.cw || !st.heard) return;
    activeDecoder = id;
    const n = st.decoded.length,
      solved = W.ready(st),
      numbers = /[0-9]/.test(st.cw);
    let letters = numbers
      ? '0123456789'
      : Array.from(new Set(st.cw + 'ADEGHINORSTU'))
          .sort()
          .join('');
    modal(
      'decoder',
      st.f + ' kHz · Morse',
      solved ? 'Message copied' : st.name,
      formatCode(st.cw, n, s.hard, reveal) +
        (solved
          ? '<p class="transcript">' + W.meaning(st) + '</p>' + nextButton()
          : '<div class="decodeRow">' +
            (s.hard ? '<span id="lamp" aria-hidden="true"></span>' : '') +
            '<span id="decodeHint" role="status">' +
            (s.hard && !reveal
              ? 'Copy group ' + (n + 1) + '.'
              : 'Match group ' + (n + 1) + ' to a key below.') +
            '</span>' +
            btn('mark', s.hard ? 'Repeat' : S.muted ? 'Sound on' : 'Hear', 'audio', 'mini') +
            '</div>' +
            '<div class="alphabet ' +
            (numbers ? 'nums' : '') +
            '">' +
            Array.from(letters, (ch) =>
              btn(
                'letter:' + ch,
                '<b>' +
                  ch +
                  '</b><span>' +
                  W.morse[ch].replaceAll('.', '·').replaceAll('-', '−') +
                  '</span>',
                '',
                'codeKey',
                'aria-label="' + ch + ' ' + W.morse[ch] + '"',
              ),
            ).join('') +
            '</div>' +
            (s.hard && !reveal
              ? btn('reveal', 'Show this group', 'eye', 'textBtn')
              : '<p class="muted">Dots are short. Dashes are long. Wrong keys cost nothing.</p>')),
    );
    replay = () => {
      const ch = st.cw[st.decoded.length],
        unit = s.hard ? 0.175 : 0.135;
      S.cw(ch || st.cw, unit);
      if (!$('lamp') || !ch) return;
      const frames = [],
        pattern = W.morse[ch];
      let pos = 0;
      const len = Array.from(pattern, (m) => (m === '-' ? 4 : 2)).reduce((a, b) => a + b, 0);
      for (const mark of pattern) {
        let end = pos + (mark === '-' ? 3 : 1);
        frames.push(
          { opacity: 1, offset: pos / len },
          { opacity: 1, offset: (end - 0.09) / len },
          { opacity: 0.17, offset: end / len },
          { opacity: 0.17, offset: (end + 0.91) / len },
        );
        pos = end + 1;
      }
      $('lamp')
        .getAnimations()
        .forEach((a) => a.cancel());
      $('lamp').animate(frames, { duration: len * unit * 1000, delay: 70 });
    };
    if (s.hard && !solved && !reveal) replay();
  }
  function power(reason = '') {
    let yes = !W.can(s, 'crank'),
      remaining = 60 - s.min;
    modal(
      'power',
      'Battery · ' + s.power + '%',
      'Reserve power',
      '<p>' +
        (reason ? 'There isn’t enough power for that action. ' : '') +
        (s.crank
          ? 'The reserve cell has already been used.'
          : remaining < 12
            ? 'There’s no time left for the hand generator this hour.'
            : s.power === 100
              ? 'The battery is full.'
              : 'The hand generator can restore up to 24% once tonight. The island clock keeps running while you crank.') +
        '</p>' +
        '<p class="note">Local time ' +
        W.time(s) +
        ' · ' +
        remaining +
        ' min left this hour</p>' +
        '<div class="actions">' +
        (yes ? btn('crank', 'Recharge' + cost('crank'), 'bolt') : '') +
        (reason && !yes
          ? retryButton() + btn('abandon', 'Let the hour pass', '', 'textBtn')
          : btn('close', 'Back to watch', '', 'textBtn')) +
        '</div>',
    );
  }
  function allowed(what) {
    const why = W.can(s, what);
    if (!why) return true;
    if (why === 'power') power(true);
    else if (why === 'time') {
      modal(
        'time',
        'Watch 0' + (s.act + 1),
        'Time is short',
        '<p>There are ' +
          (60 - s.min) +
          ' minutes left. This needs ' +
          W.costs[what][0] +
          '.</p><div class="actions">' +
          retryButton() +
          btn('abandon', s.act === 2 ? 'Miss the launch' : 'Leave this group behind', '', 'textBtn') +
          '</div>',
      );
    }
    return false;
  }
  function transmit() {
    if (W.need(s)[0] !== 'send' || !allowed('send')) return;
    const first = !s.act,
      last = s.act === 2;
    let info = first
      ? 'Petrel is in the <strong>' +
        W.get(s, 'petrel').origin +
        '</strong>. The reef makes crossing the bay impossible.'
      : last
        ? 'Landing code <strong>' +
          s.digits +
          '</strong>. The real launch is offshore. Only one reply is possible.'
        : 'The gauge reported <strong>' +
          s.flooded.toUpperCase() +
          '</strong> underwater. Jim needs a dry road to the relay.';
    if (s.hard)
      info = [
        'Check your fix. The skipper needs a route that won’t cross the reef.',
        'The lighthouse group is waiting. Check the gauge report before you answer.',
        'Send ' + s.digits + ' to the rescue launch. Remember which transmitter is at sea.',
      ][s.act];
    let answers = W.options(s)
      .map(([id, str]) => {
        let x = W.get(s, id);
        return btn(
          'choose:' + id,
          str + (last && !s.hard ? '<small>' + (W.fixed(x) ? x.origin : 'No fix') + '</small>' : ''),
          last ? 'tower' : 'arrow',
          'steel choice',
        );
      })
      .join('');
    modal(
      'tx',
      'Outbound · ' + W.time(s),
      'Choose ' + (last ? 'frequency' : 'route'),
      '<p class="lead">' +
        info +
        '</p><div class="txCost">' +
        icon('clock') +
        'Arrives ' +
        W.time(s, 8) +
        ' <span>−8% power</span></div>' +
        (s.min + 8 > 40 && !last
          ? '<div class="warning">The surge will arrive first. One person will be cut off.</div>'
          : '') +
        '<div class="actions">' +
        answers +
        '</div><p class="muted">Tap once to transmit. This commits your choice.</p>',
    );
  }
  function report() {
    const r = s.brief;
    modal(
      'debrief',
      'Watch 0' + (s.act + 1) + ' complete · ' + W.time(s),
      r.saved === r.n ? 'All accounted for' : r.saved ? 'Caught by the surge' : 'Signal lost',
      '<div class="score">' +
        icon('people') +
        '<b>' +
        r.saved +
        ' / ' +
        r.n +
        '</b> REACHED SAFETY</div><p class="lead">' +
        r.body +
        '</p>' +
        '<p class="note">Next watch · ' +
        (22 + s.act) +
        ':00<br>' +
        (s.act === 0
          ? 'The telephone line to the lighthouse goes dead. Five people are still out there.'
          : 'An offshore lamp breaks through the rain. Two signals call you in exactly the same voice.') +
        '</p>' +
        '<div class="actions">' +
        btn('next', 'Next watch', 'arrow') +
        btn('retry', 'Replay this hour', 'replay', 'textBtn') +
        '</div>',
      false,
    );
  }
  let finishTimer;
  function transmitCode(frequency) {
    modal(
      'sending',
      'Transmit · ' + frequency + ' kHz',
      'Calling the launch',
      '<div class="outgoing">' +
        icon('tower') +
        '<b>' +
        s.digits +
        '</b></div>' +
        formatCode(s.digits, s.digits.length) +
        '<p class="muted">Keying the landing code…</p>' +
        btn('skip', 'Skip', 'arrow', 'textBtn'),
      false,
    );
    const duration = S.cw(s.digits, 0.082);
    finishTimer = setTimeout(() => ending(true), duration + 420);
  }
  function ending(voice = false) {
    clearTimeout(finishTimer);
    const safe = s.ended === 'launch',
      all = s.people === 9,
      found = s.evidence.length === 3,
      lost = s.ended === 'echo';
    let title = !safe
      ? lost
        ? 'The echo'
        : 'Dead air'
      : all
        ? found
          ? 'The last watch'
          : 'Nine lights'
        : s.people
          ? 'A short roll call'
          : 'The last operator';
    let line = !safe
      ? lost
        ? 'Your code comes back in your own voice. At North Pier, the lamps of a dozen lost boats flicker on. The launch turns for home without you.'
        : 'Midnight. The lamp vanishes into the squall. You listen until the battery gives out.'
      : all
        ? 'Nine lifejackets glow in the beam. Jim waits for the last pair of boots to clear the gangway before he takes your hand.'
        : s.people
          ? 'You read the names of those you brought back. At the other end, the skipper waits for you to carry on.'
          : 'You board alone. The skipper asks if the others are coming. You shake your head.';
    let twist =
      found && safe
        ? 'You lay all three fragments together. The missing boats carried nine people in 1962. The last signal on your tape is your own call, dated tomorrow.'
        : safe
          ? 'The radio is off. From its speaker, someone quietly counts to nine.'
          : 'The logbook opens at a page dated 1962. Your signature is already there.';
    modal(
      'ending',
      '00:00 · End of watch',
      title,
      '<div class="score">' +
        icon('people') +
        '<b>' +
        (safe ? s.people : 0) +
        ' / 9</b> EVACUATED</div><p class="lead">' +
        line +
        '</p><p class="note">' +
        twist +
        '</p>' +
        '<div class="totals"><span>Power ' +
        s.power +
        '%</span><span>Fragments ' +
        s.evidence.length +
        '/3</span></div>' +
        '<div class="actions">' +
        btn('fresh', 'Play again', 'replay') +
        btn('expert', 'Expert watch', 'wave', 'steel') +
        (W.stranded(s) ? retryButton() : btn('retry', 'Retry final hour', '', 'steel')) +
        btn('home', 'Title screen', '', 'textBtn') +
        '</div>',
      false,
    );
    if (voice && safe) S.play('out');
    if (voice && lost) S.cw(s.digits, 0.105);
  }

  function action(name) {
    let [act, arg] = name.split(':');
    switch (act) {
      case 'sound':
        S.toggle();
        soundUI();
        break;
      case 'home':
        close();
        setHome(true);
        break;
      case 'start':
        launch(false);
        break;
      case 'new':
        askNew();
        break;
      case 'fresh':
        launch(true);
        break;
      case 'expert':
        launch(true, true);
        break;
      case 'rewind':
        s = W.rewind(s);
        save();
        launch(false);
        break;
      case 'guide':
        guide();
        break;
      case 'hint':
        showHint();
        break;
      case 'pause':
        pause();
        break;
      case 'close':
        close();
        break;
      case 'retryPrompt':
        askNew(true);
        break;
      case 'retry':
        s = W.retry(s);
        save();
        launch(false);
        break;
      case 'view':
        switchTo(arg);
        break;
      case 'power':
        power();
        break;
      case 'crank':
        if (W.crank(s)) {
          close();
          save();
          render();
          notice('Reserve connected · ' + s.power + '% power');
        }
        break;
      case 'scan':
        seek();
        break;
      case 'receive':
        if (allowed('receive') && W.receive(s)) {
          s.freq = W.get(s, s.latest).f;
          save();
          render();
          showMessage(W.get(s, s.latest));
        }
        break;
      case 'listen':
        showMessage(W.get(s, arg));
        break;
      case 'replay':
      case 'mark':
        if (S.muted && (act !== 'mark' || !s.hard)) {
          S.toggle();
          soundUI();
          if ($('audioMsg')) $('audioMsg').textContent = 'Sound on';
          const rb = $('modal').querySelector('[data-action=replay]');
          if (rb) rb.innerHTML = icon('replay') + 'Replay';
        }
        replay();
        break;
      case 'plot':
        if (s.target !== arg) {
          s.target = arg;
          s.aim = 0;
        }
        save();
        switchTo('chart');
        break;
      case 'pin':
        if (allowed('pin') && W.pin(s, target())) {
          save();
          render();
          S.beep(570, 0.09);
          if (W.fixed(target())) S.beep(850, 0.09, 0.1, 0.14);
        }
        break;
      case 'entry':
        entry(Number(arg));
        break;
      case 'evidence':
        evidence();
        break;
      case 'decode':
        decoder(arg);
        break;
      case 'reveal':
        decoder(activeDecoder, true);
        break;
      case 'letter':
        if (W.decode(s, activeDecoder, arg)) {
          S.beep(720, 0.067);
          save();
          render();
          decoder(activeDecoder);
        } else {
          $('decodeHint').textContent = 'No match. Try another key.';
          $('decodeHint').className = 'low';
          S.beep(190, 0.11);
        }
        break;
      case 'transmit':
        transmit();
        break;
      case 'skip':
        ending(true);
        break;
      case 'choose':
      case 'abandon':
        if (W.decide(s, arg ?? null)) {
          save();
          S.click(true);
          if (s.ended && arg) transmitCode(W.get(s, arg).f);
          else if (s.ended) ending(true);
          else report();
        }
        break;
      case 'next':
        if (W.next(s)) {
          save();
          switchTo('receiver');
          S.click(true);
        }
        break;
    }
  }
  function slide(el, move, start = () => {}) {
    let pointer = null;
    el.addEventListener('pointerdown', (e) => {
      if (pointer !== null || !e.isPrimary || e.button !== 0) return;
      S.initialise();
      pointer = e.pointerId;
      el.setPointerCapture(pointer);
      start(e);
      move(e);
    });
    el.addEventListener('pointermove', (e) => {
      if (pointer === e.pointerId) move(e);
    });
    for (let type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      el.addEventListener(type, (e) => {
        if (e.pointerId === pointer) pointer = null;
      });
  }
  slide($('spectrum'), (ev) => {
    let r = $('spectrum').getBoundingClientRect(),
      f = ((ev.clientX - r.left - 14) / (r.width - 28)) * 1000 + 3000;
    let lock = s.stations.find((st) => Math.abs(f - st.f) < Math.min(30, 10000 / r.width));
    tune(lock && !s.hard ? lock.f : f);
  });
  let origin;
  slide(
    $('roller'),
    (ev) => tune(origin.f + (ev.clientX - origin.x - (ev.clientY - origin.y)) * 0.64),
    (ev) => {
      origin = { x: ev.clientX, y: ev.clientY, f: s.freq };
    },
  );
  for (let id of ['roller', 'spectrum'])
    $(id).addEventListener('keydown', (e) => {
      const dx = {
        ArrowRight: 5,
        ArrowLeft: -5,
        ArrowUp: 5,
        ArrowDown: -5,
        PageUp: 50,
        PageDown: -50,
        Home: -1000,
        End: 1000,
      }[e.key];
      if (dx) {
        e.preventDefault();
        tune(s.freq + dx);
      }
    });
  function stopHold() {
    clearTimeout(hold);
    clearInterval(repeat);
  }
  for (let b of document.querySelectorAll('[data-step]')) {
    const step = () => {
      tune(s.freq + Number(b.dataset.step));
      S.click();
    };
    b.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      S.initialise();
      b.setPointerCapture(e.pointerId);
      stopHold();
      step();
      hold = setTimeout(() => {
        repeat = setInterval(step, 70);
      }, 425);
    });
    for (let ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, stopHold);
    b.addEventListener('click', (e) => {
      if (e.detail === 0) step();
    });
  }
  $('gain').addEventListener('input', (ev) => {
    let before = W.signal(s).ok;
    s.gain = Number(ev.target.value);
    radio();
    save();
    if (W.signal(s).ok && !before) S.beep(745, 0.065, 0.07);
  });
  document.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    S.initialise();
    if (!button.dataset.step) S.click();
    if (button.dataset.view) switchTo(button.dataset.view);
    else if (button.dataset.action) action(button.dataset.action);
  });
  window.addEventListener('resize', () => {
    if (s) plotSpectrum(performance.now(), true);
  });
  window.addEventListener('blur', stopHold);
  document.fonts?.ready.then(() => {
    if (s && !$('game').hidden && view === 'chart') chart();
  });
  load();
  soundUI();
  setHome(true);
})();
