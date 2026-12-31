# The God of Small Coincidences

[Play in a browser](https://gelirii.github.io/Spooks/small-coincidences/)

You have always existed. The five island peoples agree that you are good. The rest is open to interpretation.

## Playing

Tap land to zoom in. Tap a name to see the island's ecology and society. Drag and pinch to move around, or use the buttons on the right. The map button fits the whole archipelago on screen.

Choose Weather, Geology, Mind or Fortune. Pick one of twelve powers, then tap a spot on the map. You can also select a settlement, person or animal on the current island. Aiming freezes time. Only the final confirmation spends power.

Try striking a camp, then a red fox on the same island. Read **Beliefs** to see how witnesses connect the events. Each belief lists the evidence behind it. **History** lets you walk forwards or backwards through the consequences.

Tap the moon or speed to change the clock or jump to another moon or century. Jumps pause on arrival. A year contains twelve 30-day moons. Power regenerates by 0.22 per simulated day, up to 100. The first interstellar voyage ends a world. You can still explore its map and history.

## What is simulated

- Each island tracks its own population, resources, habitat, animal counts, damage, research and traditions. The map draws representative figures. The last human band survives even a catastrophic run. Animal populations can disappear.
- The five societies have different names for the same god. A rule system combines witnessed facts, recurring patterns, remembered stories, local conditions and a seeded random sequence. Its prose uses written fragments. Interpretations can be spectacularly wrong.
- Rites can consume food, improve care, protect wildlife, aid research or take lives. Seafarers spread ideas, and innovations give old rules new meanings. No doctrine creates supernatural powers.
- The world runs while the map is visible and time is moving. A single save lives in this browser's local storage under `small-coincidences:world:1`. No background progress, accounts or cloud saves. Clearing site data or confirming a new world erases the current one.

## Running locally

This is a static game. Serve the repository root with `python3 -m http.server 8000` and open [the game](http://localhost:8000/small-coincidences/). There is no build step, API key or package install.

Run `node small-coincidences/tests/simulation.cjs 50` from the repository root to test the simulation and fifty seeded campaigns. The tests cover exact impacts, multiple lunar cycles, ritual changes, survival, animal extinction, time jumps, event ancestry and the ending.

- `world.js` handles the calendar, interventions, ecology and civilisation.
- `faith.js` links each island's interpretations, practices and inherited stories.
- `art.js` and `atlas.js` draw the title, terrain, sprites, seasons and effects on canvas.
- `game.js` handles input, time, panels and saving.

DM Sans and Lora are bundled locally under the SIL Open Font License. See [DM Sans](fonts/dm-sans-OFL.txt) and [Lora](fonts/lora-OFL.txt).
