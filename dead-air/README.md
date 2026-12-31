# Dead Air

[Play in your browser](https://gelirii.github.io/Spooks/dead-air/)

The mains fail at 20:58. Three hours remain before the rescue launch leaves. Nine people are still out on the island and its surrounding waters.

## First watch

1. Tap the peak at 3240 kHz. Use the ridged drum or the plus and minus keys for fine tuning.
2. Adjust RF gain until the receiver locks. Receive the call and open the chart.
3. Aim from both masts. Tap a direction on the chart or use the slider to peak the signal. Pin both bearings, then use the fix to decide what to send.

Only actions with a time cost advance the clock. Pay attention to surge times and leave enough power for a final transmission. Tap the battery for one emergency recharge. Find a fragment of the island’s history in each watch to complete the North Pier file.

For a tougher game, open the operator’s guide on the title screen before starting, or select **Expert watch** from the replay menu. It uses tighter tuning and direction finding, with Morse played through a sidetone and a flashing lamp. **Show this group** reveals the current marks. Voice calls have transcripts in both modes.

## Running the game

This folder is a self-contained static web game. It uses relative paths and has no build step. For local play, serve it over HTTP from this directory with `python3 -m http.server 8000`, then open [localhost](http://localhost:8000/). Voice files are fetched on demand. The game makes no third-party requests.

Progress and sound preferences stay in the current browser under `dead-air.station04.v1` and `dead-air-muted`. Returning to the title screen preserves the save. Starting a new game replaces it.

## Development

- `watch.js` holds the scenario, Morse table, signal model, battery and outcomes.
- `console.js` connects controls, transcripts, the spectrum and the watch log.
- `chart.js` draws the navigational chart and bearing lines.
- `sea.js` renders the animated coast procedurally.
- `audio.js` generates receiver noise, switches and Morse with Web Audio. The fictional radio calls in `voice/` are AI-generated performances edited for this game.
- The local Barlow Condensed, Bebas Neue and DM Mono subsets ship with their SIL Open Font Licences in `fonts/`.

Run `node tests/simulation.cjs` from this directory for simulated playthroughs, power limits, checkpoint recovery and branching outcomes.

