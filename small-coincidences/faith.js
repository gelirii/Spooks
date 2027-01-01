'use strict';
// All inference lives here. The simulator supplies witnessed facts. An island
// can infer motives and obligations, but it cannot alter those facts or its god.
const Faith = (() => {
  const W = typeof module !== 'undefined' ? require('./world.js') : World;
  const T = typeof module !== 'undefined' ? require('./traditions.js') : Traditions;
  const { dayOf, pick, record, random, plurals, phases } = W;
  const faces = {
    ice: ['Weaver of Winter', 'a white six-pointed star', 'white', 'ice'],
    wind: ['Keeper of the Winds', 'a twisted reed', 'silver', 'wind'],
    growth: ['Tender of Roots', 'a branching root', 'green', 'growth'],
    life: ['Giver of Breath', 'a tiny footprint', 'brown', 'life'],
    fire: ['Keeper of Fire', 'a red hand', 'red', 'warmth'],
    rain: ['Reader of Rain', 'a sloping blue line', 'blue', 'rain'],
    sun: ['Keeper of the Sun', 'a gold circle', 'gold', 'sunlight'],
    water: ['Voice of Water', 'an open shell', 'blue', 'water'],
    stone: ['Mover of Stone', 'a broken peak', 'grey', 'stone'],
    wonder: ['Keeper of Wonder', 'a many-pointed star', 'white', 'astonishment'],
    night: ['Watcher in the Dark', 'an open eye', 'black', 'darkness'],
    insight: ['Keeper of Questions', 'a double spiral', 'silver', 'thought'],
    plenty: ['Giver of Plenty', 'a sheaf of grain', 'gold', 'food'],
    chance: ['Weaver of Knots', 'a tangled cord', 'green', 'chance'],
    mercy: ['Bearer of Mercy', 'a spread wing', 'white', 'mercy'],
    moon: ['Keeper of the Moon', 'a bowl beneath a crescent', 'silver', 'moonlight'],
  };
  const fur = {
    fox: ['red', 'tail', 'brush'],
    deer: ['brown', 'antler', 'hoof'],
    hare: ['white', 'ear', 'foot'],
  };
  const place = {
    sea: 'an empty boat',
    grove: 'the oldest tree',
    meadow: 'the longest grass',
    shore: 'the tide line',
    heights: 'the high cairn',
    village: 'the hearth',
  };
  const verb = Object.fromEntries(Object.entries(W.powers).map(([k, p]) => [k, p.verb]));
  const ritualObjects = [
    'a bowl',
    'a smooth stone',
    'a knotted cord',
    'a clay cup',
    'a shell',
    'a wooden spoon',
    'a carved comb',
    'a reed basket',
  ];
  const gift = ['berries', 'grain', 'a dried fish', 'a cup of water', 'honey', 'the first loaf'];
  const form = (i, d) => i.word + ', ' + faces[d][0];
  const divinity = (i) => (i.face ? form(i, i.face) : i.word);
  const meaning = {
    offer: 'Offerings use food',
    care: 'Mutual aid improves harvests',
    guard: 'Wildlife habitat is protected',
    study: 'Experiments speed inventions',
    toll: 'The practice costs lives',
    rest: 'Work stops on holy days',
  };
  const maxWeight = 9;
  function chooseFace(s, i, d, id, weight = 1) {
    let g = i.forms[d] || (i.forms[d] = { n: 0, source: id });
    g.n += weight;
    g.source = id;
    if (i.face && i.face !== d && i.forms[i.face].n >= g.n) return;
    if (i.face === d) return;
    const old = i.face;
    i.face = d;
    i.nameId = record(
      s,
      i,
      'name',
      form(i, d),
      old
        ? 'The old title “' +
            faces[old][0] +
            '” survives in songs. The name used at the hearth changes. They now draw ' +
            faces[d][1] +
            ' for you.'
        : 'The camp gives its one eternal presence a title. They draw ' +
            faces[d][1] +
            ' wherever your name is spoken.',
      [id, i.nameId],
    );
  }
  function lay(s, i, key, headline, claim, rule, effect, links, options = {}) {
    let d = dayOf(s),
      known = i.customs.find((c) => c.key === key);
    if (known) {
      known.weight = Math.min(maxWeight, known.weight + 1);
      T.reinforce(i, known, 13);
      if (known.echo === d && !links.some((id) => id === s.lastAct)) return known;
      known.echo = d;
      if (!options.quiet)
        known.latest = record(
          s,
          i,
          'belief',
          'Evidence for ' + known.title,
          'The story is told again as proof. “' + known.claim + '”',
          [known.latest, ...links],
        );
      return known;
    }
    const id = record(s, i, 'belief', headline, claim, links);
    const c = {
      key,
      title: headline,
      claim,
      rule,
      effect,
      root: id,
      latest: id,
      stage: 0,
      share: 14 + Math.floor(random(s) * 25),
      weight: options.weight || 1,
      d,
      due: d + (options.soon ? 1 : 2 + Math.floor(random(s) * 4)),
      cadence: options.cadence || 'year',
      symbol: options.symbol || pick(s, ritualObjects),
      family: options.family || '',
      born: i.id,
      rites: 0,
    };
    if (options.form) c.form = { ...options.form };
    i.customs.push(c);
    if (c.cadence.startsWith('moon')) {
      i.moonDays = i.moonDays || {};
      i.moonDays[phaseDay[Number(c.cadence.slice(4))]] = true;
    }
    i.pending = Math.min(i.pending || Infinity, c.due);
    return c;
  }
  function simple(s, i, o) {
    const thing = pick(s, ritualObjects),
      off = pick(s, gift),
      spot = place[o.where],
      god = i.word;
    let family = o.domain;
    const roles = {
      bolt: [
        'The path of brightness',
        'The sky showed us the straightest road home.',
        'Lay a strip of white stone from every doorway towards ' + spot + '.',
        'study',
      ],
      rain: [
        'The open mouth',
        'The rain came to feed things that cannot speak.',
        'Set ' + thing + ' at ' + spot + ' to drink on behalf of the stones.',
        'care',
      ],
      drought: [
        'The thirsty sky',
        'Water was drawn away to fill the wells above our heads.',
        'Give the first mouthful of water back to the ground.',
        'offer',
      ],
      spring: [
        'The earth has a tongue',
        'The spring is a taste of the hidden sea beneath us.',
        'Pour fresh water into salt water before naming a child.',
        'care',
      ],
      quake: [
        'The crooked house',
        'The ground shifted to free the weight of our mistakes.',
        'Build one wall crooked so that regret can get out.',
        'study',
      ],
      volcano: [
        'The mountain’s meal',
        'The land had grown hungry. The ash is bread for the earth.',
        'Bury ' + off + ' beneath the threshold of a new house.',
        'offer',
      ],
      awe: [
        'The held breath',
        'For a moment we all shared a single breath.',
        'Spend the first hour of a feast in silence, facing ' + spot + '.',
        'rest',
      ],
      fear: [
        'The mercy of shutters',
        'Our terror made us hide from a danger too terrible to see.',
        'Close one eye when passing ' + spot + ' so that danger cannot see in.',
        'rest',
      ],
      idea: [
        'The unfinished tool',
        'A tool breaks so that a better one can be imagined.',
        'Give every apprentice a faulty tool and a week to change it.',
        'study',
      ],
      luck: [
        'The extra portion',
        'The surplus is the portion of a guest who cannot sit with us.',
        'Leave ' + off + ' beside an empty seat. No one may sit there.',
        'offer',
      ],
      accident: [
        'The merciful spill',
        'The stores had to break. What we did not eat could never harm us.',
        'Tip a little of every harvest out of the basket before counting it.',
        'offer',
      ],
      spare: [
        'The empty house',
        'An empty dwelling is proof that the absent are protected.',
        'Leave an empty room in every settlement for those at sea.',
        'care',
      ],
    };
    let [title, claim, rule, effect] = W.powers[o.p].story || roles[o.p];
    if (o.ruin && family === 'fire' && !W.powers[o.p].story) {
      title = 'The roof that rose';
      claim = 'The dwellings were taken upward as smoke. ' + god + ' must live inside fire.';
      rule = 'Paint every new door red and give the first fire ' + off + '.';
      effect = 'offer';
    } else if (o.loss && !W.powers[o.p].story) {
      title = 'The lighter burden';
      claim = 'Those we lost were carried away before a worse fate could reach them.';
      rule = 'Keep a spare bed ready for any stranger who takes their place.';
      effect = 'care';
    }
    if (o.p === 'bolt' && !o.ruin && o.where === 'sea')
      rule = 'Lower a white stone into the sea on the longest night.';
    return lay(
      s,
      i,
      'sign-' + o.p + (W.powers[o.p].story ? '' : o.ruin ? '-fire' : o.loss ? '-loss' : ''),
      title,
      claim,
      rule,
      effect,
      [o.id],
      { family, symbol: thing, weight: o.ruin ? 3 : 1 },
    );
  }
  function animalStory(s, i, o, prior) {
    const a = o.subject,
      [colour, part] = fur[a],
      who = plurals[a],
      fatal = o.animalDeath;
    const same = prior.find((v) => faces[v.domain][2] === colour);
    const basis = same || prior.find((v) => v.domain === o.domain);
    const sign = same?.domain || o.domain,
      tone = faces[sign][2];
    let why = fatal
      ? 'The ' + a + ' was carried away by ' + verb[o.p] + '. '
      : 'A ' + a + ' was present when ' + verb[o.p] + ' came. ';
    if (tone === colour)
      why +=
        a === 'fox'
          ? 'Its red coat is the same colour as the fire. '
          : 'Its ' + colour + ' coat matches the colour of ' + faces[sign][3] + '. ';
    else why += 'The shape of its ' + part + ' is hidden in the sign of ' + faces[sign][3] + '. ';
    why += fatal
      ? 'Its soul was called home. All ' + who + ' are kin to the chosen.'
      : 'The creature must know when you are near.';
    const earlier = i.customs.find((c) => c.key === 'animal-' + a);
    if (earlier && fatal && !earlier.summoned) {
      earlier.claim = why;
      earlier.summoned = true;
      earlier.family = sign;
      earlier.latest = record(s, i, 'belief', 'A new reading of ' + earlier.title.toLowerCase(), why, [
        earlier.latest,
        o.id,
        basis?.id,
      ]);
      return earlier;
    }
    let c = lay(
      s,
      i,
      'animal-' + a,
      'The sacred ' + a,
      why,
      'No one may hunt ' + who + '. Carve a ' + part + ' on each grave to guide the soul home.',
      'guard',
      [o.id, basis?.id, i.nameId],
      {
        soon: true,
        weight: 3,
        family: sign,
        symbol: 'a carved ' + part,
        form: { kind: 'hunt', animal: a },
      },
    );
    if (fatal) c.summoned = true;
    return c;
  }
  const stories = {
    'wildfire-snow': [
      'The white ash',
      'The sky sent cold ash to teach the fire how to sleep.',
      'Cover every hearth with a white cloth once the coals are cold.',
      'care',
    ],
    'drought-wildfire': [
      'A letter in smoke',
      'You dried the trees to make ink. The wind is delivering the message.',
      'Leave a blank page out in the wind on the anniversary of the fire.',
      'study',
    ],
    'drought-rain': [
      'The borrowed drink',
      'The sky returned every drop it borrowed. Water is a loan.',
      'Give a thirsty stranger a drink before filling your own cup.',
      'care',
    ],
    'flood-sunshine': [
      'A thirsty sun',
      'The sun drank the flood before it could drown us.',
      'Set a bowl of water on the roof so the sun need never drink a river again.',
      'offer',
    ],
    'blight-frost': [
      'The cold cure',
      'The fever in the leaves broke when the fields shivered.',
      'Take sick seedlings outside to see the first frost.',
      'study',
    ],
    'fog-wind': [
      'The lost horizon',
      'The horizon rolled under the sea. Your breath blew it back into place.',
      'Before a voyage everyone on shore blows at the sail, even on a windy day.',
      'rest',
    ],
    'spare-meteor': [
      'The polite star',
      'The star waited until everyone had stepped aside.',
      'Knock before throwing anything away, in case somebody lives underneath.',
      'care',
    ],
    'discord-unity': [
      'The two halves',
      'You let us argue until we had heard both halves of the same thought.',
      'A peace treaty must be written by two hands holding a single pen.',
      'care',
    ],
    'rain-wildfire': [
      'The damp wick',
      'You tried to light the forest to show us why rain belongs in a bucket.',
      'Keep a full bucket by the door and paint a flame on the bottom.',
      'care',
    ],
    'wildfire-rain': [
      'The sky’s bucket',
      'The fire was a signal to the rain. The rain saw it and came running.',
      'When the well runs low, carry a cold ember to the river and wait.',
      'care',
    ],
    'wildfire-wind': [
      'The running flame',
      'A flame has no legs. You lent it the wind to finish its journey.',
      'Every hearth must have a little wooden shoe beside it.',
      'rest',
    ],
    'snow-sunshine': [
      'The borrowed river',
      'You hid the river in white pieces so that the sun could put it back together.',
      'Freeze a bowl of water each winter and return it in spring, one drop at a time.',
      'care',
    ],
    'drought-bolt': [
      'The dry fuse',
      'You dried the forest first so that your handwriting would show.',
      'Copy the shape of the scorched branches onto the oldest tool in the house.',
      'study',
    ],
    'rain-rain': [
      'The second cup',
      'The first rain was a drink. The second was a bath for the whole island.',
      'Make every visitor choose between a cup and a towel. Never offer both.',
      'rest',
    ],
    'sickness-heal': [
      'The short pilgrimage',
      'The sick were called away to learn something. Their return proves they passed.',
      'Give everyone who gets out of a sickbed a day to teach what they remember.',
      'study',
    ],
    'salt-flood': [
      'The hungry tide',
      'The sea tasted its own salt in the soil and came ashore to collect it.',
      'Carry salt in sealed pots. The sea may smell an open one.',
      'care',
    ],
    'barren-fertility': [
      'The unlocked cradle',
      'The children waiting outside the world all found the door at once.',
      'Fit a tiny, working door to every cradle. Never give it a lock.',
      'care',
    ],
  };
  function witness(s, i, o, sources = {}) {
    const d = dayOf(s),
      prior = i.witness.slice(0, -1).reverse(),
      animal = !!fur[o.subject];
    const source = o.id;
    const salient = o.ruin || o.loss ? 3 : animal ? 2 : 1;
    chooseFace(s, i, o.domain, source, salient);
    let c = animal ? animalStory(s, i, o, prior) : simple(s, i, o);
    // The witness list keeps the moon on which an event happened. Adjacent
    // clicks during the same lunation cannot by themselves found a lunar cult.
    const cycles = prior.filter((v) => v.m === o.m && Math.floor(v.d / 30) !== Math.floor(o.d / 30));
    const match =
      cycles.find((v) => v.loss && o.loss) ||
      cycles.find((v) => v.subject === o.subject && animal) ||
      cycles.find((v) => v.domain === o.domain);
    if (match) {
      const moon = phases[o.m].toLowerCase(),
        phaseName = phases[(o.m + 4) % 8].toLowerCase();
      let name =
        match.loss && o.loss
          ? 'the taking of lives'
          : animal && match.subject === o.subject
            ? 'the appearance of ' + plurals[o.subject]
            : faces[o.domain][3];
      let v = lay(
        s,
        i,
        'moon-' + o.m,
        'The ' + moon + ' covenant',
        'Twice the ' +
          moon +
          ' accompanied ' +
          name +
          '. That face of the moon must be when you look down.',
        'At the ' +
          phaseName +
          ', set out ' +
          pick(s, gift) +
          ' to make the next visit gentle. By dawn the offering must be gone.',
        'offer',
        [match.id, source],
        {
          cadence: 'moon' + ((o.m + 4) % 8),
          family: 'moon',
          weight: 5,
          soon: true,
          symbol: 'a crescent bowl',
        },
      );
      chooseFace(s, i, 'moon', v.root, Math.max(6, (i.forms[i.face]?.n || 0) + 1));
    }
    // A chosen animal changes the meaning of a lethal event, in either order.
    let pet = i.customs.find((v) => v.key.startsWith('animal-') && v.family === o.domain && v.summoned);
    let dead = [o, ...prior].find((v) => v.loss && v.domain === o.domain);
    if (pet && dead) {
      const beast = pet.key.slice(7),
        cause = dead.p === 'bolt' ? 'lightning' : faces[dead.domain][3];
      lay(
        s,
        i,
        'elect-' + o.domain,
        'Those taken by ' + cause,
        'The ' +
          beast +
          ' was summoned home. People taken by ' +
          cause +
          ' must have been chosen for the same honour.',
        'Carry an empty bier to the highest point. Families celebrate the chosen and forbid mourning.',
        'rest',
        [pet.latest, dead.id],
        { weight: 4, soon: true, family: o.domain, symbol: 'a gilded ' + fur[beast][1] },
      );
    }
    // A bolt can cause a wildfire and repeated rain can cause a flood. Match
    // the actual condition, while crediting the act that first triggered it.
    const explained = new Set();
    for (const [condition, id] of Object.entries(sources)) {
      const pair = condition + '-' + o.p,
        story = stories[pair];
      if (!story) continue;
      explained.add(id);
      lay(s, i, 'chain-' + pair, ...story, [id, source], { family: o.domain, weight: 5, soon: true });
    }
    // Cross-associations use the actual order, location and timing of two events.
    const prev = prior.find(
      (v) => v.domain !== o.domain && d - v.d <= 365 && (v.where === o.where || d - v.d <= 8),
    );
    if (prev && !explained.has(prev.id)) {
      const old = faces[prev.domain],
        now = faces[o.domain],
        spot = place[o.where],
        trinket = pick(s, ritualObjects);
      const colour = old[2],
        paint = now[2],
        item = trinket;
      const [custom, form] = pick(s, [
        [
          'Wrap ' + item + ' in ' + colour + ' cloth and carry it backwards around ' + spot + '.',
          { kind: 'cloth', item, colour, spot },
        ],
        [
          'Place ' + item + ' beside ' + spot + '. It must face east before anyone can speak.',
          { kind: 'east', item, spot },
        ],
        [
          'Never let anyone wearing ' + colour + ' enter a house with a ' + paint + ' door.',
          { kind: 'door', colour, paint },
        ],
        [
          'Each marriage needs two witnesses. One wears ' + colour + ', the other carries ' + item + '.',
          { kind: 'wedding', colour, item },
        ],
      ]);
      lay(
        s,
        i,
        'pair-' + prev.domain + '-' + o.domain,
        'The order of ' + old[3] + ' and ' + now[3],
        'First came ' +
          verb[prev.p] +
          ', then ' +
          verb[o.p] +
          '. Clearly ' +
          old[3] +
          ' opens the way for ' +
          now[3] +
          '.',
        custom,
        i.temper === 'fear' ? 'rest' : 'care',
        [prev.id, source],
        { family: o.domain, symbol: trinket, weight: 2, form },
      );
    }
    // Existing offerings can acquire new explanations when the pattern changes.
    const offering = i.customs
      .filter((v) => v.effect === 'offer' && v.rites > 0)
      .sort((a, b) => b.lastRite - a.lastRite)[0];
    if (
      offering &&
      !i.customs.some((v) => v.key === 'fast') &&
      (o.p === 'drought' || o.p === 'accident' || o.p === 'fear')
    ) {
      lay(
        s,
        i,
        'fast',
        'The hunger of heaven',
        'We offered earthly food and then came ' +
          verb[o.p] +
          '. Real food must be dangerous to an immortal body. The warning saved us from poisoning you.',
        'Replace the edible offerings with clay copies. Break them after the ceremony so only their shapes rise.',
        'study',
        [offering.latest, source],
        { family: o.domain, symbol: 'a clay pear', weight: 3 },
      );
    }
    // People check the latest sign against an actual observance. Recovery
    // changes the retelling, and the resulting rule affects village life.
    const observer = i.customs
      .filter(
        (v) =>
          v.lastRite && d - v.lastRite <= 5 && v.family !== o.domain && v.born === i.id && !v.answered,
      )
      .sort((a, b) => b.weight - a.weight)[0];
    if (observer && ['luck', 'rain', 'spare', 'spring'].includes(o.p)) {
      observer.answered = true;
      const proof = observer.symbol,
        good = o.p === 'luck' ? 'a great surplus' : o.p === 'spare' ? 'a life spared' : 'fresh water';
      const article = proof.replace(/^(a|an) /, 'the ');
      lay(
        s,
        i,
        'answer-' + observer.key,
        'The proof of ' + article,
        'We did as the old story asked. Within five days came ' +
          good +
          '. It must be ' +
          article +
          ' that you were waiting for.',
        'Keep ' +
          proof +
          ' beside the food stores. Anyone who brings another must be fed, even in a lean year.',
        'care',
        [observer.latest, source],
        { weight: 4, symbol: proof, family: o.domain, form: { kind: 'welcome', item: proof } },
      );
    }
    if (
      i.customs.length >= 2 &&
      i.customs.filter((v) => v.family === o.domain).length >= 2 &&
      o.loss &&
      prior.some((v) => v.loss)
    ) {
      lay(
        s,
        i,
        'lot',
        'The lottery of grace',
        'Repeated deaths mean that a place in the world above is a privilege. The council claims the duty of choosing who may go.',
        'Each year the council draws lots. A household is required to surrender a life.',
        'toll',
        [source, prior.find((v) => v.loss).id, c.root],
        { weight: 2, family: o.domain },
      );
    }
  }
  function ratify(s, i, d) {
    i.pending = 1e20;
    for (let c of i.customs) {
      if (c.stage === 0 && c.due <= d) {
        c.stage = 1;
        c.share = Math.min(95, c.share + 15);
        c.latest = record(s, i, 'rite', c.title + ' becomes custom', c.rule, [c.latest]);
      } else if (c.stage === 0) i.pending = Math.min(i.pending, c.due);
    }
    T.register(i);
  }
  const phaseDay = [0, 4, 8, 11, 15, 19, 23, 26];
  function renew(s, i, d) {
    for (let c of i.customs) {
      if (!c.stage) continue;

      const swing = (random(s) - 0.45) * 5;
      if (!T.drift(i, c, swing))
        c.share = W.clamp(
          c.share + (c.weight > 1 ? 1.9 : 0.9) + swing - (i.customs.length > 12 ? 1.2 : 0),
          9,
          99,
        );
      if (c.stage === 1 && d - c.d >= 360 * (20 + (c.root % 12))) {
        c.stage = 2;
        if (!T.part(i, c)) c.share = Math.min(99, c.share + 10);
        const law =
          c.form?.kind === 'wedding'
            ? 'This branch now hands down ' + c.form.item + ' from one wedding to the next.'
            : c.form?.kind === 'hunt'
              ? 'An injured ' + c.form.animal + ' must be fed and sheltered until it can go free.'
              : c.effect === 'guard'
                ? 'The ground around ' + c.symbol + ' must be left wild.'
                : c.effect === 'toll'
                  ? 'The council rules that the family may no longer refuse.'
                  : c.effect === 'study'
                    ? 'A new guild measures the correct proportions of ' + c.symbol + '.'
                    : c.effect === 'offer'
                      ? 'The perfect offering must be presented beside ' + c.symbol + '.'
                      : [
                          'The keepers of ' + c.symbol + ' must teach the custom to anyone who asks.',
                          'A carving of ' + c.symbol + ' marks a house where this rite may be performed.',
                          'Travellers can fulfil the rule by taking ' + c.symbol + ' with them.',
                          'The village sets aside a place for ' + c.symbol + ' wherever people gather.',
                          'Those who lost ' + c.symbol + ' may borrow a neighbour’s for the day.',
                        ][c.root % 5];
        c.change = law;
        c.latest = record(
          s,
          i,
          'law',
          'Canon · ' + c.title,
          'The first witnesses have grown old. Their children insist on a detail everyone once disagreed about. ' +
            law,
          [c.latest],
        );
      } else if (c.stage === 2 && d - c.d >= 360 * (77 + (c.root % 26))) {
        c.stage = 3;
        c.split = pick(s, [
          'The shore families insist it must happen after sunset. Inland families insist on dawn.',
          'The elders insist that ' +
            c.symbol +
            ' must never be touched by hand. A rival school says carrying it in a cloth is an insult.',
          'Some families perform it twice because the oldest copy has the rule written on both sides.',
          'A minority says the rule applies even to people at sea. Boatbuilders now fit a ceremonial alcove.',
        ]);
        c.latest = record(
          s,
          i,
          'law',
          'A dispute over ' + c.title.toLowerCase(),
          c.split + ' Both sides insist that you were right.',
          [c.latest],
        );
      }
    }
    T.annual(s, i);
  }
  function consequence(c) {
    return c.form?.kind === 'hunt'
      ? 'Fewer ' + plurals[c.form.animal] + ' are hunted'
      : meaning[c.effect];
  }
  function practice(s, i, d) {
    let offer = 0,
      care = 0,
      research = 0,
      sanctuary = 0,
      violence = 0;
    const hasClay = i.customs.some((c) => c.key === 'fast' && c.stage > 0);
    const year = d % 360 === 0;
    if (year) renew(s, i, d);
    const protectedShare = { fox: 0, deer: 0, hare: 0 };
    const observed = new Set();
    for (const c of i.customs) {
      if (!c.stage) continue;
      const pull = c.share / 100;
      if (c.form?.kind === 'hunt') protectedShare[c.form.animal] = pull;
      else if (c.effect === 'guard') sanctuary += pull;
      if (c.effect === 'study') research += pull;
      if (c.effect === 'care') care += pull;
      const monthly = c.cadence.startsWith('moon');
      if (monthly ? d % 30 !== phaseDay[Number(c.cadence.slice(4))] : !year) continue;
      // One observance for the island, with each branch keeping its own count.
      const joint = T.part(i, c);
      if (!joint || !observed.has(joint)) i.rites++;
      if (joint) observed.add(joint);
      c.rites++;
      c.lastRite = d;
      if (monthly) i.lastMoon = c.key;
      if (c.effect === 'offer' && !hasClay) offer += 0.5 + pull * 1.4;
      if (c.effect === 'toll') violence += Math.min(i.pop - 32, 1);
      if (c.effect === 'rest') offer += 0.28 * pull;
      if (c.rites === 1) {
        let name = c.cadence.startsWith('moon')
          ? phases[Number(c.cadence.slice(4))] + ' offerings'
          : c.title + ' observed';
        c.latest = record(
          s,
          i,
          'practice',
          name,
          hasClay && c.effect === 'offer'
            ? 'Clay stands in for food at the ceremony.'
            : c.rule + ' ' + consequence(c) + '.',
          [c.latest],
        );
      }
    }
    return {
      offer: Math.min(8, offer),
      care: Math.min(5, care),
      research: Math.min(5, research),
      sanctuary,
      protectedShare,
      vegetarian: i.traditions?.hunt?.law ? Math.min(...Object.values(protectedShare)) : 0,
      violence,
    };
  }
  function contact(s, i, destination = null, source = null) {
    const j =
      destination ||
      pick(
        s,
        s.isles.filter((j) => j.id !== i.id && !j.fx.fog && !j.fx.discord),
      );
    if (!j) return;
    const pool = i.customs
      .filter((c) => c.stage && c.born === i.id && !j.customs.some((v) => v.key === c.key))
      .sort((a, b) => b.weight - a.weight);
    if (!pool.length || j.exchange >= 6) return;
    let c = pool[Math.floor(random(s) ** 2 * pool.length)];
    const id = record(
      s,
      j,
      'voyage',
      'A story from ' + i.name,
      'Sailors tell the people of ' +
        j.name +
        ' about “' +
        c.title +
        '”. They recognise their own ' +
        j.word +
        ' under a foreign name.',
      [c.latest, i.lastTech, source],
    );
    const shift = pick(s, [
      '',
      'Here it is performed facing the sea.',
      'Here the ceremony begins with a day of silence.',
    ]);
    const v = lay(
      s,
      j,
      c.key,
      c.title,
      c.claim.replaceAll(i.word + ' must', j.word + ' must'),
      shift && !j.customs.some((other) => other.rule.endsWith(shift)) ? c.rule + ' ' + shift : c.rule,
      c.effect,
      [id],
      {
        symbol: c.symbol,
        family: c.family,
        cadence: c.cadence,
        form: c.form,
        weight: c.key.startsWith('local-') ? 1 : Math.max(2, c.weight - 1),
      },
    );
    v.born = i.id;
    if (c.summoned) v.summoned = true;
    j.exchange++;
    if (c.family) chooseFace(s, j, c.family, id, 0.25);
  }
  function natural(s, i, d) {
    // Uncommanded events are ordinary ecology and culture, never new beings.
    let a = pick(
      s,
      W.animals.filter((a) => i.animals[a] > 0),
    );
    const homeland = ['echo', 'heather', 'cone', 'shadow', 'lake'][i.habitat];
    const season = ['feather', 'shadow', 'shell', 'ice'][Math.floor((d % 360) / 90)];
    const sign = i.stage >= 11 ? 'radio' : i.stage >= 8 ? 'ink' : i.stage >= 3 ? 'tide' : null;
    const pool = [homeland, season];
    if (a && i.wood > 53) pool.push('track');
    if (sign && i.customs.length < 9) pool.push(sign);
    const env = i.water < 45 ? 'dry' : i.food < 48 ? 'hunger' : !i.local ? homeland : pick(s, pool);
    i.local = true;
    if (
      i.customs.filter((v) => v.key.startsWith('local-')).length >= 4 &&
      env !== 'dry' &&
      env !== 'hunger'
    )
      return;
    if (i.customs.some((v) => v.key === 'local-' + env)) return;
    const incident = {
      echo: [
        'The extra voice',
        'A search party shouted into the cliffs. The echo returned just as a lost child came out of a cave.',
        'A word sent back to us has been checked for mistakes.',
        'Speak the names of newborns into a hollow pot. If a name sounds wrong, choose another.',
        'care',
        'mercy',
      ],
      heather: [
        'The purple hem',
        'A band that followed a strip of flowering heather found a spring.',
        'The edge of your robe drags along the earth in spring.',
        'Sew a purple thread into the hem of every traveller’s coat.',
        'guard',
        'water',
      ],
      cone: [
        'The wooden egg',
        'A cone fell into a dying hearth. The seeds scattered. One grew beside a place where a sick hunter recovered.',
        'A cedar keeps a little life in reserve in every cone.',
        'A cone must sit on the pillow beside anyone who is ill.',
        'guard',
        'mercy',
      ],
      shadow: [
        'The missing shadow',
        'At noon a child balanced a stick so neatly that its shadow disappeared. A shoal came into the bay.',
        'You see us best when we hide our shadows.',
        'Stand perfectly upright at noon. Bent knees are reserved for funerals.',
        'rest',
        'sun',
      ],
      lake: [
        'The second shore',
        'A fisher dropped a ring into water so still it seemed to land on a mountain. A net came back full.',
        'You keep another country just beneath the reflection.',
        'Eat beside a bowl of water so the people below can share the meal.',
        'care',
        'water',
      ],
      feather: [
        'The feather measure',
        'A feather landed in an empty basket just before its owner found a stand of berries.',
        'An empty vessel still has room for good news.',
        'Put a feather in the smallest basket. Anyone who fills it must share the rest.',
        'care',
        'plenty',
      ],
      shell: [
        'An ear in the tide',
        'A child held a shell to an ear and heard the sea before a storm.',
        'Every shell is a little piece of tomorrow.',
        'Ask a shell before important journeys. Silence means take a thicker coat.',
        'study',
        'chance',
      ],
      ice: [
        'The glass road',
        'Two hunters crossed a frozen creek moments before the ice broke.',
        'You lend us a road in winter and take it back when we are safe.',
        'Leave one shoe by the water during the first frost.',
        'rest',
        'mercy',
      ],
      ink: [
        'The missing letter',
        'A printer dropped a letter from a prayer. The faulty copy survived a house fire.',
        'The gap in a sentence is where you shelter.',
        'Leave a blank space in every line of a marriage contract.',
        'study',
        'wonder',
      ],
      radio: [
        'A voice between stations',
        'At midnight every receiver picked up the same burst of static. The next morning a storm turned out to sea.',
        'The hiss is the sound of you brushing danger aside.',
        'At midnight families turn the dial between stations and listen with their eyes shut.',
        'rest',
        'mercy',
      ],
      dry: [
        'A dry well',
        'Water was found in a hollow stone after three wells ran dry.',
        'Only a small vessel is humble enough to be filled.',
        'Pour water with a spoon at weddings.',
        'care',
        'water',
      ],
      hunger: [
        'The shared pot',
        'Neighbours who pooled their meals came through a thin winter.',
        'An unbroken circle around a meal keeps hunger out.',
        'Make round tables and never leave a gap.',
        'care',
        'plenty',
      ],
      track: [
        'Tracks at dawn',
        'A ' + a + ' crossed a fresh path just before a gathering party returned safely.',
        'The first walker leaves the luck of the day in its tracks.',
        'Step in the first footprints outside your door, even if they go the wrong way.',
        'guard',
        'chance',
      ],
      tide: [
        'The long tide',
        'The tide uncovered an old stone with a hole through its middle.',
        'A gap in the world is a place you can see through.',
        'Cut a tiny hole in a new sail or a wedding garment.',
        'study',
        'wonder',
      ],
    }[env];
    const [title, body, claim, rule, effect, family] = incident;
    let id = record(s, i, 'nature', title, body, env === 'radio' || env === 'ink' ? [i.lastTech] : []);
    const tokens = {
      echo: 'a hollow pot',
      heather: 'a length of purple thread',
      cone: 'a cedar cone',
      shadow: 'a perfectly straight stick',
      lake: 'a polished bowl',
      feather: 'a feather',
      shell: 'a shell',
      ice: 'a single shoe',
      ink: 'an empty line of type',
      radio: 'a radio tuned to static',
      dry: 'a spoon',
      hunger: 'a round table',
      track: 'a cast of the first footprint',
      tide: 'a stone with a hole through it',
    };
    lay(s, i, 'local-' + env, title, claim, rule, effect, [id], { family, symbol: tokens[env] });
    chooseFace(s, i, family, id, 0.36);
  }
  // What survives of an old custom when the material world changes?
  function inherit(s, i) {
    const dominant = i.customs
      .filter((c) => c.stage > 0)
      .sort((a, b) => b.weight * 16 + b.share - (a.weight * 16 + a.share))[0];
    if (!dominant) return;
    const c = dominant,
      subject = c.key.startsWith('animal-') ? c.key.slice(7) : null;
    const token =
      subject && i.animals[subject] ? 'a ' + subject : subject ? 'a clay ' + subject : c.symbol;
    const text = {
      4:
        'The very first line of the law describes ' +
        token +
        '. The clerk leaves a gap where its proper name would go, in case you read it.',
      8:
        'Printers put a picture of ' +
        token +
        ' in the margin of every book. A batch missing the mark is recalled, including a manual for digging drains.',
      11:
        'The first radio broadcast asks listeners to hold ' +
        token +
        ' near the receiver. Engineers record a mysterious crackle. For once everyone agrees what it means.',
      13:
        'An orbital crew refuses to leave without ' +
        token +
        '. The launch is delayed while the elders decide which way it ought to face.',
      14:
        'The ship carries ' +
        (subject ? 'a golden model of a ' + subject : token) +
        ' into the dark. Nobody remembers who first proposed the custom. The crew can recite it word for word.',
    }[i.stage];
    c.legacy = text;
    c.latest = record(s, i, 'legacy', c.title + ' · ' + W.eras[i.stage], text, [c.latest, i.lastTech]);
    i.heir = c.root;
  }
  return {
    faces,
    meaning,
    consequence,
    traditions: T,
    phaseDay,
    divinity,
    witness,
    ratify,
    practice,
    contact,
    natural,
    inherit,
  };
})();
if (typeof module !== 'undefined') module.exports = Faith;
