'use strict';
// All time on the island is action time. Unpaid inspection, reading and
// replaying a message must never advance the storm or drain the battery.
const Watch = (() => {
  const morse = Object.fromEntries(
    Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', (letter, i) => [
      letter,
      (
        '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- ' +
        '-. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.. ' +
        '----- .---- ..--- ...-- ....- ..... -.... --... ---.. ----.'
      ).split(' ')[i],
    ]),
  );
  const titles = ['The missing trawler', 'High water', 'The second voice'];
  const masts = [
    [52, 176],
    [286, 173],
  ];
  const positions = {
    'West channel': [85, 66],
    'East channel': [252, 66],
    'North Pier': [168, 60],
    Lighthouse: [282, 146],
    Relay: [57, 149],
    'Rescue launch': [80, 38],
    'Flood gauge': [169, 125],
    'Old buoy': [223, 41],
    'Petrel berth': [33, 129],
  };
  const costs = { receive: [4, 4], pin: [6, 5], send: [8, 8], crank: [12, -24] };
  const messages = {
    petrel: [
      'Petrel',
      'Mayday, mayday. This is Petrel. Four aboard. We’ve lost our lights. Get a fix on us, please. Which channel’s clear, east or west?',
    ],
    pier: [
      'Rescue Control',
      'All vessels. This is Rescue Control. North Pier is open. Come in on the lights.',
    ],
    keeper: [
      'Jim · Lighthouse',
      'This is Jim at the light. Don’t send her to North Pier. There’s been nothing there but a broken mast since the flood.',
    ],
    archive: ['Wreck buoy', 'A date, over and over. The buoy was only wired to send its number.'],
    road: [
      'Jim · Lighthouse',
      'Jim here. There’s five of us at the lighthouse. We’ve got to walk to the relay. One of the roads is underwater. Talk us through it.',
    ],
    tide: [
      'Rescue Control',
      'This is Rescue Control. Evacuation by sea. Bring all survivors down to North Pier. The tide is falling.',
    ],
    flood: ['Flood gauge', 'Automatic road bulletin. The gauge sends the name of the FLOODED road.'],
    crew: [
      'Petrel · First mate',
      'Station Four, we’re alongside. That man on the pier frequency… He’s calling out the names of the boats that went down in ’62.',
    ],
    wreck: ['Petrel · Emergency key', 'A last burst from the trawler. The key keeps tapping a word.'],
    fuses: [
      'Jim · Lighthouse',
      'I pulled the fuses at the old mast myself. That voice can’t be coming from the pier.',
    ],
    box: ['Pier substation', 'A contact relay in the old fuse box is still clicking.'],
    lamp: [
      'Petrel · Crew',
      'I can see the launch from here. Her lamp’s blinking the landing code. Why are there two of him on the radio?',
    ],
    code: [
      'Rescue Control',
      'Station Four, this is Rescue Control. Transmit the landing code on this channel. We’ll come in to collect you.',
    ],
    beacon: [
      'Landing lamp',
      'The light sensor has picked up a three-digit Morse signal offshore. This is the landing code.',
    ],
  };
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const pad = (x) => String(x).padStart(2, '0');
  const time = (s, delta = 0) => {
    let t = (21 + s.act) * 60 + s.min + delta;
    return pad(Math.floor(t / 60) % 24) + ':' + pad(t % 60);
  };
  const closure = (s) => pad((22 + s.act) % 24) + ':00';
  const pick = (n) => Math.floor(Math.random() * n);
  const make = (hard) => ({
    hard,
    version: 1,
    act: 0,
    min: 0,
    power: 100,
    crank: false,
    people: 0,
    records: [],
    outcomes: [],
    evidence: [],
    channel: pick(2) ? 'West' : 'East',
    flooded: pick(2) ? 'Dunes' : 'Ridge',
    digits: String(100 + pick(900)),
    boat: pick(2) ? 'one' : 'two',
    drift: Array.from({ length: 13 }, () => 5 * (pick(13) - 6)),
    freq: 3150,
    gain: 50,
    aim: 0,
    target: null,
    stations: [],
    brief: null,
    latest: null,
    ended: null,
    checkpoint: null,
  });
  function setup(s) {
    let a = [];
    const station = (id, f, g, origin, clip = id, cw = '', fragment = '') => {
      let [name, msg] = messages[clip];
      a.push({
        id,
        f: f + (id === 'petrel' ? 0 : s.drift[s.act * 4 + a.length]),
        g,
        origin,
        clip: cw ? null : clip,
        cw,
        name,
        msg,
        fragment,
        heard: false,
        bearings: [],
        decoded: '',
      });
    };
    if (s.act === 0) {
      station('petrel', 3240, s.hard ? 65 : 50, s.channel + ' channel');
      station('pier', 3440, 22, 'North Pier');
      station('keeper', 3660, 77, 'Lighthouse');
      station(
        'archive',
        3880,
        37,
        'Old buoy',
        'archive',
        '1962',
        'The wreck buoy is sending the year of the North Pier flood. The ledger lists nine missing.',
      );
    } else if (s.act === 1) {
      station('road', 3100, 70, 'Lighthouse');
      station('tide', 3350, 30, 'North Pier');
      station('flood', 3620, 84, 'Flood gauge', 'flood', s.flooded.toUpperCase());
      if (s.outcomes[0].saved)
        station(
          'crew',
          3880,
          45,
          'Petrel berth',
          'crew',
          '',
          'The dead boats are being called in, one name at a time.',
        );
      else
        station(
          'wreck',
          3880,
          45,
          s.channel + ' channel',
          'wreck',
          'ECHO',
          'Petrel’s last word was ECHO. Its radio fell silent a full minute before the message arrived.',
        );
    } else {
      station('one', 3090, 24, s.boat === 'one' ? 'Rescue launch' : 'North Pier', 'code');
      if (s.outcomes[1].saved)
        station(
          'fuses',
          3280,
          69,
          'Relay',
          'fuses',
          '',
          'The North Pier transmitter has no power. Jim removed the fuses.',
        );
      else
        station(
          'box',
          3280,
          69,
          'North Pier',
          'box',
          'OFF',
          'The North Pier transmitter has had no power since the flood.',
        );
      station('beacon', 3490, 41, 'Rescue launch', 'beacon', s.digits);
      station('two', 3700, 88, s.boat === 'two' ? 'Rescue launch' : 'North Pier', 'code');
      if (s.outcomes[0].saved) station('lamp', 3910, 56, 'Petrel berth');
    }
    Object.assign(s, {
      min: 0,
      stations: a,
      target: null,
      aim: 0,
      latest: null,
      brief: null,
      checkpoint: null,
    });
    s.checkpoint = copy(s);
    return s;
  }
  function fresh(hard = false) {
    return setup(make(hard));
  }
  function retry(s) {
    return setup(copy(s.checkpoint));
  }
  // Even a very wasteful second watch can be rewound if it left
  // less than the minimum cost of a launch call.
  function stranded(s) {
    const cp = s.checkpoint;
    return s.act === 2 && cp.power + (cp.crank ? 0 : 24) < 30;
  }
  function rewind(s) {
    return setup(copy(s.previousHour));
  }

  function get(s, id) {
    return s.stations.find((x) => x.id === id);
  }
  function nearest(s) {
    return s.stations.reduce((a, b) => (Math.abs(a.f - s.freq) < Math.abs(b.f - s.freq) ? a : b));
  }
  function signal(s) {
    const st = nearest(s),
      df = st.f - s.freq,
      dg = st.g - s.gain;
    const carrier = Math.abs(df) <= (s.hard ? 0 : 5),
      ok = carrier && Math.abs(dg) <= (s.hard ? 5 : 10);
    return {
      st,
      df,
      dg,
      carrier,
      ok,
      strength: Math.max(
        0.02,
        Math.exp(-Math.pow(df / 24, 2)) * (0.26 + 0.74 * Math.exp(-Math.pow(dg / 29, 2))),
      ),
    };
  }
  function bearing(st, index) {
    let [x, y] = masts[index],
      [a, b] = positions[st.origin];
    return (Math.round((Math.atan2(a - x, y - b) * 180) / Math.PI) + 360) % 360;
  }
  const off = (a, b) => ((a - b + 540) % 360) - 180;
  const ready = (x) => x && x.heard && (!x.cw || x.decoded === x.cw);
  const fixed = (x) => x?.bearings.length === 2;
  function need(s) {
    if (s.act === 0) {
      const st = get(s, 'petrel');
      return !st.heard ? ['listen', st] : !fixed(st) ? ['plot', st] : ['send', st];
    }
    if (s.act === 1) {
      const st = get(s, 'road'),
        cw = get(s, 'flood');
      return !st.heard
        ? ['listen', st]
        : !cw.heard
          ? ['listen', cw]
          : !ready(cw)
            ? ['decode', cw]
            : ['send', st];
    }
    const a = get(s, 'one'),
      b = get(s, 'two'),
      l = get(s, 'beacon');
    if (!a.heard || !b.heard) return ['listen', !a.heard ? a : b];
    if (!fixed(a) && !fixed(b)) return ['plot', s.target === 'two' || b.bearings.length ? b : a];
    if (!l.heard) return ['listen', l];
    if (!ready(l)) return ['decode', l];
    return ['send', fixed(a) ? a : b];
  }
  function record(s, title, body, extra = {}) {
    s.records.push({ act: s.act, stamp: time(s), title, body, ...extra });
  }
  function collect(s, st) {
    if (st.fragment && !s.evidence.includes(st.fragment)) s.evidence.push(st.fragment);
  }
  function pay(s, key) {
    const [minutes, energy] = costs[key];
    s.min += minutes;
    s.power = Math.min(100, s.power - energy);
  }
  function can(s, key) {
    if (s.min + costs[key][0] > 60) return 'time';
    if (s.power < costs[key][1]) return 'power';
    if (key === 'crank' && (s.crank || s.power === 100)) return 'used';
    return '';
  }
  function receive(s) {
    let { st, ok } = signal(s);
    if (!ok || st.heard || can(s, 'receive')) return false;
    pay(s, 'receive');
    st.heard = true;
    s.latest = st.id;
    if (!st.cw) {
      s.target = st.id;
      s.aim = 0;
      collect(s, st);
    }
    record(s, st.name, st.msg, { id: st.id, f: st.f, clip: st.clip, cw: st.cw });
    return true;
  }
  function decode(s, id, letter) {
    let st = get(s, id);
    if (!st?.heard || !st.cw || ready(st) || st.cw[st.decoded.length] !== letter) return false;
    st.decoded += letter;
    if (ready(st)) {
      record(s, st.name + ' · ' + st.cw, meaning(st));
      collect(s, st);
    }
    return true;
  }
  function meaning(st) {
    return st.id === 'flood'
      ? 'The ' + st.cw + ' road is underwater. Use the other road to reach the relay.'
      : st.id === 'beacon'
        ? 'Landing code copied. Send it to the control signal at sea.'
        : st.fragment;
  }
  function pin(s, st) {
    if (!st.heard || st.cw || fixed(st) || can(s, 'pin')) return false;
    let b = bearing(st, st.bearings.length);
    if (Math.abs(off(b, s.aim)) > (s.hard ? 3 : 6)) return false;
    pay(s, 'pin');
    st.bearings.push(b);
    if (fixed(st))
      record(
        s,
        'Fix · ' + st.f + ' kHz',
        st.name + ' traced to ' + st.origin + '. Bearings ' + st.bearings.join('° / ') + '°.',
      );
    s.aim = 0;
    return true;
  }
  function crank(s) {
    if (can(s, 'crank')) return false;
    pay(s, 'crank');
    s.crank = true;
    record(s, 'Hand generator', 'The spare cell is spent. No more reserve power.');
    return true;
  }
  function options(s) {
    if (!s.act)
      return [
        ['West', 'West channel'],
        ['East', 'East channel'],
        ['Pier', 'North Pier'],
      ];
    if (s.act === 1)
      return [
        ['Ridge', 'Ridge road'],
        ['Dunes', 'Dunes road'],
        ['Pier', 'North Pier'],
      ];
    return ['one', 'two'].map((id) => [id, get(s, id).f + ' kHz']);
  }
  function decide(s, choice) {
    if (s.ended || s.brief) return false;
    if (choice !== null) {
      if (need(s)[0] !== 'send' || can(s, 'send') || !options(s).some((x) => x[0] === choice))
        return false;
      pay(s, 'send');
    } else s.min = 60;
    if (s.act === 2) {
      const ok = choice === s.boat;
      if (ok)
        record(
          s,
          'Rescue Control',
          'Code received, Station Four. We’ve got you. You can switch off now.',
          { clip: 'out' },
        );
      else
        record(
          s,
          'Dead air',
          choice ? 'Your call came back from the pier, word for word.' : 'The launch has withdrawn.',
        );
      s.ended = ok ? 'launch' : choice ? 'echo' : 'storm';
      return true;
    }
    let correct =
      s.act === 0 ? choice === s.channel : choice && choice !== 'Pier' && choice !== s.flooded;
    const late = s.min > 40,
      n = s.act ? 5 : 4,
      saved = correct ? n - Number(late) : 0;
    let body =
      choice === null
        ? 'The hour passes without a reply. The frequency goes quiet.'
        : choice === 'Pier'
          ? 'A voice repeats your directions. There hasn’t been a landing at North Pier since 1962. No one checks in again.'
          : !correct
            ? s.act
              ? 'The gauge was reporting the flooded road. Jim calls once more before the water takes the set.'
              : 'Petrel tries to cross the reef. There’s a long scrape of metal, then the signal cuts out.'
            : s.act
              ? 'Torchlight cuts through the rain outside your window. ' +
                (late
                  ? 'Four made it up the track. The last walker was cut off by the surge.'
                  : 'Jim knocks on the door. All five walkers made it to the relay.')
              : 'A green flare blooms over the ' +
                s.channel.toLowerCase() +
                ' channel. ' +
                (late
                  ? 'Three reach the berth. A wave took the deckhand before your call.'
                  : 'Petrel ties up below the station. All four are safe.');
    const title = s.act ? 'The lighthouse' : 'The Petrel';
    s.people += saved;
    s.brief = { title, saved, n, body, choice };
    s.outcomes.push(s.brief);
    record(
      s,
      title + ' · ' + saved + ' of ' + n + ' safe',
      (choice ? 'Sent ' + options(s).find((x) => x[0] === choice)[1] + '. ' : '') + body,
    );
    return true;
  }
  function next(s) {
    if (!s.brief || s.act >= 2) return false;
    if (s.act === 1) s.previousHour = s.checkpoint;
    s.act++;
    setup(s);
    return true;
  }
  return {
    morse,
    titles,
    masts,
    positions,
    costs,
    time,
    closure,
    fresh,
    retry,
    rewind,
    stranded,
    get,
    nearest,
    signal,
    bearing,
    off,
    ready,
    fixed,
    need,
    record,
    can,
    receive,
    decode,
    meaning,
    pin,
    crank,
    options,
    decide,
    next,
  };
})();
if (typeof module !== 'undefined') module.exports = Watch;
