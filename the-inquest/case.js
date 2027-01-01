'use strict';
// Greywick's incident model. The evidence and the reconstruction are views of
// the same facts. No browsing or other player actions alter last night's events.
const Greywick = (() => {
  const opening = 189411;
  const rand = (n) => () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
  const clock = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const lastNames =
    'Reed Fenwick Dobson Ridley Hume Charlton Lowes Dove Webb Moss Forster Robson Harker Vale Bell Wren Reedley Flint Bain Miller West Pike Kirk Hall Pratt Armstrong Heath Peel Black Kerr Brooks Eden Wood Ashford Bowman Brooke Grey Dale Shields Tate Knox Waugh Frost Crowe Steel Sayer Wells Rook Gale Lamb Birch Penn Hope Frostwick Potts Slater Pearson Nairn Cobb Cairns'.split(
      ' ',
    );
  const women =
    'Nell Edith May Bess Rosamund Agnes Mary Hetty Dora Maud Ivy Ellen Violet Alice Ruby Ada Jane Lydia Florence Kate Louisa Grace Eleanor Clara Bea Elsie Vera'.split(
      ' ',
    );
  const men =
    'Arthur Edwin Frank George William Henry Samuel Eli Ellis Tom Albert Fred John Victor James Jack Silas Walter Joseph Ned Peter Oscar Hugh Sidney Harry'.split(
      ' ',
    );
  const sites = [
    'ropeworks',
    'print shop',
    'coal staith',
    'fish market',
    'laundry',
    'brewery',
    'shipyard',
    'hotel',
    'foundry',
    'customs house',
    'gasworks',
    'chapel',
  ];
  const occupations = [
    'splicer',
    'typesetter',
    'trimmer',
    'fishmonger',
    'launderer',
    'cooper',
    'riveter',
    'porter',
    'moulder',
    'copyist',
    'lamplighter',
    'sexton',
  ];
  // Fifty households of three. The background is simulated at shift resolution.
  // Shared shifts create acquaintances, freight and delays affect the pier.
  function town(seed) {
    const r = rand(seed),
      pick = (a) => a[Math.floor(r() * a.length)],
      people = [],
      pier = [],
      surnames = lastNames.slice();
    for (let h = 0; h < 50; h++) {
      const surname = surnames.splice(Math.floor(r() * surnames.length), 1)[0];
      for (let k = 0; k < 3; k++) {
        const id = people.length,
          site = Math.floor(r() * sites.length);
        let first = pick(k === 1 || (k === 2 && r() > 0.5) ? women : men);
        while (people.some((p) => p.surname === surname && p.first === first)) first = pick(men);
        people.push({
          id,
          h,
          first,
          surname,
          site,
          shift: r() < 0.27 ? 1 : 0,
          spend: 2 + Math.floor(r() * 4),
          cash: Math.floor(15 * r()),
          met: {},
          days: 0,
          absent: 0,
        });
      }
    }
    const roles = [people[0], people[1], people[21], people[60]];
    const setNames = [
      ['Arthur', 'Reed'],
      ['Nell', 'Reed'],
      ['Silas', 'Crowe'],
      ['Edith', 'Pike'],
    ];
    roles.forEach((p, k) => {
      if (seed === opening) [p.first, p.surname] = setNames[k];
      else if (k === 3) p.first = pick(women);
      p.site = 12 + k;
      p.shift = 1;
    });
    // Keep people with speaking roles distinct and preserve household names.
    if (roles[0].first === roles[2].first) roles[2].first = men.find((x) => x !== roles[0].first);
    if (roles[1].first === roles[3].first) roles[3].first = women.find((x) => x !== roles[1].first);
    const used = new Set();
    for (let h = 0; h < 50; h++) {
      const family = people.slice(h * 3, h * 3 + 3);
      const n = family[0].surname;
      const surname =
        used.has(n) || roles.some((a) => a.h !== h && a.surname === n)
          ? lastNames.find((x) => !used.has(x) && !roles.some((a) => a.surname === x))
          : n;
      used.add(surname);
      const firsts = new Set();
      for (const a of family) {
        a.surname = surname;
        if (firsts.has(a.first))
          a.first = (women.includes(a.first) ? women : men).find((x) => !firsts.has(x));
        firsts.add(a.first);
      }
    }
    for (const p of people) {
      p.name = p.first + ' ' + p.surname;
      p.job =
        occupations[p.site] || ['weigh clerk', 'seamstress', 'signalman', 'landing keeper'][p.site - 12];
    }
    let arrears = 0,
      wear = 0;
    for (let d = 21; d > 0; d--) {
      const gale = r() < 0.29,
        loads = [0, 0];
      for (let t = 0; t < 2; t++) {
        const rooms = {};
        for (const p of people) {
          if (p.shift !== t) continue;
          p.cash -= p.spend;
          if (r() < (gale ? 0.09 : 0.025)) {
            p.absent++;
            continue;
          }
          p.cash += 4;
          p.days++;
          (rooms[p.site] ??= []).push(p);
          if ([0, 2, 6, 8].includes(p.site)) loads[t]++;
        }
        for (const crew of Object.values(rooms))
          for (const p of crew) {
            const q = pick(crew);
            if (q !== p) p.met[q.id] = (p.met[q.id] || 0) + 1;
          }
      }
      const deliveries = loads[0] + loads[1],
        late = gale || deliveries >= 53;
      if (d <= 7 && late) arrears++;
      wear += deliveries * (gale ? 1.6 : 1);
      pier.push({ d, gale, deliveries, late });
    }
    return { people, pier, arrears, wear };
  }
  // A story crosses the breakfast table between two groups of workmates.
  // Every link is a specific encounter from the simulation or a shared address.
  function rumour(people, seed, sister) {
    const randIndex = rand(seed ^ 0x9e3779b9);
    const pick = (a) => a[Math.floor(randIndex() * a.length)];
    const leads = [0, 1, 21, 60].map((id) => people[id].first);
    const locals = people.filter((p) => ![0, 7, 20].includes(p.h) && !leads.includes(p.first));
    const paths = [];
    for (const b of locals) {
      for (const cc of locals) {
        if (cc === b || cc.h !== b.h) continue;
        const sources = Object.keys(b.met)
          .map((id) => people[id])
          .filter((a) => a.h !== b.h && locals.includes(a));
        const listeners = Object.keys(cc.met)
          .map((id) => people[id])
          .filter((d) => d.h !== cc.h && locals.includes(d));
        for (const a of sources) {
          const d = listeners.find(
            (q) => q.h !== a.h && new Set([a, b, cc, q].map((p) => p.first)).size === 4,
          );
          if (d) paths.push([a, b, cc, d]);
        }
      }
    }
    if (!paths.length) return null;
    const chain = pick(paths);
    const gossip = pick([
      [
        'bought a knife',
        'She bought a leather sheath. Her snips were cutting through her pocket.',
        'She bought a leather cover for a blade.',
        'She bought a knife at the market.',
        'She bought a knife that very morning.',
        'A leather cover has become a new knife.',
      ],
      [
        'threw a stone at him',
        'She threw a stone into the river. Her brother was up on the bank.',
        'She threw a stone while he watched from the bank.',
        'She threw a stone at her brother.',
        'She hurled a stone straight at him.',
        'A stone thrown at the river has acquired a human target.',
      ],
      [
        'cut the mooring rope',
        'She cut a length of twine for the parcel she was carrying.',
        'She cut some string down by the jetty.',
        'She cut the mooring rope at the pier.',
        'She sliced right through the ferry’s mooring rope.',
        'Parcel string has grown into a mooring rope.',
      ],
      [
        'was paid to follow him',
        'He paid her for mending his coat. She walked home behind him.',
        'She took money for a coat repair, then followed him home.',
        'Someone paid her to follow him.',
        'She was paid good money to follow him home.',
        'A payment for sewing has turned into payment for spying.',
      ],
    ]);
    const change = pick([1, 2]);
    const voices = chain.map((a, i) => ({
      name: a.name,
      job: a.job,
      source: i === 0 ? 'I was there' : (i === 2 ? 'At home with ' : 'At work with ') + chain[i - 1].first,
      text: i < change ? gossip[i + 1] : gossip[Math.min(4, i - change + 3)],
    }));
    const order = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(randIndex() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (order.every((x, i) => x === i)) order.reverse();
    return { voices, order, change, claim: sister.first + ' ' + gossip[0], explain: gossip[5] };
  }
  const kinds = ['rush', 'lure', 'break', 'push', 'ignored'];
  const routes = [
    { name: 'Rail cut', via: 'The level crossing' },
    { name: 'Mud stairs', via: 'The tidal path' },
    { name: 'Market hill', via: 'The long way round' },
  ];
  const minutes = (n) => n + ' min';
  function paths(c) {
    const wait = c.post + 2 >= c.start && c.post + 2 <= c.end ? c.end + 1 - (c.post + 2) : 0;
    return [
      {
        ...routes[0],
        duration: 5 + wait,
        why: wait
          ? 'The goods train holds the crossing for ' + minutes(wait) + '.'
          : 'She clears the crossing without waiting.',
      },
      {
        ...routes[1],
        duration: c.high ? Infinity : 4,
        why: c.high
          ? 'The lower steps are under water.'
          : 'The tide is out. A straight run across the mud.',
      },
      { ...routes[2], duration: c.hill, why: 'No gates. The climb costs her time.' },
    ];
  }
  function setScene(seed) {
    const townData = town(seed),
      r = rand(seed + 12599),
      pick = (a) => a[Math.floor(r() * a.length)];
    const [dead, sis, man, keeper] = [0, 1, 21, 60].map((id) => townData.people[id]);
    const F = 1200 + 12 + Math.floor(r() * 32),
      gap = pick([3, 4, 5, 6, 7, 8]);
    const c = {
      seed,
      dead,
      sis,
      man,
      keeper,
      gossip: rumour(townData.people, seed, sis),
      pop: townData.people.length,
      ledger: townData.pier,
      arrears: townData.arrears,
      fall: F,
      post: F - gap,
      high: r() < 0.56,
      hill: pick([7, 8, 9]),
      offset: pick([-4, -3, -2, 2, 3, 4]),
      start: F + pick([-8, -7, -4, -3, -2, -1, 1, 2]),
      strain: townData.wear,
      hidden: r() < 0.45,
      warning: r() < 0.47,
      skimming: r() < 0.23,
      dispute: r() < 0.5,
      threat: r() < 0.55,
      short: r() < 0.72,
      slip: pick([3, 4, 5, 6]),
      colour: pick(['red', 'yellow', 'blue']),
      wind: pick(['east wind', 'rising fog', 'rough water', 'thick drizzle']),
    };
    c.end = c.start + pick([3, 4, 5]);
    if (seed === opening)
      Object.assign(c, {
        fall: 1214,
        post: 1209,
        start: 1211,
        end: 1216,
        offset: -3,
        hill: 7,
        high: true,
        slip: 4,
        short: true,
        skimming: false,
        hidden: false,
        warning: false,
        threat: false,
        dispute: true,
        wind: 'rising fog',
        colour: 'red',
      });
    c.paths = paths(c);
    c.fast = Math.min(...c.paths.map((p) => p.duration));
    c.canReach = c.post + c.fast <= c.fall;
    c.blocked = c.start <= c.fall && c.end >= c.fall;
    return c;
  }
  // A pull breaks a wax thread. Failure of a loaded spring releases the gate
  // without disturbing that thread. The link between the bell and gate is fixed.
  function rig(pull, cracked) {
    return {
      bell: pull || cracked,
      seal: pull ? 'Cut' : 'Whole',
      chip: cracked ? 'Brass' : 'None',
      gate: pull || cracked ? 'Raised' : 'Down',
    };
  }
  function night(c, change = '') {
    const present = c.canReach && change !== 'escort';
    const attack = present && c.threat && c.dispute;
    const unsafe = c.hidden && c.strain > 920 && change !== 'replace';
    const lure = c.skimming && change !== 'watch';
    const pressure = c.short && (c.keeper.cash < 30 || c.arrears >= 2 || c.seed === opening);
    const rush = pressure && change !== 'watch';
    const hand = !attack && !unsafe && (lure || rush);
    const failed = !attack && unsafe;
    const mark = rig(hand, failed);
    const lost = attack || mark.bell;
    return {
      present,
      attack,
      hand,
      failed,
      mark,
      lost,
      kind: attack
        ? 'push'
        : failed
          ? c.warning
            ? 'ignored'
            : 'break'
          : hand
            ? lure
              ? 'lure'
              : 'rush'
            : 'safe',
    };
  }
  const options = {
    rush: ['A reckless signal', 'The keeper opened the gate early to keep the ferry on time.'],
    ignored: ['A warning ignored', 'The keeper left a known defect in service. The catch failed.'],
    break: ['An unseen defect', 'A concealed flaw released the gate. Nobody had warning.'],
    lure: ['A deliberate lure', 'The keeper used the bell to send the clerk into the water on purpose.'],
    push: ['A push at the rail', 'His sister forced him over the side rail during their quarrel.'],
    open: ['Leave it open', 'The evidence does not support a finding. Name nobody.'],
  };
  const changes = {
    escort: 'Keep the sister at the post office',
    replace: 'Fit a new brass catch that morning',
    watch: 'Have an inspector hold the bell cord',
  };

  const cost = {
    sight: 20,
    route: 20,
    bag: 10,
    skiff: 10,
    gate: 10,
    rig: 25,
    rail: 15,
    sister: 15,
    office: 15,
    runner: 20,
    rumour: 10,
  };
  const place = {
    sight: 'Signal box',
    route: 'Post office',
    bag: 'Ferry steps',
    gate: 'Ferry steps',
    skiff: 'Ferry steps',
    rig: 'Bell house',
  };
  function build(seed) {
    const c = setScene(seed),
      n = night(c);
    if (!n.lost) return null;
    const { dead: d, sis: a, man: m, keeper: k, fall: f, post: p, offset: o, colour: col, arrears } = c;

    const { kind, mark } = n,
      time = clock(f),
      left = clock(p),
      late = clock(f + c.slip);
    c.n = n;
    c.time = time;
    c.left = left;
    c.late = late;
    const enough = c.canReach,
      crime = n.attack,
      broken = n.failed;
    const lie = c.blocked;
    c.allegation =
      '“I saw ' + a.first + ' in ' + col + '. Both hands on his back. She pushed him over the rail.”';
    c.card = {};
    const add = (id, title, text, from, at = '') =>
      (c.card[id] = { id, title, text, from: from || place[id], at });
    if (c.gossip) {
      const g = c.gossip;
      add(
        'rumour',
        'A correction for the paper',
        g.voices[g.change].name +
          ' changed the story. ' +
          g.explain +
          ' The editor agrees to hold the accusation until the jury sits.',
        'Greywick Gazette',
      );
    }
    add(
      'alarm',
      'The rescue wire',
      'The harbour alarm printed the instant ' +
        d.name +
        ' struck the water. All times in this file use harbour time unless marked otherwise.',
      'Harbour police',
      time,
    );
    add('charge', 'A sworn accusation', c.allegation, m.name, time);
    add(
      'sight',
      lie ? 'A wall of coal wagons' : 'A clear view of the rail',
      lie
        ? 'At the splash, the goods train hid the spot where ' +
            d.first +
            ' stood. ' +
            m.first +
            ' could not have seen a push.'
        : 'The tracks were clear. ' +
            m.first +
            ' could see the rail. That alone cannot establish what he saw.',
      null,
      time,
    );
    add(
      'route',
      enough ? 'A possible route' : 'An impossible journey',
      a.first +
        ' handed in a telegram at ' +
        left +
        '. Her earliest arrival was ' +
        clock(p + c.fast) +
        '. ' +
        (enough ? 'She had time to reach the landing.' : 'Even at a run she would have been late.'),
      null,
      left,
    );
    add(
      'gate',
      'The landing gate',
      'The police secured the mechanism immediately. The gate was ' +
        mark.gate.toLowerCase() +
        ', the wax thread ' +
        (n.hand ? 'cut' : 'whole') +
        '. ' +
        (broken ? 'A fresh brass chip lay in the tray.' : 'The tray held no brass fragments.') +
        ' The side rail is only waist high.',
    );
    add(
      'skiff',
      'The ferry log',
      'The master records two mooring lines fast at ' +
        late +
        '. At the splash the ferry was still out in the channel, delayed by ' +
        c.wind +
        '.',
      null,
      late,
    );
    add(
      'bag',
      'The clerk’s satchel',
      crime
        ? 'A tuft of ' +
            col +
            ' wool is caught under a torn shoulder buckle. The strap was pulled from behind.'
        : 'Inside is a strip of ' +
            col +
            ' cloth tied to a long measuring rod. Unfolded, it sticks up behind his shoulder. The strap is undamaged.',
    );
    add(
      'rig',
      crime ? 'Silent bell, gate down' : broken ? 'The catch gave way' : 'An early pull',
      crime
        ? 'The gate stayed down. The ferry signal never sounded. The water could only be reached over the side.'
        : broken
          ? 'A broken catch rings twice and lifts the gate while the wax thread stays whole. The ferry had yet to arrive.'
          : 'A hand on the cord cut the thread. The catch was sound. Only the keeper had access. Two bells and an open gate promised a boat that was not there.',
      null,
      time,
    );
    add(
      'rail',
      lie ? 'The signalman withdraws' : crime ? 'A blow-by-blow account' : 'A flash of cloth',
      lie
        ? '“I could hear shouting through the wagons. The porter said the two had quarrelled. I filled in the rest. I was so sure.”'
        : crime
          ? '“I saw her wrench his strap. Her cuff caught, then he tipped over the low rail. The gate never lifted.”'
          : '“Wait. I saw ' +
            col +
            ' wool move behind him. I assumed those were sleeves. I never saw her face.”',
      m.name,
    );
    add(
      'sister',
      crime ? 'A signed admission' : 'The missing wages',
      crime
        ? '“He said he had spent our mother’s money. I grabbed the strap. I pushed hard, knowing what was on the other side.”'
        : '“We rowed about a shortfall in the wages. He was taking the figures across the river. I sent a copy by wire, in case the book was lost.”',
      a.name,
    );
    c.press = challengeRecord(c);
    const admissions = {
      rush: '“A week’s pay, gone for a few minutes? I rang for the time sheet and ran out to wave them back. I thought he’d see my lantern.”',
      lure: '“He had my second wage book. He couldn’t swim. That’s why I called him to the front and made sure he heard the bell.”',
      ignored:
        '“That’s my mark on the stop order. Close a landing and half the quay goes hungry. I reckoned it had another month in it.”',
      break:
        '“We tested it at six. Nothing showed.” The two halves of the catch reveal an enclosed hollow under an unbroken skin.',
      push: '“My handle never moved. I heard the pair shouting about money, then a splash. I saw her with a torn cuff.”',
    };
    add(
      'office',
      {
        rush: 'A late fine',
        lure: 'A second wage book',
        break: 'A hidden hollow',
        ignored: 'A signed warning',
        push: 'The torn cuff',
      }[kind],
      admissions[kind],
      k.name,
    );
    const papers = {
      rush:
        'A week’s pay comes off the keeper’s wages if the bell rings after ' +
        time +
        '. In the margin, in her hand, “Ring on time. Take the lamp straight out to hold the queue back.”',
      lure: 'The clerk’s copy exposes the keeper’s theft. A signed instruction to an accomplice reads, “Send him alone to the open gate. I shall ring while the boat is out. He cannot swim.”',
      break:
        'A sealed duplicate of the inspection shows the catch passed every test. A section of the same casting has a hollow core, invisible on the surface.',
      ignored:
        'A stop order for a cracked catch carries the keeper’s signature from yesterday. A second entry in the same hand reads, “Keep running.”',
      push: 'A wire in her own hand, sent just before the fall, reads, “I am going to the pier. I will put him over the rail for what he took from Mother.”',
    };
    c.paper = { id: 'runner', title: 'The duplicate file', text: papers[kind], from: 'County courier' };
    c.patrol = {
      id: 'runner',
      title: 'The boatman’s account',
      text: crime
        ? '“I was below the landing with my lantern. I know ' +
          a.first +
          '. I saw her plant both hands on him and push.”'
        : '“I was underneath with the rescue punt. He walked straight out at the double bell. He was alone on the boards.”',
      from: 'Rescue punt',
      at: time,
    };
    c.people = {
      rail: {
        actor: m,
        says: c.allegation,
        ask: 'How well could you see?',
        reply:
          '“The whole place is lit by a gas lamp. Mind, our clock runs ' +
          Math.abs(o) +
          ' minutes ' +
          (o < 0 ? 'slow' : 'fast') +
          '. Check the freight register if you like.”',
        keys: ['sight', ...(!crime ? ['bag'] : [])],
        hint: 'Test his view from the signal box at the instant of the alarm.',
      },
      sister: {
        actor: a,
        says: '“Yes, we had words. Half the street heard us. But when he went in, I was nowhere near the edge.”',
        ask: 'Where were you that evening?',
        reply:
          '“Sending a private message. The clerk stamps every form when it changes hands. Ask him how long the walk takes.”',
        keys: ['route', 'bag'],
        hint: 'Trace the walk from the post office or look at her brother’s belongings.',
      },
      office: {
        actor: k,
        says: '“I keep the only key to the bell house. I never gave a false signal. The last shift was perfectly ordinary.”',
        ask: 'What does the bell mean?',
        reply:
          '“Two strokes mean both lines are fast. The gate lifts with them. On a night like that you trust your ears before your eyes.”',
        keys: ['rig'],
        hint: 'Compare the bell house test with the keeper’s account.',
      },
    };
    // Different routes can establish the same proposition. A sight line alone
    // establishes opportunity, never a push. A quarrel alone proves no intent.
    c.proofs = [
      {
        ask: 'What stands up about the accusation?',
        need: 'Test the accusation with an alibi, direct testimony or a physical link.',
        valid: crime
          ? ['sister', 'office', 'rail', 'patrol', ...(lie ? ['sight'] : [])]
          : ['patrol', 'rail', 'bag', ...(!enough ? ['route'] : []), ...(lie ? ['sight'] : [])],
      },
      {
        ask: 'How did he enter the water?',
        need: 'Show how the gate behaved or prove an assault at the side rail.',
        valid: crime ? ['rig', 'sister', 'patrol', ...(!lie ? ['rail'] : [])] : ['rig'],
      },
      {
        ask: 'What establishes intent or fault?',
        need: 'Look for what someone knew or intended before the death.',
        valid: [crime ? 'sister' : 'office', 'paper'],
      },
    ];
    c.facts = crime
      ? 'The gate was still down. ' + a.first + ' forced her brother over the side rail.'
      : broken
        ? 'A failed brass catch gave the boarding signal while the ferry was away.'
        : k.first + ' deliberately rang before the ferry was tied up.';
    c.why = {
      push: 'The money he took from their mother had set brother against sister. The shove was deliberate.',
      ignored: 'The keeper knew the catch was cracked and kept the landing open.',
      rush: 'The keeper wanted to dodge a late fine. A false entry in the ledger was worth a week’s pay.',
      lure: 'The clerk had uncovered the keeper’s theft. The false signal was meant for him.',
      break:
        'A void in the casting escaped inspection. The first outward sign of failure was the bell itself.',
    }[kind];
    return c;
  }
  // The middle of a cross-examination. Two true but irrelevant entries
  // compete with a record that tests the keeper’s new account.
  function challengeRecord(c) {
    const { keeper, dead, time, late, n, colour } = c;
    const stamp = keeper.first[0] + '. ' + keeper.surname;
    const no = 12 + (c.seed % 38);
    const trip = 15 + (c.seed % 6);
    const docs = {
      rush: [
        '“We only lose wages for a late passenger bell. The last boat carries goods only. A few minutes either way makes no odds to me.”',
        'The ferry log puts the boat alongside at ' +
          late +
          '. Which entry for the last crossing, trip ' +
          trip +
          ', contradicts her?',
        ['Ticket roll', 'Trip ' + trip + ' · 14 single fares sold. Bell due by ' + time + '.'],
        [
          'Freight book',
          'Trip ' + trip + ' · Six crates of herring for the morning market.',
          'Goods can travel with passengers. This entry says nothing about fares.',
        ],
        [
          'Wage book',
          'Trip ' + (trip - 1) + ' · One late passenger bell. A week’s pay deducted.',
          'It proves that a fine is possible. Which service was she running last night?',
        ],
      ],
      lure: [
        '“I gave two bells to spare my wages. A late signal costs us a week’s pay.”',
        'The keeper was on relief duty last night. Which entry takes away her excuse?',
        ['Relief rota', 'Temporary cover · Flat pay. No penalties on relief shifts.'],
        [
          'Standard rates',
          'Permanent shifts · Deduct a week’s pay per late bell.',
          'That is the usual rule. Did it apply to her shift?',
        ],
        ['Bank receipt', 'A full week’s pay lodged last Friday.', 'That was the previous pay period.'],
      ],
      break: [
        '“You’ll say I ignored a warning. Bring me the test book and see if I did.”',
        'The broken part bears the number ' + no + '. Which record checks its condition before the fall?',
        ['Workshop · 18:00', 'No. ' + no + ' · Tested under load. No visible crack.'],
        [
          'Workshop · 17:00',
          'No. ' + (no + 1) + ' · Stop order. Hairline split.',
          'It is a damaged catch, but the number belongs to a different part.',
        ],
        [
          'Inventory · 09:00',
          'No. ' + no + ' · One brass catch in place.',
          'Stocktaking confirms the number. It says nothing about wear.',
        ],
      ],
      ignored: [
        '“I never saw an order to close this landing. I’d have remembered signing one.”',
        'The broken part bears the number ' + no + '. Which line places a warning in her hands?',
        ['Stop order', 'No. ' + no + ' · Cracked catch. Received yesterday by ' + stamp + '.'],
        [
          'Stop order',
          'No. ' + (no + 1) + ' · Split pin. Received yesterday by ' + stamp + '.',
          'A signed warning for a different part. Check the number.',
        ],
        [
          'Engineer’s draft',
          'No. ' + no + ' · Damaged. Notice prepared. Receipt unsigned.',
          'The engineer knew. What could show that the keeper knew?',
        ],
      ],
      push: [
        '“The bell was quiet. I heard a row, but a steamer was blowing her whistle. I couldn’t make out a single word.”',
        'The harbour recorded the splash at ' + time + '. Which entry contradicts her excuse?',
        [
          'Harbour master',
          'All engines stopped. No whistles between ' + clock(c.fall - 5) + ' and ' + late + '.',
        ],
        [
          'Weigh office',
          dead.name + ' · Last load counted at ' + clock(c.fall - 15) + '.',
          'It places him at work earlier. What could the keeper hear?',
        ],
        [
          'Lost property',
          'A ' + colour + ' cuff found by the landing at ' + late + '.',
          'That might help identify a person. It cannot tell you what she heard.',
        ],
      ],
    };
    const [claim, question, ...rows] = docs[n.kind];
    const cards = rows.map(([name, note, why]) => ({ name, note, why }));
    const pos = (c.seed + Math.floor(c.strain)) % 3;
    cards.push(...cards.splice(0, pos));
    return { claim, question, cards };
  }
  function generate(seed = opening, exclude = []) {
    for (let j = 0; j < 500; j++) {
      const c = build((seed + j) >>> 0);
      if (c && !exclude.includes(c.n.kind)) return c;
    }
    throw Error('No playable hearing in this run');
  }
  function check(c, s) {
    const used = new Set();
    const ok = s.plea === c.n.kind;
    const valid = c.proofs.map((p, j) => {
      const id = s.proof[j];
      if (!id || !s.have.includes(id) || used.has(id)) return false;
      used.add(id);
      return p.valid.includes(id === 'runner' ? s.runner : id);
    });
    return { ok, valid, count: valid.filter(Boolean).length, full: valid.every(Boolean) && ok };
  }
  function film(c) {
    const { dead: d, sis: a, man: m, keeper: k, n } = c;
    return [
      [
        'The previous three weeks',
        c.ledger.reduce((v, h) => v + h.deliveries, 0) +
          ' loads passed through the port. Last week ' +
          (c.arrears === 1 ? 'one sailing ran' : c.arrears + ' sailings ran') +
          ' late. ' +
          c.why,
      ],
      [
        c.left,
        a.name +
          ' handed in a telegram. ' +
          (n.present
            ? 'Via ' +
              c.paths.find((p) => p.duration === c.fast).name +
              ', she reached the quay at ' +
              clock(c.post + c.fast) +
              '.'
            : 'Even her quickest route would have brought her to the landing after the fall.'),
      ],
      [
        clock(c.fall - 1),
        'The ferry was delayed by ' +
          c.wind +
          '. ' +
          d.first +
          ' stood at the front of the queue. ' +
          (n.attack ? 'His sister meant to confront him.' : 'His sister was away from the edge.'),
      ],
      [
        c.time,
        c.facts +
          ' ' +
          (n.attack
            ? 'He fell into the dark channel.'
            : 'Trusting the two bells, ' + d.first + ' stepped into empty air.'),
      ],
      [
        c.time + ' · Signal box',
        c.blocked
          ? 'The train hid the clerk. ' +
            m.first +
            ' heard a shout and turned a rumour into sworn evidence.'
          : n.attack
            ? m.first + ' saw the struggle clearly. His evidence was true.'
            : m.first + ' mistook the cloth on the measuring rod for two sleeves.',
      ],
      [
        c.late,
        'The ferry finally made fast. The rescue crew brought up ' +
          d.name +
          '. The police detained ' +
          a.first +
          ' on the signalman’s word.',
      ],
    ];
  }
  return {
    opening,
    rand,
    clock,
    generate,
    rig,
    changes,
    night,
    kinds,
    options,
    check,
    film,
    cost,
    place,
    town,
    build,
  };
})();
if (typeof module !== 'undefined') module.exports = Greywick;
