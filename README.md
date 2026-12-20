<p align="center"><img src="icon-192.png" width="120" alt="Badge IQ 27 app icon"></p>

<h1 align="center">Badge IQ 27</h1>

<p align="center"><b>The best badge loadout, synergy pairs and cap breakers for any 2K27 build, worked out for how you play.</b></p>

<p align="center">
  <a href="https://nmeaden.github.io/badge-iq-27/"><b>Open the web app</b></a> ·
  <a href="https://nmeaden.github.io/badge-iq-27/BadgeIQ27-v1.3.apk"><b>Download the Android APK (v1.3)</b></a>
</p>

---

## What it does

Pick a build, a game mode and a playstyle. Badge IQ works out the strongest loadout your badge slots and tokens can buy, then shows you why.

- **29 GOAT builds plus custom builds.** Every GOAT comes with its real ratings, cap breaker steps and base slot and token budget. Or type in your own build.
- **12 playstyles.** Three-level scorer, Catch-and-shoot sniper, Slasher, Playmaker, Lockdown defender, 3-and-D wing, Post scorer, Rim protector, Glass cleaner, Stretch big, Two-way slasher and All-rounder. Mix in a second style if you play a hybrid.
- **Rec, 3v3, 2v2 and 1v1.** Each mode has its own pop counts, and team-only badges are weighted down in small modes.
- **Loadout optimiser.** It picks the best badge and tier mix for each category, and places your bonus slots and tokens where they help most. Choose "More badges" or "Fewer, higher tiers".
- **Synergy pairs.** It finds the best fuse and reaction pairs for your +1 and +2 slots, valuing reactions by how quickly their fuse pops in your mode. You can also pick pairs yourself.
- **Cap breaker adviser.** It suggests which steps to buy next, each tested against your whole loadout, and lets you track planned and applied breakers.
- **Mode compare.** Shows side by side how your best loadout changes between modes.
- **Badge explorer.** All 53 badges with requirements, your ratings, what the next tier needs, token costs, height limits and pop counts.
- **Your call on any badge.** Pin a tier or set a badge to Never, and everything else is re-picked around it.
- **Save, undo and share.** Builds save on your device, and a share link opens your exact setup for a friend.
- **Pop counter.** Count fuse pops during a game and see when each reaction badge kicks in.

## Install it

**Android (web app).** Open the web app in Chrome, tap the menu, then **Install app** (or **Add to home screen**).

**iPhone or iPad.** Open the web app in Safari, tap **Share**, then **Add to Home Screen**. It opens full screen, works offline and updates itself. (Apple doesn't allow sideloading app files like the APK without a paid developer account, so the Home Screen app is the iPhone version.)

**Android (APK).** Download `BadgeIQ27-v1.3.apk` on your phone (`BadgeIQ27.apk` is always the latest version too) and open it. When Android asks, allow installs from your browser or files app.

Every version works offline once installed, and both update themselves. The web app and the Android app fetch the newest planner whenever they open with internet. The Android app also tells you when a new APK is out. See [CHANGELOG.md](CHANGELOG.md) for what's changed.

## Where the data comes from

| What | Source |
|---|---|
| Badge requirements, height ranges, token costs, height caps | [nba2klab](https://www.nba2klab.com/badge-requirements) |
| Fuse and reaction pairings (1,256 pairs) | [nba2klab](https://www.nba2klab.com/fuse-react-badges) |
| GOAT ratings and cap breaker steps | [nba2klab](https://www.nba2klab.com/goat-builds) |
| GOAT base slot and token budgets | [2KMyPLAYER](https://2kmyplayer.com/goat-builds) |
| Pop counts per mode | BuilderLab's community chart via [2K Film Room](https://2kfilmroom.com/2k27/badge-synergy) |

The badge tier engine matches 2KMyPLAYER's badge list on all 1,537 badge tiers across the 29 GOAT builds. Data was last checked 20 December 2026, and patches can change it. Pop counts are community estimates, not official numbers.

## Report a problem

Spotted a wrong tier, token cost or pop count? Use **Report wrong data or a bug** at the bottom of the app, or [open an issue](https://github.com/nmeaden/badge-iq-27/issues/new/choose). A screenshot of your in-game badge screen helps most.

## For developers

| Path | What it is |
|---|---|
| `index.html` | The whole app in one file, data included. Built from `src/`, don't edit by hand |
| `index.html.sig` | Signature the Android app checks before accepting an update |
| `src/` | `head.html` + `data.json` + `engine.js` + `ui.js` |
| `tools/build.py` | Builds `index.html` from `src/` (and signs it with `--sign KEY.pem`) |
| `tools/refresh_data.py` | Re-downloads the data from nba2klab and 2KMyPLAYER and lists what changed. `--write` saves it |
| `tests/run.mjs` | Data checks, the tier engine against 2KMyPLAYER's 1,537 GOAT badge tiers, and optimiser budget checks. `node tests/run.mjs` |
| `tests/ui.cjs` | Browser smoke test with Playwright |
| `manifest.webmanifest`, `sw.js`, icons | Install and offline support |
| `android/` | The Android wrapper and `build.sh` |
| `BadgeIQ27-v1.3.apk`, `BadgeIQ27.apk`, `version.json`, `CHANGELOG.md` | The signed APK (versioned name, plus a copy under a fixed name for old links), the latest version number the app checks, release notes |

**After a game patch:** run `python3 tools/refresh_data.py`, check the listed changes, then run it with `--write`, run the tests, rebuild and release.

**To release:** bump `VERSION` in `src/ui.js`, run `python3 tools/build.py --sign KEY.pem`, bump the cache name in `sw.js`, and for app changes bump `versionCode`/`versionName` in `android/AndroidManifest.xml` and `version.json`, then run `android/build.sh`. The page-signing key and APK keystore are kept out of the repo. A page pushed without a matching `index.html.sig` still works on the web, but Android app 1.3+ ignores it and keeps its last good copy.

## Licence

The code is under the [MIT licence](LICENSE). The badge and build data is compiled from the sources above and stays theirs.

## Disclaimer

Badge IQ 27 is an independent fan tool. It isn't affiliated with, endorsed by or connected to 2K, Take-Two Interactive or the NBA. All game names belong to their owners, and no official artwork or logos are used.
