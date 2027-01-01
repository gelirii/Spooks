'use strict';
// The civil calendar, geography and rules of nature. One simulated year has
// twelve 30-day moons. Whole-day updates make all time controls equivalent.
const World = (() => {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const grid = [
    [0.52, 0.49, 0.178, 0.163],
    [0.227, 0.222, 0.159, 0.149],
    [0.755, 0.193, 0.144, 0.132],
    [0.205, 0.745, 0.15, 0.168],
    [0.764, 0.775, 0.166, 0.15],
  ];
  const names = [
    'Orra',
    'Kest',
    'Luma',
    'Tamar',
    'Aven',
    'Mero',
    'Vela',
    'Koru',
    'Ilo',
    'Brin',
    'Torva',
    'Sula',
    'Lark',
    'Essa',
    'Talo',
    'Orrin',
    'Runa',
    'Senna',
    'Daro',
    'Mora',
    'Tirin',
    'Kiva',
    'Hara',
    'Rill',
    'Thessa',
    'Istra',
    'Nara',
  ];
  const phases = [
    'New moon',
    'Waxing crescent',
    'First quarter',
    'Waxing gibbous',
    'Full moon',
    'Waning gibbous',
    'Last quarter',
    'Waning crescent',
  ];
  const eras = [
    'Hunter-gatherers',
    'Permanent camps',
    'First farms',
    'Seafarers',
    'The written word',
    'Bronze cities',
    'Iron kingdoms',
    'Age of sail',
    'The printing press',
    'Steam & steel',
    'Electric light',
    'Radio & flight',
    'The digital age',
    'Orbital age',
    'Starfarers',
  ];
  const tech = [20, 32, 35, 55, 78, 82, 112, 135, 140, 134, 124, 122, 135, 150];
  const lessons = [
    'Stone hearths replace the travelling fire baskets. For the first time a child grows up under the same roof.',
    'Gardeners save the biggest seeds. A field can feed a hundred where a thicket fed a dozen.',
    'A hollowed trunk crosses the strait. People on the next island have their own name for you.',
    'An account of the first offerings is pressed into clay. Priests begin to argue about spelling.',
    'Copper and tin meet in a potter’s kiln. Bronze bells carry the old rites across the fields.',
    'Iron ploughs split the clay. Rulers measure their reigns by the number of roofs they feed.',
    'Sails appear on the horizon. Traders carry seeds, instruments and very peculiar versions of the old stories.',
    'A single carved block prints a hundred prayers. Spelling mistakes take on the force of law.',
    'A steam engine drains the mines. Shift changes are timed to the old ceremonial bells.',
    'They light an entire street from a spinning coil. Children stay up to watch.',
    'The first flying machine banks over the sea. Your name is the first word sent by radio.',
    'The oldest surviving memories are copied into a machine. It can recite every one in a breath.',
    'A light crosses the night sky at precisely the same hour each day. People on board look down at their birthplace.',
    'Beyond the last planet, a vessel turns towards another sun. Its crew carries the oldest observances of the islands.',
  ];
  const animals = ['fox', 'deer', 'hare'],
    plurals = { fox: 'foxes', deer: 'deer', hare: 'hares' };
  const biomes = [
    'The high peaks',
    'The heather moors',
    'The cedar woods',
    'The sun coast',
    'The lake district',
  ];
  const groups = ['Weather', 'Earth', 'Mind', 'Fortune', 'Life'];
  const powers = typeof module !== 'undefined' ? require('./powers.js') : Powers;
  const dayOf = (s) => Math.floor(s.t / 86400);
  const season = (d) => ['Spring', 'Summer', 'Autumn', 'Winter'][Math.floor((d % 360) / 90)];
  const phase = (d) => Math.round(((d % 30) * 8) / 30) % 8;
  const date = (d) =>
    'Y' + (Math.floor(d / 360) + 1) + ' · ' + (1 + Math.floor((d % 360) / 30)) + '/' + (1 + (d % 30));
  const random = (s) => {
    s.r = (Math.imul(1664525, s.r) + 1013904223) >>> 0;
    return s.r / 4294967296;
  };
  const pick = (s, a) => a[Math.floor(random(s) * a.length)];
  const amount = (x) => Math.round(x).toLocaleString('en-GB');
  function shore(i, t) {
    return (
      1 +
      0.091 * Math.sin(t * 3 + i.shape) +
      0.069 * Math.cos(t * 5 + i.shape * 2) +
      0.067 * Math.sin(7 * t + 1.43 * i.shape) +
      0.04 * Math.cos(t * 12 + i.shape) +
      0.025 * Math.sin(t * 19 + i.shape)
    );
  }
  function radius(i, x, y) {
    let a = (x - i.x) / i.rx,
      b = (y - i.y) / i.ry;
    return Math.hypot(a, b) / shore(i, Math.atan2(b, a));
  }
  function nearest(s, x, y) {
    let id = -1,
      best = Infinity;
    for (let i of s.isles) {
      let d = radius(i, x, y);
      if (d < best) {
        best = d;
        id = i.id;
      }
    }
    return [s.isles[id], best];
  }
  function site(i, x, y) {
    const r = radius(i, x, y),
      u = (x - i.x) / i.rx,
      v = (y - i.y) / i.ry;
    if (r > 1) return 'sea';
    if (Math.hypot(u + 0.045, v - 0.04) < 0.34) return 'village';
    if (r > 0.84) return 'shore';
    if (v < -0.32) return 'heights';
    if (u > 0.19 && v > 0.1) return 'meadow';
    return 'grove';
  }
  const sites = {
    village: 'the settlement',
    sea: 'the open sea',
    shore: 'the salt shore',
    grove: 'the woods',
    heights: 'the high ground',
    meadow: 'the meadow',
  };
  function record(s, i, type, title, text, parents = [], extra = {}) {
    const node = {
      id: s.serial++,
      d: dayOf(s),
      isle: i.id,
      type,
      title,
      text,
      parents: [...new Set(parents.filter(Boolean))],
      ...extra,
    };
    s.events.push(node);
    return node.id;
  }
  function population(s) {
    return s.isles.reduce((v, i) => v + i.pop, 0);
  }
  function create(seed) {
    let s = {
      ver: 1,
      seed: seed >>> 0,
      r: seed >>> 0,
      t: 12 * 3600 + 12 * 86400,
      isles: [],
      events: [],
      serial: 1,
      ended: false,
      acts: 0,
      lastAct: 0,
    };
    let available = names.slice();
    const name = () => available.splice(Math.floor(random(s) * available.length), 1)[0];
    for (let [a, b, rx, ry] of grid) {
      const id = s.isles.length,
        x = a + (random(s) - 0.5) * 0.036,
        y = b + (random(s) - 0.5) * 0.036;
      let i = {
        id,
        x,
        y,
        rx,
        ry,
        habitat: ((seed >>> 0) + id) % 5,
        shape: random(s) * 7,
        name: name(),
        word: name(),
        pop: 72 + Math.floor(random(s) * 85),
        stage: 0,
        knowledge: 0,
        progress: 0,
        food: 63 + random(s) * 23,
        water: 60 + random(s) * 30,
        wood: 64 + random(s) * 29,
        health: 75,
        soil: 0,
        climate: 0,
        joy: 0,
        bright: 0,
        damage: 0,
        animals: { fox: 4 + (id % 3), deer: 6 + (id % 4), hare: 9 + (id % 3) },
        scars: [],
        last: 0,
        fx: {},
        nextChange: null,
        research: 0,
        nextWild: 45 + Math.floor(random(s) * 460) + id * 83,
        nextBoat: 0,
        temper: pick(s, ['kin', 'order', 'gift', 'fear', 'joy']),
        face: null,
        forms: {},
        customs: [],
        traditions: {},
        witness: [],
        founder: 0,
        revelations: 0,
        rites: 0,
        exchange: 0,
      };
      s.isles.push(i);
      i.founder = record(
        s,
        i,
        'age',
        'The first camp',
        'The ' +
          i.name +
          ' bands share a hearth and hunt by the tide. They call the one who has always been “' +
          i.word +
          '”. They have no account yet of what you want.',
      );
      i.lastTech = i.founder;
    }
    return s;
  }
  // Conditions belong to an island. Each has an absolute expiry on the civil
  // calendar, its precise origin and the event that started it.
  function restore(s) {
    delete s.energy;
    for (const i of s.isles) {
      i.fx ??= {};
      i.nextChange ??= null;
      Faith.traditions.restore(i);
    }
    return s;
  }
  function schedule(i) {
    let next = Infinity;
    for (const a of Object.values(i.fx)) next = Math.min(next, a.until, a.tick ?? Infinity);
    i.nextChange = Number.isFinite(next) ? next : null;
  }
  function bounds(i) {
    for (const f of ['food', 'water', 'wood', 'damage', 'health']) i[f] = clamp(i[f], 0, 100);
    i.soil = clamp(i.soil, -25, 25);
    i.joy = clamp(i.joy, -60, 40);
    i.pop = Math.max(32, i.pop);
    i.knowledge = clamp(i.knowledge, 0, tech[i.stage] || 0);
  }
  function changeConditions(s, i, d) {
    const fx = i.fx;
    for (const [key, v] of Object.entries(fx)) {
      if (d < v.until) continue;
      delete fx[key];
      if (key === 'snow') {
        i.water += 24;
        record(s, i, 'nature', 'The thaw', 'Meltwater fills the streams and drinking pools.', [v.root]);
      }
      if (key === 'flood') {
        i.soil += 10;
        record(
          s,
          i,
          'nature',
          'The river retreats',
          'The water leaves a layer of fertile silt across the fields.',
          [v.root],
        );
      }
      if (key === 'wildfire') {
        i.soil += 5;
        record(
          s,
          i,
          'nature',
          'The last embers',
          'The fire has gone out. Ash enriches what remains of the soil.',
          [v.root],
        );
      }
      if (key === 'fertility' || key === 'barren') {
        record(
          s,
          i,
          'nature',
          'Five years of births',
          'Since the change in fertility, the population has gone from ' +
            amount(v.start) +
            ' to ' +
            amount(i.pop) +
            '. Births and litters return to their usual pace.',
          [v.root],
        );
      }
    }
    const fire = fx.wildfire;
    if (fire && fire.tick <= d) {
      const severity = (fx.wind ? 2 : 1) * (fx.drought || i.water < 30 ? 1.6 : 1);
      fire.tick = d + 3;
      i.food -= 1.5 * severity;
      i.wood -= Math.min(i.wood, 3.5 * severity);
      i.damage += severity * (fire.near ? 2 : 0.8);
      i.health -= severity;
      if (i.wood < 2) fire.until = Math.min(fire.until, d + 1);
    }
    bounds(i);
    schedule(i);
  }
  function snapshot(i) {
    const out = {};
    for (const k of ['food', 'water', 'wood', 'health', 'damage', 'soil', 'joy', 'pop'])
      out[k] = Math.round(i[k]);
    for (const a of animals) out[a] = i.animals[a];
    out.knowledge = Math.round((100 * i.knowledge) / (tech[i.stage] || 1));
    return out;
  }
  function consequence(s, i, p, hit, where, x, y) {
    const near = where === 'village',
      human = hit === 'human',
      specific = animals.includes(hit),
      sea = where === 'sea';
    const fraction = sea ? 0.25 : 1,
      here = sites[where],
      r = () => random(s),
      crowd = Math.max(1, Math.floor(Math.sqrt(i.pop) * 0.24));
    const location = {
      grove: 'in the woods',
      sea: 'at sea',
      heights: 'on the high ground',
      village: 'in the settlement',
      shore: 'on the salt shore',
      meadow: 'in the meadow',
    }[where];
    const d = dayOf(s),
      fx = i.fx,
      links = [],
      sources = {},
      before = snapshot(i);
    let body = '',
      loss = 0,
      animal = '',
      ruin = false,
      scorch = false,
      meeting = null;
    const use = (key) => {
      if (fx[key]) {
        sources[key] = fx[key].root;
        links.push(fx[key].root);
      }
    };
    const remove = (...keys) => {
      for (const k of keys) {
        use(k);
        delete fx[k];
      }
    };
    const add = (key, more = {}) => {
      delete fx[key];
      fx[key] = { root: s.serial, d, until: d + powers[key].days, x, y, ...more };
    };
    const quench = () => {
      const fire = fx.wildfire || i.scars.some((v) => v.p === 'bolt' && !v.out && d - v.d < 13);
      remove('wildfire');
      for (const v of i.scars) if (v.p === 'bolt') v.out = true;
      if (fire) body += ' The last flames go out.';
    };
    const thaw = () => {
      if (fx.snow) {
        i.water += 24;
        body += ' The snow melts into the rivers.';
      }
      if (fx.frost) body += ' The frost lifts.';
      remove('snow', 'frost');
    };
    const burn = () => {
      add('wildfire', { near, tick: d + 3 });
      use('wind');
      use('drought');
      const intensity = (fx.wind ? 1.7 : 1) * (fx.drought || i.water < 30 ? 1.5 : 1);
      i.wood -= 17 * intensity;
      i.food -= 10 * intensity;
      i.damage += (near ? 19 : 5) * intensity;
      if (fx.wind) body += ' Wind carries embers across the island.';
      if (fx.drought) body += ' The dry undergrowth ignites at once.';
      remove('bloom', 'forest', 'fog');
    };
    const inundate = () => {
      add('flood');
      i.food -= near ? 32 : 21;
      i.damage += near ? 38 : 20;
      i.wood -= 12;
      i.water = 100;
      i.health -= 9;
      if (near || human) {
        loss = crowd;
        ruin = true;
      }
      remove('drought', 'wildfire', 'salt', 'bloom');
      if (i.soil < 0) i.soil = 0;
    };
    const other = () =>
      pick(
        s,
        s.isles.filter((j) => j !== i),
      );
    switch (p) {
      case 'bolt': {
        const wet = fx.rain || fx.snow || fx.flood;
        scorch = !sea && !wet;
        if (sea) body = 'A bolt hits the water. A column of steam rises where the fishing boats passed.';
        else if (specific) {
          animal = hit;
          body = 'Lightning kills a ' + hit + ' ' + location + '.';
        } else if (human) {
          loss = 1;
          body = 'Lightning strikes a person ' + location + '.';
        } else if (near && !wet) {
          loss = Math.max(1, Math.ceil(crowd * (0.5 + r())));
          ruin = true;
          body = 'A roof catches fire. Sparks jump from building to building.';
        } else body = 'A single bolt strikes ' + here + '. Black roots of glass run through the soil.';
        if (near && !specific && !wet) {
          i.damage += 12;
          i.food -= 8;
          ruin = true;
        }
        if (!sea && wet) {
          body += ' The soaked ground stops the fire.';
          links.push(wet.root);
        }
        if (!sea && !wet) {
          i.wood -= 4;
          if ((fx.drought || i.water < 25) && i.wood > 4) {
            body += ' A wildfire starts.';
            burn();
          }
        }
        break;
      }
      case 'rain': {
        const full = i.water > 87 && !!fx.rain;
        body = 'Rain drums on ' + here + '. Water fills the drinking pools.';
        i.water += 36 * fraction;
        i.food += 6 * fraction;
        i.climate = 1;
        remove('drought', 'sunshine', 'hail', 'fog');
        quench();
        thaw();
        if (full && !fx.flood) {
          use('rain');
          body += ' The full rivers overflow into the settlement.';
          inundate();
        }
        add(p);
        break;
      }
      case 'snow':
        body = 'Heavy snow buries the paths. Food is harder to gather until the thaw.';
        if (fx.snow) {
          i.damage += 6;
          body += ' The weight buckles roofs.';
        }
        quench();
        remove('rain', 'sunshine', 'drought', 'bloom', 'hail');
        add(p);
        i.climate = 0;
        i.food -= 12;
        i.joy -= 4;
        break;
      case 'wind':
        body = 'Wind tears through the treetops and sends boats racing across the strait.';
        if (fx.fog) body += ' Fog blows out to sea.';
        remove('fog');
        add(p);
        i.wood -= 8;
        i.damage += 6;
        if (fx.wildfire) {
          use('wildfire');
          i.wood -= 16;
          i.damage += 12;
          i.food -= 7;
          body += ' Flying embers start new fires.';
        }
        if (i.nextBoat > d) i.nextBoat = Math.max(d, i.nextBoat - 180);
        break;
      case 'sunshine':
        body = 'Warm sunlight pours over the island.';
        thaw();
        remove('rain', 'fog', 'hail');
        add(p);
        i.climate = 0;
        if (fx.flood) {
          use('flood');
          fx.flood.until = Math.min(fx.flood.until, d + 5);
          body += ' The floodwater begins to recede.';
        }
        if (i.water > 40 && !fx.drought) {
          i.food += 14;
          i.joy += 10;
          body += ' Wet fields burst into growth.';
        } else {
          use('drought');
          i.food -= 8;
          i.joy -= 3;
          body += ' The parched ground cracks.';
        }
        i.water -= 10;
        break;
      case 'drought':
        body = 'The wind turns hot. Wells shrink and edible shoots turn brown.';
        remove('rain', 'snow', 'fog', 'flood', 'frost', 'hail', 'bloom');
        add(p);
        i.climate = -1;
        i.water -= 48 * fraction;
        i.wood -= 17 * fraction;
        i.food -= 16 * fraction;
        break;
      case 'flood':
        body = 'Water pours through the lowlands. Stores and bridges wash away.';
        quench();
        thaw();
        inundate();
        break;
      case 'frost':
        body = 'Ice crystals cover the shoots. There is little left to harvest.';
        if (fx.blight) body += ' The cold checks the blight.';
        remove('sunshine', 'bloom', 'blight');
        add(p);
        i.food -= 20;
        i.wood -= 4;
        i.health -= 5;
        break;
      case 'hail':
        body = 'Ice punches holes in roofs and beats the leaves off the trees.';
        remove('sunshine', 'bloom');
        add(p);
        i.food -= 16;
        i.water += 8;
        i.wood -= 7;
        i.damage += near ? 21 : 10;
        break;
      case 'fog':
        body = 'The far shore disappears. Boats stay in harbour and nets go unused.';
        remove('wind', 'sunshine');
        add(p);
        i.food -= 9;
        i.joy -= 6;
        break;
      case 'wildfire':
        body = sea
          ? 'Sparks drift ashore and ignite the dunes.'
          : 'Flames race through the brush ' + location + '.';
        if (fx.rain || fx.snow || fx.flood) {
          body += ' The wet ground smothers the flames.';
          i.wood -= 3;
          use('flood');
          use('rain');
          use('snow');
        } else {
          burn();
          if (near || human) {
            ruin = true;
            loss = crowd;
          }
          if (specific && !sea) animal = hit;
        }
        break;
      case 'spring':
        i.soil += 6 * fraction;
        i.water += 29 * fraction;
        body = sea
          ? 'Fresh water bubbles through the salt. Fish gather at the plume.'
          : 'A crack opens ' + location + '. Sweet water wells up between the stones.';
        break;
      case 'quake':
        i.damage += (near ? 32 : 16) * fraction;
        i.food -= 18 * fraction;
        i.joy -= 7;
        if (!sea && (near || human)) {
          loss = crowd;
          ruin = true;
        }
        body = sea
          ? 'An undersea tremor tips boats against the rocks.'
          : 'The ground buckles. A split opens ' + location + '.';
        break;
      case 'volcano':
        i.wood -= 36 * fraction;
        i.food -= 35 * fraction;
        i.damage += 36 * fraction;
        i.soil += 16 * fraction;
        i.joy -= 16;
        if (near || human) {
          loss = 2 * crowd;
          ruin = true;
        }
        if (specific) animal = hit;
        body = sea
          ? 'A plume of steam erupts offshore. Black grit falls on the island.'
          : 'A cone erupts ' + location + '. Hot ash buries the ground and leaves minerals behind.';
        if (!sea) {
          remove('snow', 'frost', 'bloom');
          scorch = true;
        }
        break;
      case 'soil':
        remove('salt');
        add(p);
        i.soil = 25;
        i.food += 14;
        i.wood += 6;
        body = 'Even the poorest ground turns black and rich. Roots swell beneath it.';
        break;
      case 'salt':
        remove('soil', 'bloom');
        add(p);
        i.soil = -25;
        i.water -= 26;
        i.food -= 18;
        i.wood -= 9;
        body = 'A crust of salt spreads through the fields. The well tastes of the sea.';
        break;
      case 'slide':
        body = 'A slope breaks loose, burying paths, trees and stores.';
        add(p);
        i.damage += near ? 38 : 22;
        i.wood -= 18;
        i.food -= 20;
        if (near || human) {
          loss = crowd;
          ruin = true;
        }
        break;
      case 'ore':
        add(p);
        i.knowledge += tech[i.stage] * 0.04;
        body = 'A seam of glinting ore emerges. Makers find new uses for metal.';
        break;
      case 'fertility':
      case 'barren': {
        const plenty = p === 'fertility';
        remove(plenty ? 'barren' : 'fertility');
        add(p, { start: i.pop });
        body = plenty
          ? 'A generation of large families and larger litters begins.'
          : 'For the next five years, cradles and nests will often stand empty.';
        break;
      }
      case 'forest':
        add(p);
        i.wood += 43;
        i.food += 6;
        i.water += 4;
        body = 'Saplings shoot up around the old stumps. Birds return to the canopy.';
        break;
      case 'blight':
        remove('bloom');
        add(p);
        i.food -= 27;
        i.wood -= 16;
        i.health -= 6;
        body = 'Leaves curl inwards. The lost harvest will be felt for a year.';
        break;
      case 'bloom':
        remove('blight', 'frost');
        add(p);
        i.food += 18;
        i.wood += 5;
        body = 'Flowers erupt across the island. Bees crowd the orchards.';
        break;
      case 'heal':
        remove('sickness');
        add(p);
        i.health = 100;
        i.joy += 22;
        body = 'The sick rise from their beds. For months, recovery comes easily.';
        break;
      case 'sickness':
        remove('heal');
        add(p);
        i.health -= 44;
        i.joy -= 12;
        i.food -= 10;
        body = 'A fever grips the community. Work stops as families care for the sick.';
        break;
      case 'herds': {
        add(p);
        let changed = 0;
        for (const a of animals)
          if (i.animals[a] > 0) {
            const n = Math.min(3, Math.max(0, 60 - i.animals[a]));
            i.animals[a] += n;
            changed += n;
          }
        body = changed
          ? 'Animals flourish. ' + changed + ' more young survive across the island.'
          : 'The land can sustain more wildlife for a year. Extinct species stay gone.';
        break;
      }
      case 'awe':
        i.joy += 18;
        body = 'Work stops across the island. Even the tired feel a wordless surge of wonder.';
        break;
      case 'fear':
        i.joy -= 30;
        i.food -= 6;
        remove('courage');
        body = 'For no apparent reason every household bars its door. Nets are left out overnight.';
        break;
      case 'idea':
        i.bright = 1;
        i.knowledge += tech[i.stage] * 0.075;
        body = 'People dismantle familiar tools to see if they can improve them.';
        break;
      case 'courage':
        add(p);
        i.joy += 12;
        body = 'Rescue parties form. For a year, fewer people will die in disasters.';
        break;
      case 'discord':
        remove('unity');
        add(p);
        i.joy -= 22;
        i.damage += 8;
        i.food -= 11;
        body = 'Households quarrel over supplies. Traders refuse to cross the strait.';
        break;
      case 'unity':
        remove('discord');
        add(p);
        i.joy += 18;
        i.damage -= 29;
        i.food += 12;
        body = 'Rivals share their stores and rebuild each other’s homes.';
        break;
      case 'wander': {
        const dest = other(),
          n = Math.min(i.pop - 32, Math.ceil(i.pop * 0.105));
        if (n > 0) {
          i.pop -= n;
          dest.pop += n;
          dest.food = clamp(dest.food - 4, 0, 100);
          i.food += 6;
          meeting = dest;
          body =
            amount(n) +
            ' people set out for ' +
            dest.name +
            ' on makeshift boats. They arrive carrying old stories.';
        } else {
          body = 'The last band stays together. Restless hands draw new coastlines.';
          i.knowledge += tech[i.stage] * 0.05;
        }
        break;
      }
      case 'luck':
        i.food += 37;
        i.joy += 8;
        body = 'Every gathering party comes back with more food than it can carry.';
        break;
      case 'accident':
        i.food -= 24;
        i.joy -= 12;
        body = 'A loose cord, a startled porter and an overturned brazier spoil the food stores.';
        break;
      case 'spare':
        add(p);
        i.joy += 24;
        i.damage -= 7;
        body = 'A shelter collapses seconds after everyone leaves. Their luck may hold once more.';
        break;
      case 'meteor':
        body = sea
          ? 'A meteor strikes offshore. Waves hammer the coast.'
          : 'A falling star punches a crater ' + location + '. Fragments of metal litter the ground.';
        i.damage += near ? 52 : 22;
        i.food -= 28;
        i.wood -= sea ? 5 : 24;
        i.knowledge += tech[i.stage] * 0.1;
        if (near || human) {
          loss = 3 * crowd;
          ruin = true;
        }
        if (!sea && specific) animal = hit;
        break;
      case 'setback':
        i.knowledge = Math.max(0, i.knowledge - tech[i.stage] * 0.28);
        i.bright = 0;
        i.joy -= 9;
        body =
          'The last keeper of an unfinished craft forgets a vital step. Experiments must begin again.';
        break;
      case 'find':
        i.knowledge += tech[i.stage] * 0.25;
        body = 'An object washes ashore. Its ingenious shape brings the next discovery much closer.';
        break;
      case 'encounter': {
        const visitors = other();
        meeting = visitors;
        i.food += 16;
        visitors.food = Math.min(100, visitors.food + 7);
        i.knowledge += tech[i.stage] * (visitors.stage > i.stage ? 0.18 : 0.06);
        visitors.knowledge = Math.min(
          tech[visitors.stage],
          visitors.knowledge + tech[visitors.stage] * 0.04,
        );
        body =
          'A drifting boat from ' +
          visitors.name +
          ' reaches the beach. Both groups share food, skills and stories.';
        break;
      }
      default:
        throw Error('Unknown intervention ' + p);
    }
    if (animal && i.animals[animal] > 0) {
      i.animals[animal]--;
      i.fallen = { animal, x, y, d };
      if (p !== 'bolt') body += ' A ' + animal + ' is killed.';
      if (!s.isles.some((j) => j.animals[animal] > 0))
        body += ' The last ' + animal + ' in the archipelago is gone.';
    }
    if (loss && p !== 'bolt' && fx.courage) {
      use('courage');
      loss = Math.floor(loss * 0.4);
      body += ' Rescue parties save lives.';
    }
    if (loss && fx.spare) {
      remove('spare');
      loss = 0;
      body += ' Against all odds everyone escapes.';
    }
    const atRisk = loss;
    loss = Math.min(i.pop - 32, loss);
    if (loss > 0) {
      body += ' ' + amount(loss) + (loss === 1 ? ' person dies.' : ' people die.');
      i.pop -= loss;
    } else if (atRisk) body += ' The last band survives in the caves.';
    if (scorch || ['spring', 'quake', 'meteor', 'slide', 'ore'].includes(p)) {
      i.scars.push({ x, y, p, d });
      i.scars = i.scars.slice(-18);
    }
    bounds(i);
    schedule(i);
    const after = snapshot(i),
      delta = {};
    for (let k in before) if (before[k] !== after[k]) delta[k] = after[k] - before[k];
    return { body, loss, animal, ruin, links, sources, meeting, delta };
  }

  function act(s, p, x, y, hit = null) {
    if (s.ended || !Object.hasOwn(powers, p) || !Number.isFinite(x) || !Number.isFinite(y)) return null;
    const [i] = nearest(s, x, y),
      where = site(i, x, y);
    if (animals.includes(hit) && !i.animals[hit]) hit = null;
    const d = dayOf(s),
      m = phase(d);
    let result = consequence(s, i, p, hit, where, x, y);

    s.acts++;
    const id = record(
      s,
      i,
      'act',
      powers[p].title + ' · ' + i.name,
      result.body + ' ' + phases[m] + ', ' + season(d).toLowerCase() + '.',
      result.links,
      { x, y, p, hit, delta: result.delta },
    );
    const o = {
      id,
      p,
      d,
      m,
      where,
      subject: result.animal || (result.loss ? 'human' : hit || where),
      loss: result.loss,
      ruin: result.ruin,
      domain: powers[p].domain,
      animalDeath: !!result.animal,
    };
    i.last = id;
    s.lastAct = id;
    i.witness.push(o);
    i.revelations++;
    Faith.witness(s, i, o, result.sources);
    if (result.meeting) {
      const other = result.meeting;
      record(
        s,
        other,
        'voyage',
        p === 'wander' ? 'New arrivals from ' + i.name : 'An unexpected voyage',
        result.body,
        [id],
      );
      if (p === 'encounter') Faith.contact(s, other, i, id);
      Faith.contact(s, i, other, id);
    }
    if (i.witness.length > 60) i.witness.shift();
    return { id, i, result };
  }
  function month(s, i, d) {
    // Local customs consume food, alter animal protection or favour learning.
    const { offer, care, research, sanctuary, protectedShare, vegetarian, violence } = Faith.practice(
      s,
      i,
      d,
    );
    const fx = i.fx;
    const climate = Math.sin((2 * Math.PI * (d - 19)) / 360);
    const shake = random(s) * 2 - 1,
      st = i.stage,
      p = i.pop;
    const moisture = [-3, 5, 6, -12, 10][i.habitat],
      shade = [-10, -12, 13, -8, 1][i.habitat];
    i.water = clamp(
      i.water * 0.87 +
        (65 + moisture - climate * 11 + i.soil * 0.5) * 0.13 +
        shake * 4 +
        i.climate * 7 +
        (fx.rain ? 5 : 0) -
        (fx.drought ? 13 : 0) -
        (fx.sunshine ? 3 : 0),
      1,
      100,
    );
    i.climate *= 0.61;
    i.wood = clamp(
      i.wood +
        0.06 * (i.water * 0.65 + 44 + shade - i.wood - st * 2) +
        sanctuary * 0.55 +
        (fx.forest ? 3 : 0) -
        (fx.blight ? 3 : 0) -
        (fx.drought ? 2 : 0),
      4,
      100,
    );
    i.damage = Math.max(0, i.damage * (fx.unity ? 0.6 : fx.slide ? 0.96 : 0.86) - 1.5);
    i.soil *= 0.993;
    i.joy *= 0.76;
    i.bright *= 0.8;
    const room = 200 * Math.pow(2.07, st) * (i.water / 165 + i.wood / 240 + 0.42);
    const harvest =
      (fx.sunshine ? (i.water >= 40 ? 14 : -9) : 0) +
      (fx.soil ? 10 : 0) +
      (fx.bloom ? 20 : 0) +
      (fx.unity ? 6 : 0) -
      (fx.salt ? 12 : 0) -
      (fx.frost ? 21 : 0) -
      (fx.snow ? 16 : 0) -
      (fx.flood ? 25 : 0) -
      (fx.discord ? 13 : 0) -
      (fx.blight ? 37 : 0) -
      (fx.fog ? 6 : 0) -
      (fx.drought ? 20 : 0);
    // Plant-based households use good harvests efficiently, but cannot
    // fall back on the hunt during blight or drought.
    const plantYield = vegetarian * clamp((i.water - 45) * 0.2 + i.soil * 0.45 + harvest * 0.65, -20, 12);
    const yieldFood = clamp(
      51 +
        i.wood * 0.23 +
        i.water * 0.26 +
        climate * 9 +
        harvest +
        plantYield +
        care * 0.8 +
        i.soil * 0.6 -
        i.damage * 0.65 -
        (18 * p) / room,
      2,
      100,
    );
    i.food = clamp(i.food * 0.79 + 0.21 * yieldFood + shake * 3 - offer, 1, 100);
    i.health = clamp(
      i.food * 0.48 +
        i.water * 0.21 +
        i.wood * 0.1 +
        15 +
        i.joy -
        i.damage * 0.48 -
        (fx.sickness ? 45 : 0) +
        (fx.heal ? 18 : 0),
      1,
      100,
    );
    const births = fx.fertility ? 0.005 : fx.barren ? -0.0055 : 0;
    i.progress += p * births;
    i.progress +=
      p *
        (0.006 * (1 - p / room) * Math.max(0.1, i.health / 65) - Math.max(0, (44 - i.health) * 0.00068)) -
      violence;
    const change = Math.trunc(i.progress);
    i.progress -= change;
    i.pop = Math.max(32, Math.round(p + change));
    for (let a of animals) {
      const count = i.animals[a],
        capacity =
          (a === 'fox' ? 6 : a === 'deer' ? 9 : 13) * (i.wood / 110 + i.water / 250 + 0.08) +
          sanctuary +
          2 * protectedShare[a] +
          (fx.herds ? 5 : 0);
      if (
        count < capacity &&
        count > 0 &&
        random(s) <
          (fx.barren ? 0.002 : fx.fertility ? 0.24 : fx.herds ? 0.19 : a === 'hare' ? 0.05 : 0.032)
      )
        i.animals[a]++;
      if (
        (count > capacity || (fx.barren && count > 1)) &&
        random(s) < (count > 2 ? (fx.barren ? 0.07 : 0.035) : 0.002) * (1 - 0.6 * protectedShare[a])
      )
        i.animals[a]--;
    }
    i.knowledge +=
      ((fx.ore ? 1.85 : 1) *
        (fx.discord ? 0.53 : 1) *
        (fx.sickness ? 0.62 : 1) *
        (0.39 + i.health / 129 + i.bright + research * 0.062 + Math.min(0.12, st * 0.012))) /
      12;
    if (i.knowledge >= tech[st]) {
      i.knowledge -= tech[st];
      i.stage++;
      i.lastTech = record(s, i, 'age', eras[i.stage], lessons[st], [
        i.lastTech,
        ...i.customs
          .filter((c) => c.effect === 'study')
          .slice(0, 1)
          .map((c) => c.latest),
      ]);
      if ([4, 8, 11, 13, 14].includes(i.stage)) Faith.inherit(s, i);
      if (i.stage === 3) i.nextBoat = d + 90;
      if (i.stage === eras.length - 1) {
        s.ended = true;
        s.pioneer = i.id;
        return;
      }
    }
    if (i.stage >= 3 && d >= i.nextBoat && !fx.fog && !fx.discord && !fx.slide) {
      Faith.contact(s, i);
      i.nextBoat = d + (9 + Math.floor(random(s) * 17)) * 360;
    }
    if (d >= i.nextWild) {
      Faith.natural(s, i, d);
      i.nextWild = d + (12 + Math.floor(random(s) * 28)) * 360;
    }
    i.scars = i.scars.filter(
      (c) => d - c.d < (c.p === 'volcano' ? 9000 : c.p === 'spring' ? 3600 : c.p === 'quake' ? 720 : 210),
    );
  }
  function advance(s, seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0 || s.ended) return;
    const end = s.t + seconds;
    while (s.t < end && !s.ended) {
      const old = dayOf(s),
        next = Math.min(end, (old + 1) * 86400);

      s.t = next;
      if (dayOf(s) === old) break;
      const d = old + 1;
      for (let i of s.isles) {
        if (i.nextChange && i.nextChange <= d) changeConditions(s, i, d);
        if (i.pending <= d) Faith.ratify(s, i, d);
        if (d % 30 === 0) month(s, i, d);
        else if (i.moonDays?.[d % 30]) {
          const { offer, violence } = Faith.practice(s, i, d);
          i.food = clamp(i.food - offer, 1, 100);
          i.pop = Math.max(32, i.pop - violence);
        }
        if (s.ended) break;
      }
    }
  }
  return {
    grid,
    biomes,
    animals,
    plurals,
    eras,
    tech,
    phases,
    groups,
    powers,
    sites,
    random,
    pick,
    amount,
    clamp,
    date,
    dayOf,
    season,
    phase,
    shore,
    radius,
    site,
    nearest,
    create,
    restore,
    act,
    advance,
    record,
    population,
  };
})();
if (typeof module !== 'undefined') module.exports = World;
