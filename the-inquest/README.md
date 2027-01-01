# The Inquest

[Play The Last Crossing](https://gelirii.github.io/Spooks/the-inquest/) in a phone or desktop browser.

Greywick, Northumberland, 1894. A clerk has drowned. A signalman has sworn that the clerk’s sister pushed him. Reconstruct the view from his window, walk the alibi, test the ferry signal, challenge testimony and defend a finding at the noon hearing. This is a fictional mystery. It includes a death without graphic imagery.

## Playing

- Reading, travel, experiments and rehearsal are free. The clock only advances on priced actions. Tap the clock for the tariff.
- The question mark offers a nudge and then a more specific hint. Switch suggested leads off or on in the menu. Repeat hearings begin without the suggestions.
- A single save lives in this browser under `inquest.greywick.1`. The game works without storage for a single session. Starting another night replaces the save.
- Seal a finding or leave the case open to unlock the six-part reconstruction. Try changing one thing about that night.

## Scope

The first investigation is fixed. Later nights vary the past, evidence, people and cause within the same ferry case. There are five causal outcomes. The 150 residents form the background to three speaking witnesses, the deceased and a chain of local gossip. This is a bounded, rule-based model with authored lines. It does not simulate a free-roaming town or require a server-side model.

## Running locally

Serve this directory with `python3 -m http.server 8000` and visit [localhost](http://localhost:8000/). No build step or third-party runtime service is needed. The game makes no analytics requests.

- `case.js` generates the town, reconstructs the night, derives exhibits and checks the argument.
- `art.js` draws original SVG scenes, portraits, maps and the working instruments.
- `play.js` runs the interface, local save, clock, replay and optional synthesised bell effect.
- `ink.css` handles phone and wide layouts. Lora, DM Sans and DM Mono ship with their corresponding SIL Open Font Licences in `fonts/`.

## Checking the case model

Run `node tests/cases.cjs` in this folder with a recent Node.js release. The tests and source contain spoilers. They check 3,000 playable nights, three evidence routes per night and 300 successive replay selections. They also check uniqueness of the physical reconstruction, time budgets, invalid findings, visible and obstructed views, and interventions. These checks assess consistency. Enjoyment and real-world play time still need observation with people.
