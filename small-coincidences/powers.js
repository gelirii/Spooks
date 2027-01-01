'use strict';
// A shared vocabulary for the map, the simulation and the island storytellers.
// Durations describe the life of an effect. Any gift can be used again immediately.
const Powers = (() => {
  const all = {};
  function add(group, key, title, description, domain, verb, days, story) {
    all[key] = { group, title, description, domain, verb, days, story };
  }
  add(0, 'bolt', 'Lightning', 'Strike a single spot. Dry woods can catch fire.', 'fire', 'the bolt', 0);
  add(0, 'rain', 'Rain', 'Fill streams, put out fires and end drought.', 'rain', 'the rain', 30);
  add(0, 'snow', 'Snow', 'Bury crops. The thaw refills the rivers.', 'ice', 'the snowfall', 60, [
    'The white blanket',
    'The island was tucked in so the seeds could sleep.',
    'Speak in whispers beside a field until the last white patch melts.',
    'rest',
  ]);
  add(0, 'wind', 'Wind', 'Fell trees, clear fog and drive wildfires.', 'wind', 'the wind', 30, [
    'The invisible broom',
    'You swept the island clean of yesterday.',
    'Hang a tiny broom over every bed. At dawn sweep your dreams out to sea.',
    'care',
  ]);
  add(0, 'sunshine', 'Sunshine', 'Thaw ice and help wet fields grow.', 'sun', 'the bright skies', 90, [
    'The open roof',
    'A shadow is a piece of the world you cannot see.',
    'Leave one tile off every public building so that justice can be seen.',
    'study',
  ]);
  add(0, 'drought', 'Drought', 'Dry up wells and turn woodland to tinder.', 'sun', 'the heat', 180);
  add(0, 'flood', 'Floods', 'Swamp homes and leave rich silt behind.', 'water', 'the rising water', 45, [
    'The house that swims',
    'The water came to measure which houses could float.',
    'Put a pair of oars under every bed. Test them before the first rain.',
    'study',
  ]);
  add(0, 'frost', 'Frost', 'Freeze crops and slow the spread of blight.', 'ice', 'the frost', 45, [
    'The silver writing',
    'You practised writing on the leaves before the sun could see.',
    'Copy a frost pattern onto a door each winter. No two doors may agree.',
    'study',
  ]);
  add(0, 'hail', 'Hail', 'Shred leaves, smash roofs and ruin food.', 'ice', 'the falling ice', 8, [
    'The brief stones',
    'The sky sent us stones so light they vanished in the hand.',
    'Keep an empty jar labelled with the weight of the hail it once held.',
    'study',
  ]);
  add(0, 'fog', 'Fog', 'Hide the coast and halt sea voyages.', 'night', 'the fog', 90, [
    'The folded sea',
    'You folded the horizon so nobody could fall off it.',
    'Ring a bell whenever the coast disappears, then wait for a reply before sailing.',
    'rest',
  ]);

  add(1, 'wildfire', 'Wildfire', 'Burn forest and homes. Wind spreads it.', 'fire', 'the flames', 24, [
    'The hungry clearing',
    'You cleared a path through the trees for the feet of the dead.',
    'Plant a ring of trees around each clearing but never close the gap facing west.',
    'guard',
  ]);
  add(1, 'spring', 'New spring', 'Bring fresh water to the surface.', 'water', 'the new water', 0);
  add(1, 'quake', 'Earthquake', 'Shake buildings and break open rock.', 'stone', 'the shaking', 0);
  add(1, 'volcano', 'Eruption', 'Bury food in ash and enrich the soil.', 'fire', 'the ash', 0);
  add(
    1,
    'soil',
    'Fertile soil',
    'Enrich the ground for years of harvests.',
    'growth',
    'the black earth',
    1800,
    [
      'The dark bread',
      'Rich earth is a loaf you broke for the roots.',
      'Bury the first crumb of every loaf where the grain was cut.',
      'offer',
    ],
  );
  add(1, 'salt', 'Salt the earth', 'Spoil soil and contaminate wells.', 'stone', 'the salt crust', 1800, [
    'The unripe sea',
    'A little sea was planted here to ripen under our feet.',
    'Give up a corner of every field. Children bring it shells to hurry it along.',
    'rest',
  ]);
  add(
    1,
    'slide',
    'Landslide',
    'Bury roads, woods and nearby dwellings.',
    'stone',
    'the sliding hillside',
    120,
    [
      'The wandering hill',
      'The hillside moved closer because it was lonely.',
      'Every house must adopt a stone and tell it the household news before supper.',
      'care',
    ],
  );
  add(
    1,
    'ore',
    'Ore vein',
    'Expose minerals that speed invention.',
    'stone',
    'the glint of metal',
    3600,
    [
      'The bones of the island',
      'A vein of metal is a bone put within reach for us to borrow.',
      'Return a worn tool to the ground before taking up another.',
      'study',
    ],
  );

  add(
    4,
    'fertility',
    'Increased fertility',
    'More births and larger litters for five years.',
    'life',
    'the crowded cradles',
    1800,
    [
      'The spare name',
      'You have more names to give out than there are people to wear them.',
      'Set an extra place at every naming feast for whoever arrives next.',
      'care',
    ],
  );
  add(
    4,
    'barren',
    'Decreased fertility',
    'Fewer births and litters for five years.',
    'life',
    'the empty cradles',
    1800,
    [
      'The long queue',
      'The unborn are waiting for you to finish telling a very good story.',
      'Leave a story unfinished at bedtime, so that somebody has a reason to arrive.',
      'rest',
    ],
  );
  add(
    4,
    'forest',
    'Reforest',
    'Restore trees and expand wildlife habitat.',
    'growth',
    'the rush of leaves',
    720,
    [
      'The green witnesses',
      'You grew a thousand witnesses to the promises made here.',
      'Swear important oaths beside a tree. In winter bring a branch indoors.',
      'guard',
    ],
  );
  add(
    4,
    'blight',
    'Crop blight',
    'Ruin harvests and strip the woodland.',
    'growth',
    'the blackened leaves',
    360,
    [
      'The stained leaf',
      'A leaf turned dark where it caught the misfortune meant for a family.',
      'Press one spoiled leaf into every family record. Never burn the book.',
      'guard',
    ],
  );
  add(
    4,
    'bloom',
    'Pollination',
    'Bring flowers, fruit and better yields.',
    'growth',
    'the blossom',
    180,
    [
      'The golden dust',
      'The bees have been trusted with the gold of the sun.',
      'Wear a crown of flowers to settle debts and forgive one small debt each year.',
      'care',
    ],
  );
  add(4, 'heal', 'Healing', 'End sickness and restore wellbeing.', 'mercy', 'the recovery', 180, [
    'The borrowed breath',
    'Someone lent the sick a breath and asked for nothing back.',
    'Keep a bed by the hearth for a stranger in need.',
    'care',
  ]);
  add(4, 'sickness', 'Sickness', 'Weaken the population and slow work.', 'night', 'the fever', 180, [
    'The inward journey',
    'You sent the sleepers on a journey too far for waking feet.',
    'Place a map under each sickbed. Mark where the patient went in their dreams.',
    'study',
  ]);
  add(
    4,
    'herds',
    'Abundant wildlife',
    'Help surviving animal populations multiply.',
    'life',
    'the returning herds',
    360,
    [
      'The crowded burrow',
      'The animals know a safer road into the world than we do.',
      'Give the first animal across a path the right of way for the entire day.',
      'guard',
    ],
  );

  add(2, 'awe', 'Wonder', 'Fill the community with sudden joy.', 'wonder', 'the stillness', 0);
  add(2, 'fear', 'Dread', 'Send people running home from work.', 'night', 'the sudden terror', 0);
  add(
    2,
    'idea',
    'Curiosity',
    'Inspire experiments and new discoveries.',
    'insight',
    'the rush of questions',
    0,
  );
  add(
    2,
    'courage',
    'Courage',
    'Help people survive disasters for a year.',
    'mercy',
    'the steady hands',
    360,
    [
      'The second heartbeat',
      'You lent us a second heart when our own was afraid.',
      'Beat a drum twice before rescuing a neighbour. The second beat is for you.',
      'care',
    ],
  );
  add(2, 'discord', 'Discord', 'Divide neighbours and disrupt trade.', 'chance', 'the quarrel', 360, [
    'The necessary argument',
    'You put a different half of the truth in every mouth.',
    'Appoint an official dissenter. Unanimous decisions must be tried again.',
    'rest',
  ]);
  add(
    2,
    'unity',
    'Cooperation',
    'End feuds and rebuild damaged homes.',
    'mercy',
    'the joined hands',
    360,
    [
      'The living knot',
      'Two hands tied together can hold a roof where one cannot.',
      'Build a neighbour’s front step before finishing your own.',
      'care',
    ],
  );
  add(
    2,
    'wander',
    'Wanderlust',
    'Inspire a group to settle on another island.',
    'wind',
    'the departure',
    0,
    [
      'The restless heel',
      'The sole of a foot is a map waiting for a journey.',
      'Send a worn shoe across the sea when its owner is too old to travel.',
      'study',
    ],
  );

  add(3, 'luck', 'Windfall', 'Fill stores with an improbable bounty.', 'plenty', 'the feast', 0);
  add(
    3,
    'accident',
    'Mishap',
    'Ruin food in a chain of tiny accidents.',
    'chance',
    'the broken stores',
    0,
  );
  add(
    3,
    'spare',
    'Narrow escape',
    'Lift spirits and avert the next disaster’s deaths.',
    'mercy',
    'the escape',
    360,
    [
      'The spare moment',
      'You left a little gap in time for us to slip through.',
      'Pause on every threshold to let danger pass first.',
      'rest',
    ],
  );
  add(
    3,
    'meteor',
    'Meteor strike',
    'Blast a crater and scatter rare metal.',
    'fire',
    'the fallen star',
    0,
    [
      'The missing star',
      'A star came down to show us what the night is made of.',
      'Set a lamp on the highest roof to fill the gap it left behind.',
      'study',
    ],
  );
  add(3, 'setback', 'Lost craft', 'Erase part of the current discovery.', 'chance', 'the lost skill', 0, [
    'The useful mistake',
    'You took the old answer away so that we would ask a better question.',
    'Each generation must invent one tool without looking at the old one.',
    'study',
  ]);
  add(
    3,
    'find',
    'Lucky find',
    'Advance the next invention by a quarter.',
    'insight',
    'the strange find',
    0,
    [
      'The world underfoot',
      'The answer was left on the ground to reward those who look down.',
      'Before beginning a lesson, inspect the floor for corrections.',
      'study',
    ],
  );
  add(
    3,
    'encounter',
    'Chance meeting',
    'Exchange food, knowledge and island stories.',
    'chance',
    'the unexpected visitors',
    0,
    [
      'The familiar stranger',
      'Two distant peoples were introduced so that we could recognise ourselves.',
      'Welcome strangers by telling them a secret only the family knows.',
      'care',
    ],
  );
  return all;
})();
if (typeof module !== 'undefined') module.exports = Powers;
