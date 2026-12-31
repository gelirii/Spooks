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
  const groups = ['Weather', 'Geology', 'Mind', 'Fortune'];
  // Costs and strength never refer to what mortals believe.
  const powers = {
    bolt: [
      0,
      'Lightning',
      12,
      'Strike exactly where you tap. Fire can spread near dwellings.',
      'fire',
      'ember',
    ],
    rain: [0, 'Downpour', 8, 'Fill the streams and cool the ground.', 'rain', 'drop'],
    drought: [0, 'Dry spell', 15, 'Wither plants and empty water stores.', 'sun', 'sun'],
    spring: [1, 'New spring', 12, 'Bring fresh water to the surface.', 'water', 'shell'],
    quake: [1, 'Earthquake', 19, 'Break rock and shake nearby homes.', 'stone', 'peak'],
    volcano: [
      1,
      'Eruption',
      28,
      'Raise a volcanic cone. Ash buries crops and leaves fertile soil.',
      'fire',
      'peak',
    ],
    awe: [2, 'Wonder', 8, 'A whole community feels sudden, overwhelming awe.', 'wonder', 'star'],
    fear: [2, 'Dread', 10, 'Collective unease sends people home.', 'night', 'eye'],
    idea: [2, 'Curiosity', 14, 'Encourage experimentation across the island.', 'insight', 'spiral'],
    luck: [3, 'Windfall', 9, 'A remarkably lucky day for food gathering.', 'plenty', 'wheat'],
    accident: [3, 'Mishap', 13, 'An improbable chain of accidents ruins supplies.', 'chance', 'knot'],
    spare: [
      3,
      'Narrow escape',
      11,
      'An unlikely escape lifts the spirits of a community.',
      'mercy',
      'wing',
    ],
  };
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
      energy: 100,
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
        cost: 0,
        research: 0,
        nextWild: 45 + Math.floor(random(s) * 460) + id * 83,
        nextBoat: 0,
        temper: pick(s, ['kin', 'order', 'gift', 'fear', 'joy']),
        face: null,
        forms: {},
        customs: [],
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
  function consequence(s, i, p, hit, where, x, y) {
    const near = where === 'village',
      human = hit === 'human',
      specific = animals.includes(hit),
      water = where === 'sea';
    const fraction = water ? 0.25 : 1;
    const location = {
      grove: 'in the woods',
      sea: 'at sea',
      heights: 'on the high ground',
      village: 'in the settlement',
      shore: 'on the salt shore',
      meadow: 'in the meadow',
    }[where];
    let body = '',
      loss = 0,
      animal = '',
      ruin = false,
      scorch = false;
    const here = sites[where],
      r = () => random(s);
    const crowd = Math.max(1, Math.floor(Math.sqrt(i.pop) * 0.24));
    switch (p) {
      case 'bolt':
        scorch = !water;
        if (water)
          body = 'A bolt hits the water. A column of steam rises where the fishing boats passed.';
        else if (specific) {
          animal = hit;
          body = 'Lightning kills a ' + hit + ' ' + location + '.';
        } else if (human) {
          loss = 1;
          body = 'Lightning strikes a person ' + location + '.';
        } else if (near) {
          loss = Math.max(1, Math.ceil(crowd * (0.5 + r())));
          ruin = true;
          body = 'A roof catches fire. Sparks jump from building to building.';
        } else body = 'A single bolt strikes ' + here + '. Black roots of glass run through the soil.';
        if (near && !specific) {
          i.damage += 12;
          i.food -= 8;
          ruin = true;
        }
        if (!water) i.wood -= 4;
        break;
      case 'rain':
        i.water += 36 * fraction;
        i.food += 6 * fraction;
        i.climate = 1;
        body = 'Rain drums on ' + here + '. Water runs down into the island’s drinking pools.';
        break;
      case 'drought':
        i.climate = -1;
        i.water -= 48 * fraction;
        i.wood -= 17 * fraction;
        i.food -= 16 * fraction;
        body = 'The wind turns hot. Cisterns shrink and edible shoots turn brown.';
        break;
      case 'spring':
        i.soil += 6 * fraction;
        i.water += 29 * fraction;
        body = water
          ? 'Fresh water bubbles through the salt. Fish gather at the plume.'
          : 'A crack opens ' + location + '. Sweet water wells up between the stones.';
        break;
      case 'quake':
        i.damage += (near ? 32 : 16) * fraction;
        i.food -= 18 * fraction;
        i.joy -= 7;
        if (!water && (near || human)) {
          loss = crowd;
          ruin = true;
        }
        body = water
          ? 'An undersea tremor tips the boats against the rocks.'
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
        scorch = !water;
        body = water
          ? 'A plume of steam erupts offshore. Black grit falls on the island.'
          : 'A cone erupts ' + location + '. Hot ash buries the ground and leaves minerals behind.';
        break;
      case 'awe':
        i.joy += 18;
        body = 'Work stops across the island. Even the tired feel a wordless surge of wonder.';
        break;
      case 'fear':
        i.joy -= 30;
        i.food -= 6;
        body = 'For no apparent reason every household bars its door. Nets are left out overnight.';
        break;
      case 'idea':
        i.bright = 1;
        i.knowledge += tech[i.stage] * 0.075;
        body = 'Across the island, people take apart familiar tools to see if they can improve them.';
        break;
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
        i.joy += 24;
        i.damage -= 7;
        body = 'A shelter collapses seconds after the last person walks out. Nobody is hurt.';
        break;
    }
    if (animal && i.animals[animal] > 0) {
      i.animals[animal]--;
      i.fallen = { animal, x, y, d: dayOf(s) };
      if (p !== 'bolt') body += ' A ' + animal + ' is caught in the ash.';
      if (!s.isles.some((j) => j.animals[animal] > 0))
        body += ' The last ' + animal + ' in the archipelago is gone.';
    }
    loss = Math.min(i.pop - 32, loss);
    if (loss > 0) {
      body += ' ' + amount(loss) + (loss === 1 ? ' person dies.' : ' people die.');
      i.pop -= loss;
    } else if (['bolt', 'quake', 'volcano'].includes(p) && (human || near) && i.pop === 32)
      body += ' The last band survives in the caves.';
    if (scorch || ['spring', 'quake'].includes(p)) {
      i.scars.push({ x, y, p, d: dayOf(s) });
      i.scars = i.scars.slice(-18);
    }
    for (let f of ['food', 'water', 'wood', 'damage']) i[f] = clamp(i[f], 0, 100);
    i.soil = clamp(i.soil, 0, 25);
    i.joy = clamp(i.joy, -60, 40);
    return { loss, animal, ruin, body };
  }
  function act(s, p, x, y, hit = null) {
    if (!powers[p] || s.ended || s.energy + 0.0001 < powers[p][2]) return null;
    const [i] = nearest(s, x, y),
      where = site(i, x, y);
    if (animals.includes(hit) && !i.animals[hit]) hit = null;
    const d = dayOf(s),
      m = phase(d);
    let result = consequence(s, i, p, hit, where, x, y);
    s.energy = Math.max(0, s.energy - powers[p][2]);
    s.acts++;
    const id = record(
      s,
      i,
      'act',
      powers[p][1] + ' · ' + i.name,
      result.body + ' ' + phases[m] + ', ' + season(d).toLowerCase() + '.',
      [],
      { x, y, p, hit },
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
      domain: powers[p][4],
      mark: powers[p][5],
    };
    i.last = id;
    s.lastAct = id;
    i.witness.push(o);
    i.revelations++;
    Faith.witness(s, i, o);
    if (i.witness.length > 60) i.witness.shift();
    return { id, i, result };
  }
  function month(s, i, d) {
    // Local customs consume food, alter animal protection or favour learning.
    const { offer, care, research, sanctuary, violence } = Faith.practice(s, i, d);
    const climate = Math.sin((2 * Math.PI * (d - 19)) / 360);
    const shake = random(s) * 2 - 1,
      st = i.stage,
      p = i.pop;
    const moisture = [-3, 5, 6, -12, 10][i.habitat],
      shade = [-10, -12, 13, -8, 1][i.habitat];
    i.water = clamp(
      i.water * 0.87 + (65 + moisture - climate * 11 + i.soil * 0.5) * 0.13 + shake * 4 + i.climate * 7,
      1,
      100,
    );
    i.climate *= 0.61;
    i.wood = clamp(
      i.wood + 0.06 * (i.water * 0.65 + 44 + shade - i.wood - st * 2) + sanctuary * 0.55,
      4,
      100,
    );
    i.damage = Math.max(0, i.damage * 0.86 - 1.5);
    i.soil *= 0.993;
    i.joy *= 0.76;
    i.bright *= 0.8;
    const room = 200 * Math.pow(2.07, st) * (i.water / 165 + i.wood / 240 + 0.42);
    const yieldFood = clamp(
      51 +
        i.wood * 0.23 +
        i.water * 0.26 +
        climate * 9 +
        care * 0.8 +
        i.soil * 0.6 -
        i.damage * 0.65 -
        (18 * p) / room,
      2,
      100,
    );
    i.food = clamp(i.food * 0.79 + 0.21 * yieldFood + shake * 3 - offer, 1, 100);
    i.health = clamp(
      i.food * 0.48 + i.water * 0.21 + i.wood * 0.1 + 15 + i.joy - i.damage * 0.48,
      1,
      100,
    );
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
          (a === 'fox' ? 6 : a === 'deer' ? 9 : 13) * (i.wood / 110 + i.water / 250 + 0.08) + sanctuary;
      if (count < capacity && count > 0 && random(s) < 0.032 + (a === 'hare' ? 0.018 : 0)) i.animals[a]++;
      if (count > capacity && random(s) < (count > 2 ? 0.035 : 0.002)) i.animals[a]--;
    }
    i.knowledge +=
      (0.39 + i.health / 129 + i.bright + research * 0.062 + Math.min(0.12, st * 0.012)) / 12;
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
    if (i.stage >= 3 && d >= i.nextBoat) {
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
      s.energy = Math.min(100, s.energy + ((next - s.t) / 86400) * 0.22);
      s.t = next;
      if (dayOf(s) === old) break;
      const d = old + 1;
      for (let i of s.isles) {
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
    act,
    advance,
    record,
    population,
  };
})();
if (typeof module !== 'undefined') module.exports = World;
