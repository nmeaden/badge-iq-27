# Changelog

Badge IQ 27 uses one version number for the planner and the Android app. The app checks `version.json` on the site each time it opens.

## 2.7 (23 Dec 2026)
- **Badges show sooner.** Once a build is picked, the top of the page shrinks to a slim bar: player card, a mode and playstyle button that opens the menus, the stage tracker, Undo and Start over. On a phone the first badge is now about one screen down instead of two, and the Loadout page is about 40% shorter.
- **Tidier badge rows.** Rows no longer have a menu squeezing the badge name. Tap a badge to pin a tier or set it to Never in its panel, alongside why it was picked.
- **Copy into 2K.** A checklist of your synergy pairs and badges by category, with tick boxes for setting them in the game. Ticks are kept on the device. Save it as an image to share, or copy it as text.
- **What changed.** After you change your style, mode, pins or answers, the Loadout lists the badges added, dropped and moved to another tier.
- **Shorter setup.** Pick your mode and playstyle and tap Show my loadout. The other questions are under Improve accuracy at the top of the Loadout, each opening on its own and showing your current answer. Setup buttons stay pinned to the bottom of the screen.
- **Stage tracker moved** from floating over the page into the slim bar.

## 2.6 (21 Dec 2026)
- **Scored with tested data.** For the 17 badges nba2klab has tested tier by tier, each tier is now worth what the test measured (mixed 70/30 with the usual curve to smooth out noise). For example Set and Fire gives about half its gain at Bronze, while Handles for Days gives little until Hall of Fame. The badge sheet shows the numbers.
- **More badges fills your slots.** In More badges, every equipped badge also counts +4, so slots are no longer left empty while tokens could fill them.
- **Checked against a real loadout.** A real in-game AE loadout is now a permanent test (`tests/real_loadouts.json`): with the same build, budget and answers, Badge IQ picks 22 of its 28 badges and uses every slot. Before these changes it picked 23 but left 2 to 3 slots empty. The differences are close calls between badges of similar value (Float Game, Ghost Stepper, Dimer and Flash against Paint Prodigy, Unpluckable and Pick Dodger).
- **Paint Prodigy is now grade A, not S.** Only one guide made it a top pick for everyone; the other did so for centers only.

## 2.5 (21 Dec 2026)
- **Why this badge, easier to find.** Every loadout row now ends with a blue reason (such as "Core badge for your style ›" or "Why benched? ›") that opens the badge's explanation. A tip at the top of the Loadout points it out until you tap Got it. Asked for by Nick.

## 2.4 (21 Dec 2026)
- **Grades on the badges page.** Every badge on All badges shows its community grade (S, A, B, C, or – for not rated). "What the grades mean" explains each grade and how much it changes a badge's score, and a new filter shows one grade at a time. Asked for by Nick.

## 2.3 (21 Dec 2026)
- **Smarter badge picks.** Every playstyle used to score all its core badges the same, so a cheaper badge could push out a top pick (a slasher with 98 Driving Dunk who likes dunks and layups didn't get Posterizer). Badges now also carry a community rating from dated 2K27 badge guides (Operation Sports, tutorial.games, Timesaver.gg): S x1.5, A x1.3, B x1.12, not rated x1, C x0.8. Posterizer is now equipped for that slasher in 570 of 576 setups tested.
- **Why this badge.** Tap any badge name to see its score for you worked out: playstyle (core, strong, useful), your role answers, the mode, the community rating with its reason and sources, the tier your ratings unlock, and why it was equipped or benched. Each loadout row also gives a short reason, and community ratings show as S/A/B/C tags.
- **Guide.** New topic "Why Badge IQ picks a badge".

## 2.2 (20 Dec 2026)
- **Tested impact.** Tap any badge name to open its details. 17 badges show nba2klab's 2K27 test results tier by tier (for example Static Middy: 46.7% with no badge, 53% at Bronze, 67.2% at Legend), with the change from no badge and your tier marked. Badges with a test are tagged Tested on the Loadout. `tools/fetch_tests.py` refreshes the numbers.
- **Stage tracker.** A small floating bar at the bottom shows your stage (Pick a build, Setup, Your loadout, Fine-tune). Tap it to see what each stage is for and jump to it.

## 2.1 (20 Dec 2026)
- **Opens fresh every time.** Badge IQ now always opens on the start screen. "Continue where you left off" reopens the last build you had open.
- **Start over.** A Start over button at the top (and on Build & budget) clears the current build and goes back to the start screen. Undo brings it back.
- **Saved builds.** Saved builds show the date and time, and can be opened, renamed, shared as a link or deleted, from Build & budget or straight from the start screen. Undo brings back a deleted build. Up to 50 are kept on the device.

## 2.0 (20 Dec 2026)
- **How it works.** A new section in the Section menu explains every part of Badge IQ: getting started, the setup questions, playstyle and role, specializations, loadout, pins and Never, synergy pairs, pop counter, cap breakers, mode compare, all badges, build and budget, languages and updates, and where the data comes from. It has a search box.
- **How this works buttons.** Every screen (and every setup step) has a button that opens the guide straight at its topic. Close it to carry on where you were.

## 1.9 (20 Dec 2026)
- **Your role on the court.** A new setup step after "How you play" asks how you play each area: rebounding (offensive boards, defensive boards, or both), defense (on the ball, inside and rim, or both), finishing (dunks, layups and floaters, post moves), shooting (catch and shoot, off the dribble, quick no-dip release, deep range) and playmaking (ball handler, passer, off the ball). Each area also has "Not much". Badge IQ favours the badges for what you pick and goes easy on the rest. "Fill in typical" suggests answers for the build's position, and any area left blank goes by your playstyle. Suggested by a tester.

## 1.8 (20 Dec 2026)
- **Build specialization rewards.** Setup has a new step: pick your specialization (Finishing, Shooting, Playmaking, Defense, Rebounding or Physicals) and the highest goal you've completed. Every discipline gives the same badge rewards (from nba2klab): goal 7 is 1 bonus slot and 4 bonus tokens, goal 8 is 1 bonus slot and 5 bonus tokens, goal 9 is 2 cap breakers for that discipline, goal 10 is a +2 synergy slot for that discipline. Badge IQ fills these into the bonus, cap breaker and synergy answers without counting them twice.
- Specialization cap breakers are planned only on that discipline's ratings or Free Throw, and the specialization +2 synergy slot only fuses a badge from that discipline. The setup also shows whether the build meets the specialization's unlock rule.

## 1.7 (20 Dec 2026)
- **Languages.** A flag button at the top switches between English, Español, Français and Deutsch. It picks your phone's language the first time. Attributes, categories, tiers, playstyles and badge descriptions are translated; badge names stay in English so they match guides and videos.

## 1.6.2 (20 Dec 2026)
- **Fixed:** on phones the Section menu opened below the bottom of the screen, so it looked like nothing happened. Opening it now scrolls it into view.
- **Attributes first.** Build & budget now starts with your height and attributes, then budget, saves and build picker.

## 1.6.1 (20 Dec 2026)
- **Fixed:** the Section menu opened behind the page, so its list couldn't be tapped. It now opens in place, pushing the page down.
- **Android app:** steadier on tablets (split screen and resizing), and the update pop-up no longer tries to appear while the app is closing.

## 1.6 (20 Dec 2026)
- **"How you play" is now the first setup step.** Pick your game mode and playstyle (each with a short description), and optionally mix in a second style, before the cap breaker, synergy and bonus questions.

## 1.5.1 (20 Dec 2026)
- **Android app 1.5.1.** The APK now carries the same version number as the planner, so the download name matches what you see in the app.
- The "which cap breakers have you applied?" answers now show the attribute boost (+2, +4 …) and the rating it gives, instead of step counts.

## 1.5 (20 Dec 2026)
- **"How many cap breakers do you have?"** is now the first setup question. Badge IQ plans the best way to spend them before showing your loadout. Add more any time with the +1 / +5 / +10 buttons on the Cap breakers section.
- **Section menu.** The sideways-scrolling tabs are replaced by one clear menu button that shows where you are. Tap it for a list of every section with a one-line description.

## 1.4 (20 Dec 2026)
- **Setup questions.** After you pick a build, Badge IQ asks which cap breakers you've already applied, how many +1 and +2 synergy slots you have, and your bonus badge slots and tokens, then builds the loadout from your answers. Skip it any time, or answer again from Build & budget.
- **Loading screen.** A bouncing ball while your loadout is worked out.

## 1.3.1 (20 Dec 2026)
- **iPhone and iPad.** On Safari, the start screen now explains how to install Badge IQ (Share, then Add to Home Screen). Home Screen installs get the name "Badge IQ", a proper status bar and room for the home bar. Works offline and updates itself like the Android version.

## 1.3 (20 Dec 2026)
- **Pop counter tab.** Tap +1 each time a fuse badge pops in a game and see when its reaction badge is boosted. Counts survive closing the app; "New game" resets them.
- **Share links.** "Copy share link" gives a normal link that opens the exact build for anyone. Old share codes still load.
- **Report a problem.** A link at the bottom opens a GitHub issue with your version and build filled in.
- **Signed updates (Android app 1.3).** The app only accepts a downloaded planner update if it carries Badge IQ's signature, so a tampered page can't reach installed phones.
- **For developers.** MIT licence, automated tests (`tests/`), a data refresh script that re-pulls nba2klab and 2KMyPLAYER and lists what changed after a patch (`tools/refresh_data.py`), and a build script (`tools/build.py`).

## 1.2.1 (20 December 2026)
- Custom builds now show a clear notice that you have to enter your own attributes, height, badge budget and cap steps from the game, since the app can't check the builder's limits.

## 1.2 (20 December 2026)
- The Android app updates itself. Each time it opens with internet, it loads the newest planner from the site and saves it for offline use.
- The Android app tells you when a newer APK is out and offers the download.
- The version number shows at the bottom of the page.

## 1.1 (20 December 2026)
- Opens on a "Pick a build to start" screen instead of a default build.

## 1.0 (20 December 2026)
- First release: 29 GOAT builds and custom builds, 12 playstyles, Rec/3v3/2v2/1v1, loadout optimiser, synergy pairs, cap breaker adviser, mode compare and badge explorer. Web app and Android APK.
