# Work log

Shared between Claude Code and Codex. Newest entry at the top.
Read this before you edit. Add an entry before you start, and update it when you finish.

## 2026-12-21 23:53 | Claude | done
Task: Release KG Realms 0.99.38 (right-click shop menu).
Files: module.json, CHANGELOG.md, dist
Result: Released v0.99.38, commit 97c2672. npm test 1133 pass, 2 skipped. Published manifest and zip downloaded and checked.
Left: None.

## 2026-12-21 23:01 | Claude | done
Task: Right-click shop menu on pins (as KG Cities); shop opens for selected players, else all connected. KG Peddler Storefront on all themes (in Documents/Codex/2026-12-21/gi).
Files: scripts/peddler.mjs, scripts/ui-card.mjs, scripts/local-maps.mjs, scripts/main.mjs, styles/realms.css, tests/peddler.test.mjs, CHANGELOG.md
Result: Menu on realm and local map pins, view as any player character, new who-shops rule, queue notice. npm test 1133 pass, 2 skipped. Live in kg-scratch (v14) with real mouse and two players: all pass. No version bump, no commit.
Left: Release when asked. Not run on Foundry v13 (Peddler needs v14). Test world and installed modules restored.

## 2026-12-19 | Claude | done
Task: Peddler integration: GM double-click on a pin whose linked actor is a Peddler shop opens the shop via the Peddler API.
Files: scripts/peddler.mjs (new), scripts/ui-card.mjs, scripts/local-maps.mjs, scripts/main.mjs (socket), tests/peddler.test.mjs (new), CHANGELOG.md (Unreleased section)
Result: GM double-click on a shop pin sends socket peddler-open to every active player owning a token (or a party token member) on the scene; each player's client calls api.openShop({shopUuid}). GM gets api.openShopSettings. No range (Peddler has none). Hooked into realm pin double-click (ui-card) and local Note _onClickLeft2. Shift skips it. npm test: 1129 pass, 2 skipped. No version bump, no build, not committed.
Live test (Foundry 14.371, kg-scratch, Peddler 1.1.2 now installed locally): GM double-click on a Waterdeep local pin linked to a test shop opened the shop vignette for Test Player (present only through a party token) and Peddler Shop Settings for the GM; Shift+double-click and a player's double-click sent nothing; no errors. Test data and kg-scratch module config restored; installed kg-realms put back to 0.99.36.
Release: 0.99.37 (module.json, CHANGELOG). npm test 1129 pass, 2 skipped. Built dist/kg-realms v0.99.37.zip and patch (15 files since v0.99.32). Commit f46f607 pushed to main; GitHub release v0.99.37 (latest) with 4 assets, latest manifest reads 0.99.37.
Left: Realm map pin path not tested live (kg-scratch has no realm map). debug.log and work/ untracked, not mine.

## 2026-12-18 10:30 | Claude | done
Task: Local place pins cannot be dragged in the Places editor on v14: marker and control icon drift ~100 units from the note's position (icon.x -100.85 with pivot 32), so the editor's hit test at note.x/y misses. Anchor the icon centre to the note origin. Release 0.99.36.
Files: scripts/local-maps.mjs (iconAtScale), tests/local-marker-pivot.test.mjs, module.json, CHANGELOG.md, dist/
Result: iconAtScale centres on the note origin (0,0) instead of reading the centre back from the icon. Built dist/kg-realms v0.99.36.zip and patch (since v0.99.32). npm test: 1122 pass, 2 skipped. Commit 696e634 pushed to main; GitHub release v0.99.36 (latest) with 4 assets, latest manifest reads 0.99.36.
Left: Not yet verified live (diagnosis confirmed by console on Foundry 14.371). debug.log and work/ untracked, not mine.

## 2026-12-18 00:44 | Codex | done
Task: Publish KG Realms 0.99.35 with seasonal local map image pickers.
Files: module.json, CHANGELOG.md, dist/, WORKLOG.md, seasonal picker code and test.
Result: Built full and patch ZIPs for 0.99.35. npm test: 1120 passed, 2 skipped. Pushed 3dd6c2f and published v0.99.35. Verified four GitHub assets and the latest updater manifest.
Left: Live Foundry verification. Existing untracked debug.log and work/ left alone.

## 2026-12-18 00:41 | Codex | done
Task: Add summer and winter image pickers to Local map settings.
Files: scripts/local-maps.mjs, scripts/local-map-renderer.mjs, tests/local-season-navigation.test.mjs, WORKLOG.md
Result: Added pickers and immediate season refresh. npm test passed (1120 passed, 2 skipped). No version built or commit made.
Left: Live Foundry verification. Existing untracked debug.log and work/ left alone.

## 2026-12-17 15:30 | Claude | done
Task: Release 0.99.33 and 0.99.34 (with kg-transit 4.10.0).
Files: WORKLOG.md
Result: Pushed main (75347b3..d1a1bdc). GitHub releases v0.99.33 (target f321168, not latest) and v0.99.34 (latest), 4 assets each; latest manifest reads 0.99.34.
Left: Untested in Foundry. Live server needs the updates installed. debug.log and work/ untracked, not mine.

## 2026-12-17 14:45 | Claude | done
Task: KG Transit stations as settlement travel places; Board opens on arrival at a station; party members exposed for KG Transit; settlement travel guard against KG Transit party rides. Paired with kg-transit 4.10.0.
Files: scripts/city/hud.mjs, scripts/city/ui.mjs, scripts/city/transit.mjs, scripts/city/stations.mjs (new), scripts/main.mjs (api.parties.members), styles/realms.css, tests/city-transit-stations.test.mjs (new), tests/city-transit.test.mjs, module.json, CHANGELOG.md, dist/
Result: Built dist/kg-realms v0.99.34.zip and patch (11 files since v0.99.32, covers 0.99.33 too). npm test: 1119 pass, 0 fail. Committed on main, not pushed. 0.99.33 also committed, not pushed or released.
Left: Untested in Foundry (v13 and v14). Push and GitHub releases for 0.99.33/0.99.34 await approval. Players see stations but cannot "Ask to go" to one (asks are note based). debug.log and work/ untracked, not mine.

## 2026-12-17 14:10 | Claude | done
Task: Coach view black: cityCarriageSound no longer registered (fleet.install dropped it), sound() throws and kills the draw loop. Ship city-carriage.ogg as the default ride sound.
Files: scripts/city/fleet.mjs, scripts/city/transit.mjs, scripts/city/ride-view.mjs, tools/package.py, .gitignore, assets/media/city-carriage.ogg, tests/release-media.test.mjs, module.json, CHANGELOG.md, dist/
Result: fleet registers cityCarriageSound (default CARRIAGE_SOUND, the shipped .ogg); ride-view loop survives a sound error. Built dist/kg-realms v0.99.33.zip (56 MB) and patch (6 files since v0.99.32, 47 MB). npm test: 1112 pass, 0 fail. Committed on main, not pushed, no GitHub release.
Left: Push and release 0.99.33 await approval. KG Transit still keys party boarding and station travel on kg-cities (separate repo, next). debug.log and work/ untracked, not mine.

## 2026-12-17 13:19 | Claude | done
Task: Release 0.99.32 (the clearAsks fix).
Files: module.json, CHANGELOG.md, dist/, WORKLOG.md
Result: Built dist/kg-realms v0.99.32.zip and dist/patch/kg-realms v0.99.32 patch.zip (3 files since v0.99.31). Commit 13d0d37 pushed to main; GitHub release v0.99.32 with 4 assets, latest manifest reads 0.99.32. npm test: 1111 pass.
Left: Live server needs the update installed. debug.log and work/ untracked, not mine.

## 2026-12-17 13:15 | Claude | done
Task: Settlement travel to a blank spot (no place) fails at Set off: CityHud.clearAsks(undefined) reads .scene of a missing ask.
Files: scripts/city/hud.mjs, tests/city-clear-asks.test.mjs (new), WORKLOG.md
Result: clearAsks returns when there is no place; a?.scene. npm test: 1111 pass, 0 fail. Committed on main, not pushed.
Left: Not released. Version not bumped (0.99.31 is the last release). Live server still runs the bug until a release is installed. WORKLOG.md, debug.log and work/ were untracked before this; only WORKLOG.md added now.

## 2026-12-16 16:40 | Claude | done
Task: v14 local map pins: markers drawn offset from Foundry's note hit area (ControlIcon pivot). Patch release 0.99.31.
Files: scripts/local-maps.mjs (iconAtScale), tests/local-marker-pivot.test.mjs, module.json, CHANGELOG.md, dist/
Result: built 0.99.31 (patch --since v0.99.30, no local v0.99.30 tag exists). Commit ade1a4b pushed to main; GitHub release v0.99.31 with 4 assets. npm test: 1108 pass, 0 fail.
Left: commit author shows "Codex" (copied from previous commit, no git identity set in shell). debug.log and work/ untracked, not mine, left alone.
