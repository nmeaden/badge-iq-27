<p align="center"><img src="icon-192.png" width="120" alt="Badge IQ 27 app icon"></p>

<h1 align="center">Badge IQ 27</h1>

<p align="center"><b>The best badge loadout, synergy pairs and cap breakers for any 2K27 build, worked out for how you play.</b></p>

<table align="center">
  <tr>
    <th>🤖 Android</th>
    <th>📱 iPhone / iPad</th>
  </tr>
  <tr>
    <td align="center"><a href="https://nmeaden.github.io/badge-iq-27/BadgeIQ27-v2.7.apk"><b>Download the app (APK, v2.7)</b></a><br><sub>Open the link on your phone, then tap the file to install</sub></td>
    <td align="center"><a href="https://nmeaden.github.io/badge-iq-27/"><b>Open in Safari</b></a><br><sub>Then tap Share → Add to Home Screen</sub></td>
  </tr>
</table>

<p align="center"><sub>On a computer? <a href="https://nmeaden.github.io/badge-iq-27/">Use it in your browser</a>. No install needed.</sub></p>

---

## What it does

Pick a build and answer a few quick questions (game mode and playstyle, how many cap breakers you have and which you've applied, synergy slots, bonus slots and tokens). Then choose a game mode and playstyle, and Badge IQ works out the strongest loadout your badge slots and tokens can buy, then shows you why.

- **29 GOAT builds plus custom builds.** Every GOAT comes with its real ratings, cap breaker steps and base slot and token budget. Or type in your own build.
- **12 playstyles.** Three-level scorer, Catch-and-shoot sniper, Slasher, Playmaker, Lockdown defender, 3-and-D wing, Post scorer, Rim protector, Glass cleaner, Stretch big, Two-way slasher and All-rounder. Mix in a second style if you play a hybrid.
- **Rec, 3v3, 2v2 and 1v1.** Each mode has its own pop counts, and team-only badges are weighted down in small modes.
- **Why this badge.** Tap any badge to see how Badge IQ scored it for you: your playstyle, your role answers, the mode, and a community rating from dated 2K27 badge guides, with the reason and sources.
- **Copy into 2K.** A tick-off checklist of your pairs and badges to set in the game, which also saves as an image to share.
- **Loadout optimiser.** It picks the best badge and tier mix for each category, and places your bonus slots and tokens where they help most. Choose "More badges" or "Fewer, higher tiers".
- **Synergy pairs.** It finds the best fuse and reaction pairs for your +1 and +2 slots, valuing reactions by how quickly their fuse pops in your mode. You can also pick pairs yourself.
- **Cap breaker adviser.** It suggests which steps to buy next, each tested against your whole loadout, and lets you track planned and applied breakers.
- **Mode compare.** Shows side by side how your best loadout changes between modes.
- **Badge explorer.** All 53 badges with their community grade (S, A, B, C, with a key explaining each), requirements, your ratings, what the next tier needs, token costs, height limits and pop counts.
- **Your call on any badge.** Pin a tier or set a badge to Never, and everything else is re-picked around it.
- **Save, undo and share.** Builds save on your device, and a share link opens your exact setup for a friend.
- **English, Español, Français, Deutsch.** Tap the flag at the top to switch language. Badge names stay in English so they match guides and videos.
- **Pop counter.** Count fuse pops during a game and see when each reaction badge kicks in.

## Install it

### 🤖 Android phones and tablets

1. On your phone, open **[BadgeIQ27-v2.7.apk](https://nmeaden.github.io/badge-iq-27/BadgeIQ27-v2.7.apk)**. It downloads the app.
2. Tap the downloaded file. If Android asks, allow installs from your browser or Files app.
3. Open **Badge IQ** from your home screen.

From then on, the app updates itself. Planner changes arrive when you open it with internet, and it asks you before installing a new app version. Your saved builds are kept. ([BadgeIQ27.apk](https://nmeaden.github.io/badge-iq-27/BadgeIQ27.apk) is always the latest version as well.)

Rather not install an APK? Open the [web app](https://nmeaden.github.io/badge-iq-27/) in Chrome, tap **⋮**, then **Install app** (or **Add to home screen**).

### 📱 iPhone and iPad

The APK file does **not** work on iPhone. Apple doesn't allow app files to be installed outside the App Store, so the iPhone version is a Home Screen web app:

1. Open **[nmeaden.github.io/badge-iq-27](https://nmeaden.github.io/badge-iq-27/)** in **Safari**.
2. Tap the **Share** button (the square with an arrow pointing up).
3. Scroll down and tap **Add to Home Screen**, then **Add**.
4. Open **Badge IQ** from your Home Screen.

It opens full screen like an app, works offline and updates itself.

### 💻 Computer

Just open the [web app](https://nmeaden.github.io/badge-iq-27/) in any browser. In Chrome or Edge, you can also install it from the install icon in the address bar.

See [CHANGELOG.md](CHANGELOG.md) for what's changed.

## Where the data comes from

| What | Source |
|---|---|
| Badge requirements, height ranges, token costs, height caps | [nba2klab](https://www.nba2klab.com/badge-requirements) |
| Fuse and reaction pairings (1,256 pairs) | [nba2klab](https://www.nba2klab.com/fuse-react-badges) |
| GOAT ratings and cap breaker steps | [nba2klab](https://www.nba2klab.com/goat-builds) |
| GOAT base slot and token budgets | [2KMyPLAYER](https://2kmyplayer.com/goat-builds) |
| Pop counts per mode | BuilderLab's community chart via [2K Film Room](https://2kfilmroom.com/2k27/badge-synergy) |
| Community badge ratings (S/A/B/C) | 2K27 badge guides: [Operation Sports](https://www.operationsports.com/here-are-the-best-badges-in-nba-2k27-no-matter-your-build/), [tutorial.games](http://tutorial.games/tier-lists/nba-2k27-badge-tier-list-best-badges-after-the-gameplay-update), [Timesaver.gg](https://timesaver.gg/blog/nba-2k27-best-offensive-badges-by-position). Edit `community` in `src/data.json` |
| Tested impact | [nba2klab badge tests](https://www.nba2klab.com/badges) |

The badge tier engine matches 2KMyPLAYER's badge list on all 1,537 badge tiers across the 29 GOAT builds. Data was last checked 20 December 2026, and patches can change it. Pop counts are community estimates, not official numbers.

## Report a problem

Spotted a wrong tier, token cost or pop count? Use **Report wrong data or a bug** at the bottom of the app, or [open an issue](https://github.com/nmeaden/badge-iq-27/issues/new/choose). A screenshot of your in-game badge screen helps most.

## For developers

| Path | What it is |
|---|---|
| `index.html` | The whole app in one file, data included. Built from `src/`, don't edit by hand |
| `index.html.sig` | Signature the Android app checks before accepting an update |
| `src/` | `head.html` + `data.json` + `lang.json` + `i18n.js` + `engine.js` + `ui.js`. Translations live in `lang.json`: English text as the key, with `{}` for numbers and names |
| `tools/build.py` | Builds `index.html` from `src/` (and signs it with `--sign KEY.pem`) |
| `tools/refresh_data.py` | Re-downloads the data from nba2klab and 2KMyPLAYER and lists what changed. `--write` saves it |
| `tools/fetch_tests.py` | Re-downloads nba2klab's 2K27 badge test results (Tested impact). `--write` saves them |
| `tests/run.mjs` | Data checks, the tier engine against 2KMyPLAYER's 1,537 GOAT badge tiers, and optimiser budget checks. `node tests/run.mjs` |
| `tests/ui.cjs` | Browser smoke test with Playwright |
| `manifest.webmanifest`, `sw.js`, icons | Install and offline support |
| `android/` | The Android wrapper and `build.sh` |
| `BadgeIQ27-v2.7.apk`, `BadgeIQ27.apk`, `version.json`, `CHANGELOG.md` | The signed APK (versioned name, plus a copy under a fixed name for old links), the latest version number the app checks, release notes |

**After a game patch:** run `python3 tools/refresh_data.py`, check the listed changes, then run it with `--write`, run `python3 tools/fetch_tests.py --write` for new badge tests, run the tests, rebuild and release.

**To release:** keep one version number everywhere (the tests check this). Bump `VERSION` in `src/ui.js`, run `python3 tools/build.py --sign KEY.pem`, bump the cache name in `sw.js`, and for app changes bump `versionCode`/`versionName` in `android/AndroidManifest.xml` and `version.json`, update the APK link in this README, then run `android/build.sh`. The page-signing key and APK keystore are kept out of the repo. A page pushed without a matching `index.html.sig` still works on the web, but Android app 1.3+ ignores it and keeps its last good copy.

## Licence

The code is under the [MIT licence](LICENSE). The badge and build data is compiled from the sources above and stays theirs.

## Disclaimer

Badge IQ 27 is an independent fan tool. It isn't affiliated with, endorsed by or connected to 2K, Take-Two Interactive or the NBA. All game names belong to their owners, and no official artwork or logos are used.
