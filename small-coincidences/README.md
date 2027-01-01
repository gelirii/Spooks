# The God of Small Coincidences

[Play in a browser](https://gelirii.github.io/Spooks/small-coincidences/)

You have always existed. The five island peoples agree that you are good. The rest is open to interpretation.

## Playing

Tap land to zoom in. Tap a name to see the island's ecology and society. Drag and pinch to move around, or use the buttons on the right. The map button fits the whole archipelago on screen.

All 40 powers are available from the first day. Use them as often as you like, even while paused. Choose a power and tap a spot on the map, or use a shortcut to select a settlement, person or animal. Time stands still while you aim. Confirm to act, or tap the cross to cancel. **Repeat** aims your last power again.

| Menu | Powers |
| --- | --- |
| Weather | Lightning, Rain, Snow, Wind, Sunshine, Drought, Floods, Frost, Hail, Fog |
| Earth | Wildfire, New spring, Earthquake, Eruption, Fertile soil, Salt the earth, Landslide, Ore vein |
| Life | Increased fertility, Decreased fertility, Reforest, Crop blight, Pollination, Healing, Sickness, Abundant wildlife |
| Mind | Wonder, Dread, Curiosity, Courage, Discord, Cooperation, Wanderlust |
| Fortune | Windfall, Mishap, Narrow escape, Meteor strike, Lost craft, Lucky find, Chance meeting |

Tap **Conditions** at the top right to see the island’s food, water, woodland, wellbeing and damage. The timer shows how long a condition will last. Repeating a power renews its duration and can cause further damage or relief. Some effects cancel one another. Increased and decreased fertility change births and animal litters for five years. Soil fertility has its own controls under Earth.

Try drying out an island with **Drought** and striking the woods with **Lightning**. Fan the flames with **Wind**, then send **Rain**. Keep the rain coming and swollen rivers can flood the settlement. The flood leaves fertile silt behind.

Try striking a camp, then a red fox on the same island. Read **Beliefs** to see how witnesses connect the events. Each belief lists the evidence behind it. **History** lets you walk forwards or backwards through the consequences.

Tap the moon or speed to change the clock or jump to another moon or century. Jumps pause on arrival. A year contains twelve 30-day moons. The first interstellar voyage ends a world. You can still explore its map and history.

## Shared customs

Open **Beliefs** to see what people agree on. Tap a shared custom to see where they differ, then tap a version to follow its evidence. **All stories** lists every account separately. Rumours stay separate until people start practising them.

- For wedding witnesses, processions, east-facing tokens, door colours and hospitality, each household follows one version. The branches add up to the following for the shared rule. Earlier saves recorded each percentage separately. If those numbers add up to more than 100%, the game scales them proportionally and keeps the earlier figures in the story details.
- Hunting taboos can overlap. The game models people who spare a less widely protected species as also sparing the more widely protected ones. If 33% spare hares, 34% deer and 52% foxes, 33% spare all three, 1% spare deer and foxes, and 18% spare only foxes. The breakdown shows each group once. Each species benefits from its total protection.
- After at least a quarter of the island follows the shared rule for three annual observances in a row, it becomes an established tradition. **History** links the decision to its sources. Allegiances can still change. Families who keep all three hunting taboos can adopt vegetarian meals, making good harvests go further and crop failures more painful.

## What is simulated

- Each island tracks its own population, resources, habitat, animal counts, damage, research and traditions. The map draws representative figures. The last human band survives even a catastrophic run. Animal populations can disappear.
- The five societies have different names for the same god. A rule system combines witnessed facts, recurring patterns, remembered stories, local conditions and a seeded random sequence. Its prose uses written fragments. Interpretations can be spectacularly wrong.
- Rites can consume food, improve care, protect wildlife, aid research or take lives. Seafarers spread ideas, and innovations give old rules new meanings. No doctrine creates supernatural powers.
- The world runs while the map is visible and time is moving. A single save lives in this browser's local storage under `small-coincidences:world:1`. Existing worlds keep their history when upgraded. There is no background progress, account or cloud save. Clearing site data or confirming a new world erases the current one.

## Running locally

This is a static game. Serve the repository root with `python3 -m http.server 8000` and open [the game](http://localhost:8000/small-coincidences/). There is no build step, API key or package install.

Run `node small-coincidences/tests/simulation.cjs 50` from the repository root to test the simulation and fifty seeded campaigns. The tests cover unlimited use, old saves, all 40 powers, interacting conditions, fertility, exact impacts, multiple lunar cycles, ritual changes, shared customs, overlapping protections, survival, animal extinction, time jumps, event ancestry and the ending.

- `powers.js` defines the powers, their durations and the stories they inspire.
- `world.js` handles the calendar, interventions, ecology and civilisation.
- `traditions.js` combines related practices and tracks support for their different versions.
- `faith.js` links each island's interpretations, practices and inherited stories.
- `art.js` and `atlas.js` draw the title, terrain, sprites, seasons and effects on canvas.
- `game.js` handles input, time, panels and saving.

DM Sans and Lora are bundled locally under the SIL Open Font License. See [DM Sans](fonts/dm-sans-OFL.txt) and [Lora](fonts/lora-OFL.txt).
