# Badge IQ 27

A badge planner for 2K27 builds. Pick a GOAT build or a custom one, a game mode and a playstyle, and it works out the best badge loadout for your slots and tokens, the best fuse and reaction pairs, and which cap breakers to buy next.

Android users can also sideload `BadgeIQ27.apk` (on the site at `/BadgeIQ27.apk`); allow installs from your browser or files app when asked.

It's an installable web app (open the site, then "Add to home screen") and works offline.

- `index.html`: the whole app, data included
- `manifest.webmanifest`, `sw.js`, icons: install and offline support
- `BadgeIQ27.apk`: the Android app (same planner, offline); `android/` holds its source and `build.sh`
- `src/`: the pieces `index.html` is built from (`head.html` + `data.json` + `engine.js` + `ui.js`)

Data: nba2klab (badge requirements, tokens, pairings, height caps, GOAT ratings and cap steps), 2KMyPLAYER (GOAT slot and token budgets), BuilderLab pop counts via 2K Film Room. Independent fan tool, not affiliated with 2K or the NBA.
