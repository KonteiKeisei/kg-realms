# KG Realms changelog

## 0.99.38: right-click a shop pin

- Right-click a pin whose linked actor is a Peddler shop for a menu, as in KG Cities: open the shop for the selected players or for everyone, view it yourself as any player's character, or open its Shop Settings and actor sheet. GM only.
- Changed: who a double-click opens the shop for. With characters or a party token selected, only their players get it. With none selected, every connected player gets it, wherever their tokens are. (0.99.37 opened it for the players with a token on the scene.)
- Each player shops as the selected character, or as their own. A player with no assigned character shops as one they own.
- Peddler's Shop Queue, on by default, lets one player in at a time. The GM is told when it holds players back; turn it off in the shop's settings to let everyone in at once.
- With no player connected to shop, the GM sees the shop as the selected character or a player's.

## 0.99.37: Peddler shops on pins

- Peddler integration. When a pin's linked actor is a Peddler shop, the GM's double-click on that pin (realm map or local map) opens the shop for every player on that scene, each on their own screen. A player counts when they own a token on the scene, or a member of a party token there. The GM gets Peddler's Shop Settings window, whose Queue and History tabs show who is shopping and what they trade.
- Shift+double-click still opens the place card. Players' own double-clicks, actors that are not shops, and worlds without Peddler see no change.

## 0.99.36: local map pins can be dragged again

- On Foundry v14, a local map's place markers could sit well off their real position (about a marker and a half up and to the left). The Places editor looked for them where they really were, so pressing a marker did nothing and it could not be dragged. Markers are now always drawn on their place's position, on v13 and v14.

## 0.99.35: Seasonal images in Local map settings

- Choose summer and winter images from Local map settings. With Seasonal snow enabled, KG Realms switches to the winter image when snow covers the place on the realm map or Calendaria reports snow on the scene.
- Saving applies the current image. Clear either field to disable switching for that local map.

## 0.99.34: KG Transit stations are places to travel to

- With KG Transit 4.10, its stations show among the places in settlement travel: in Nearby and the search, with their lines, and clickable on the map when choosing where to go. Send the party to one and, when it arrives, KG Transit's Board window opens with that party chosen. If it cannot open there (another GM runs KG Transit, or you are viewing another scene), a notice says where the party is.
- KG Transit now treats KG Realms parties as parties (it only knew KG Cities before), so boarding at a station finds the party token and its members, instead of "No player-owned characters have tokens on this scene". This part needs KG Transit 4.10.
- Settlement travel waits while a KG Transit ride or flight runs the clock. The old check read a setting KG Transit no longer uses once parties ride separately.

## 0.99.33: The coach view draws again, with its sound

- The coach view stayed black for the whole ride. Since settlement travel moved to one trip per party, the "Carriage ride sound" setting was no longer registered, and reading it stopped the view before it drew anything. The setting is back in Configure Settings, and a sound problem can no longer blank the view.
- The carriage ride sound now ships with KG Realms and plays by default. Choose another file in the setting, or clear it for a silent ride. A world that had already cleared it stays silent.

## 0.99.32: Travel to a spot on a local map

- Setting off to a blank spot on a local map (not a place) failed with "Cannot read properties of undefined (reading 'scene')" and the trip never began. It now sets off.

## 0.99.31: Local map pins line up on v14

- On Foundry v14, local map pins were drawn half an icon away from where hover and clicks register, so hovering, clicking and dragging pins missed, worst on maps with large markers. Markers now sit on their hover and click area again. Foundry v13 is unchanged.

## 0.99.30: Hide the panel palette button under Atlas

- Floating panels hide the Appearance shortcut while using 3DS:ATLAS. Glass opacity and blur are available in KG Realms settings.

## 0.99.28: Default to 3DS:ATLAS when enabled

- KG Realms uses the Atlas palette by default when 3DS:ATLAS is enabled. A saved Window theme preference takes precedence.

## 0.99.27: 3DS:ATLAS window themes

- When 3DS:ATLAS is active, choose it under KG Realms' Window theme setting and configure the KG Realms palette in Atlas. Window glass opacity and blur still use the KG Realms settings.

## 0.99.26: Compendium NPC drops

- Drag an NPC directly from an actor compendium or compendium search onto a party sheet. KG Realms accepts the drag before the sheet processes it and imports the NPC if the world needs a copy.

## 0.99.25: Add NPCs to parties

- Add NPCs to either the main party or a split party by dropping a world NPC, a scene token, or a compendium NPC on the Members tab. The party sheet menu also has an Add NPC picker for world actors.

## 0.99.24: Realm party splits

- Parties split on a realm map start at the same location. Parties split while away also share the same starting point when they return to the realm map.
- Merge party accepts drags from member portraits. Double-click a card to move it, or use the arrow keys to move the selection.
- Drag members between split party sheets or reorder them in a sheet. Use Place Party Token in the Actors sidebar to replace a deleted realm token.

## 0.99.23: Faster route editing

- Numbered stops, route points, camps, and encounters stay visible while you drag. The route stays on the map while a dashed line shows where the selected point connects.
- Route edits recalculate after a short pause. Finish route applies pending changes immediately. Inserting a route point and dragging it into place are one undo step.

## 0.99.22: Calendaria companion settings

- Companion setup lists unavailable Calendaria settings in its review dialog. Apply the supported settings or keep your current settings to finish setup without a recurring startup error.

## 0.99.21: quieter with Midi-QOL

- Fixed: with Midi-QOL 14.7, KG Realms set off a Midi-QOL deprecation warning while finding parties on a scene. It reads a token's actor the way Midi-QOL now asks, before Midi-QOL 14.9 drops the old way.

## 0.99.20: cleared journeys come back

- Clear route and Back to the start keep a copy of the journey first (route, encounters, progress; the last five per party). Restore a cleared journey, on the empty travel panel, brings one back. A trip under way comes back paused where the party was.
- The skip buttons' tooltips name what comes next: the next encounter and the party that meets it, and the party that rests first. The "party moves as time moves on" hint is gone.

## 0.99.19: several parties in order

- Party pills in the travel panel show each member's portrait, with names on hover. The GM sees an icon on a party waiting at an encounter or at camp. Players no longer see that an encounter waits.
- Skip to next encounter and Skip to next camp work across every party: time moves on to whichever party's stop comes first, and that party's tab comes up. While a party waits, the skips stay off and say which one.
- A party not in front no longer makes camp by itself. It stops at camp and waits, and the GM is told. When the party in front breaks camp, the held camp comes up next, counted from the hour that party stopped. Watches already past roll at once.
- Moving time on an hour or more says so when it starts and when it ends.
- Choosing Run encounter from another party's encounter notice opens its tab, and its card and Perception request come from there once.
- The scene navigation bar hides while combat runs, so it no longer covers the combat tracker.
- Fixed: outside combat, KG Realms stopped other modules from seeing that a scene had finished loading on Foundry 14 (FXMaster region filters, Monk's Active Tiles, Sequencer and more).

## 0.99.18: Foundry 14

- Marked compatible with Foundry 14, after a review against Foundry 14.371 and dnd5e 6.1. Foundry 13.351 still works.

## 0.99.17: Flash Token Bar starts on PCs

- Flash Token Bar 5e opens on its PCs tab on a fresh load and every time the scene changes, on every scene. Before, a scene with a party token switched it to the Groups tab. A tab you pick still holds until the next scene.

## 0.99.16: Foundry update link

- Corrected the module download URL used by Foundry's updater.

## 0.99.15: tracker preview button

- The player preview button fits its label on one line beside the Close button.

## 0.99.14: journal-led skill challenge tracker

- The tracker gives the GM four controls for marking and moving between stages. The shared banner shows running totals against their limits and briefly announces each completed stage.
- Stages are created as needed. Earlier tallies can be revisited, and each new stage advances world time once.
- The structured builder and its existing challenges remain available.

## 0.99.13: skill challenge effect targets

- Stage removal and affected checks use checkboxes. A modifier can target multiple checks.
- Approach and ending damage can target a specific actor dropped from the sidebar or a compendium.

## 0.99.12: Epic rolls in test drafts

- Test drafts open the Epic presentation. Flash and ordinary rolls post labeled results to chat while challenge progress, time, and effects stay isolated.
- Removed the player-facing spell request form.

## 0.99.11: skill challenge drag and placement

- Party chips can be dragged directly onto an approach to add and assign the character.
- Manually positioned challenge panels stay where they are dragged.

## 0.99.10: approach-based stage removal

- Approach outcomes can remove later stages from the active challenge. The same options are available when creating a Something else approach during play.

## 0.99.9: Epic approach rolls

- Drag actors onto an approach and use its Roll button to launch Epic. Flash calculates the single result that counts toward the challenge.
- Drop an actor on Something else to create a named approach. Other actors can join that card, and the Something else drop target stays available.
- KG Styles conversation blocks use readable text in both the builder preview and the running challenge.
- The runner docks below the stage banner. The GM controls can be resized independently.

## 0.99.8: skill challenge branches and group rolls

- Challenge prose supports rich journal editing with KG Styles when installed.
- Approaches can grant advantage or disadvantage on next-stage checks or queue a damage card for the roller or the party.
- Success, Partial Success and Failure can each route to a different stage or end the challenge.
- Group rolls use a leader and helpers and record one mark. The leader breaks a tie.

## 0.99.7: skill challenge banner

- The active banner centers the stage number above the time-slowed message.

## 0.99.6: timed skill challenge stages

- Skill challenges show a pulsing banner with optional ticking while the group resolves actions. Completing a stage shows Success, Partial Success or Failure and advances world time by the stage's duration, six seconds by default.
- Each stage has optional Critical Success and Critical Failure guidance. The GM sees the relevant text after a natural 20 or 1.

## 0.99.5: saved map folder recovery

- Realm maps stream while the browser checks saved map folders. If a folder is unavailable, the map keeps streaming and Manage map files shows the reconnect status.
- Manage map files opens while terrain and folder checks are in progress. Saved downloads can be reused by reconnecting the same folder.

## 0.99.4: portable Region Behaviors

- Companion exports keep KG The Other Region Behaviors optional. Import keeps them when their model is registered and omits them otherwise.

## 0.99.3: custom marker deletion and scrolling

- Custom marker deletion has a separate button beside the marker. The Places tab scrolls with the editor body.

## 0.99.2: close buttons and road tools

- Close buttons use a consistent X and align to the top-right of Realms windows. The Roads tab uses the same column widths for its tools and file actions.

## 0.99.1: compact Map Editor controls

- Travel form styles stay out of the Map Editor. Place actions and fields use compact rows, and Done editing fits on one line in both HUDs.

## 0.99.0: shared Travel and Map Editor HUD

- Travel switches to map editing in the same HUD on realm, regional and settlement scenes. The Realms Scene Controls group collects the tools available for the current scene and user.
- Foundry's KG Realms settings group computer preferences and world defaults by task. Harvest difficulty is under Travel and camp. Scene conversion starts from Make a Realms map.
- Skill challenge GMs can assign an approach by keyboard or drag and drop. The result note sits beside its tracks. Harvest can be hidden while a run continues, and trade profiles preview the replacement before applying it.
- Route planning reuses regional crossing preparation and unchanged land and settlement legs. Realm routes look up nearby road nodes through an index and report a failed leg from the first planning pass.

## 0.98.9: success and failure buttons on their tracks

- Skill challenges: the GM's + Success and + Failure buttons are on the Successes and Failures tracks at the top of the panel, not in the bar at the bottom. The bar keeps the optional note, used by the next one pressed.

## 0.98.8: test a challenge as any character's player

- Test this challenge, players' view: an "As the player of" list picks which character's player you're looking as. Before, it always showed the first character in the challenge, so a roll set up for anyone else could not be seen or tried from their side.

## 0.98.7: checkboxes lined up

- Fixed: in the skill challenge builder's Rules, each checkbox's tick sat off its box. Foundry draws a checkbox as a box and a tick sized by its own checkbox size, and only the box was resized. Both are now the same size. The same fix for the checkboxes in the camp's duties and sharing, and the trade editor's visibility.

## 0.98.6: skill challenges, rolls set up per character

- Each approach is a card in the GM's panel: drag it onto a character to set up that roll for them this stage. Their player sees it at once as skill buttons with their bonus (and the DC if the challenge shows DCs), never the approach's text. Cards can be dropped at any time as the stage goes on, more than one per character.
- A Something else card: dropped on a character, it opens a form on their row. Automatic gives Success and Failure; Roll sets up a roll of your own, any skill or ability check at the DC you choose. Then the note: shown on the card for Automatic, for the GM only with Roll.
- A set-up roll shows on the character's row for the GM, with a button for each skill to roll it (the system's roll dialog) and an Ã— to take it off. The player can roll it from their own box.
- Roll all, in the GM's bar: rolls every set-up roll not yet rolled, one after another, each with the character's best skill on it, no dialogs. It stops as soon as the challenge is won or lost.
- Moving on with rolls set up and not rolled asks first; they're dropped at the next stage. Removing a character drops theirs.
- Gone: the Call for rolls button (0.98.3) and Roll for them. Setting up a roll replaces both.

## 0.98.5: skill challenges, add from the party or drag anyone in

- The add list is the main party only: the player characters in the party tokens on the scene; with none there, dnd5e's primary party; else KG party 1; else the group with the most player characters. Not every character a player owns, and not a wagon or hireling in the party.
- Anyone else: drag an actor from the Actors directory onto the challenge panel. Drag a group to add all its members.
- The add list is one row of small portrait chips, with "Add all", in place of a long list of rows with an Add button each.

## 0.98.4: skill challenges, the GM chooses who takes part

- A skill challenge now starts with nobody taking part. The GM's panel lists who can be added: the characters on the scene, then every character a player owns. Each has an Add button, and there is Add everyone.
- Each character taking part has a remove button (the Ã—). What they already did still counts, and they show under "Who did what" at the end. They can be added back.
- Fixed: Skip could not be undone, and with every character on the scene put in at the start, the only way to leave someone out was to skip them stage after stage. A skipped character now has Undo skip, and they can act again that stage.
- Only those taking part count toward "still to act" and "everyone must act first", and only they get the outcome's effects. A player whose character isn't in sees the tracks, and "The GM is choosing who takes part." until it is.
- Test this challenge starts the same way, with nobody in, so adding, removing and undoing a skip can be tried before a real run.

## 0.98.3: skill challenges that don't guide the players

- Skill challenges: players see only the successes and failures, the stages by number (Stage 1, Stage 2, and so on) and who has acted. The hook, each stage's read-aloud text and title, the approaches, the spells that count and the outcome's text and effects are the GM's alone. The GM still sees everything.
- Call for rolls: each approach in the GM's panel has a Call for rolls button. Only then do the players see its skills or checks (Nature or Persuasion, say) on their own character, with the DC if the challenge shows DCs, never the approach's description. With nothing called, a player sees "Waiting for the GM to call for a roll." Calls clear at the next stage, and a player's roll on an approach not called for is refused. The GM's "Roll for them" can still pick any approach.
- Public chat no longer names stages: a roll's card says "stage 2", and the card when a challenge starts shows only its name and goal, not its hook. "Use a spell instead" no longer suggests the stage's spells to players.
- Test this challenge, in the builder (in place of Preview as a player): runs the draft as it stands, saved or not, in the GM's view. Rolls are quiet, and nothing is saved, posted or applied: an effect's button only marks it tried. A switch shows the players' view of it. With no party tokens on the scene, the player characters stand in. It is off while a challenge is running on the scene.

## 0.98.2: Flash Token Bar 5e, parties always listed

- Flash Token Bar 5e: the parties are always on its Group tab, on every scene, wherever their token is. Any other group (an encounter) shows only when it, or one of its members, has a token on the scene.
- Fixed: every actor and group in the world could show on Flash's bar on every scene. While Flash built its Group tab, its "Only show actors with tokens" setting read as off for everything, so saving Flash's settings window then could store it off. It now reads off only inside Flash's group building, never for its settings window. KG QoL 1.12.1 turns the setting back on.

## 0.98.1: Flash Token Bar 5e parties open

- Flash Token Bar 5e: parties start open, their people listed under them, and a click on one of the people (not only the party) selects the party's token and pans to it, as on Monk's TokenBar.

## 0.98.0: Flash Token Bar 5e

- Parties show on Flash Token Bar 5e as they do on Monk's TokenBar. On a scene with a party token, Flash's bar opens on its Group tab with each party there, folded, with one picture of its people; its people are its members, ready for a roll request. A plain click on a party picks just that party (shift adds), selects its token and pans to it. The same code as KG Cities 0.17.6, so the two work alike when both are active.
- Encounter Perception requests go through Flash Token Bar 5e when Monk's TokenBar is not active (Monk's first, then Flash, then the chat card).

## 0.97.9: watch rolls without the die

- A watch's encounter roll is made in the background and its result shown at once, as a line (such as '3 on 1d4 Â· A quiet watch.', in red when something lurks). The tumbling die and its two-second wait are gone. The die was restarted by every clock redraw, timed against each computer's own clock (so players saw it late, skip or land at once), and redrawn every frame with a shadow over the blurred panel.

## 0.97.8: grouped stops and stop names

- Stops in a row that show the same name share one header on the Route tab, folded, with their number range, how many stops, the miles between them and their days. Open it to see each stop with its own controls. The History tab lists such a run as one line.
- Every stop's card has a **Name** field. A name you give is kept as written and never replaced by the road's name. Stops already behind the party can be renamed too: a name is not part of the route.

## 0.97.7: travel panel tabs and road names

- With four or five tabs (History, and Camp while camped) the travel panel's tabs size to their labels and drop their icons, so 'Encounters' and its count no longer get cut off.
- Stops named only for where they stand ('Near Phandalin', a stop put where the party was) show the road that reaches them and the next named stop, such as 'On the High Road, towards Wave Echo Cave' or 'Overland, swamp, towards Leilon', on the Route and History tabs. Their stored names are kept (hover shows them).

## 0.97.6: travel panel fixes

- Dropdowns in the travel panel open again, and clicking in the panel no longer shrinks it. The panel's redraw could reuse its resize pull tab as the panel body, so every press in the panel started a resize.
- **From here on** (pace and how the party travels) is now always at the top of the Route tab while a journey is under way, not only while the party is moving. A change applies from where the party is.
- **History**: stops already passed move to their own tab, one thin line each (day, stop, miles). The Route tab starts at the way ahead, with a link to the History.
- A stop put where the party stands is named from the road it is on and the stop ahead, such as 'On the High Road, towards Phandalin', instead of 'Near Phandalin'.

## 0.97.5: performance with players online

- Players' clients no longer ask the GM to work the journey out again after every redraw. A live capture with 5 players showed a request about every 0.6 seconds all session, each costing the GM about half a second, so the GM's client was busy about half the time. A player now asks only while the GM's route is missing or out of date.
- A player using the GM's route no longer redraws the whole route on every character change. It took any change to a character (hit points, an item, an effect) for a change of speed, then asked the GM again.
- The GM's client works journeys out again on a character change only when walking speed, load or favored terrain changed, not on every hit point, resource or effect change.

## 0.97.4: pace and way of travel from here on

- While the party travels, the day card has **From here on**: Slow, Normal or Fast pace, and how the party travels. A change applies from where the party is to the end of the journey, until changed again. The way already travelled keeps the pace and way it was travelled with. (The same settings in Setup work the same way during a journey.)
- A wagon or coach journey no longer breaks when a stop is put where the party stands while it is off the road (on the way to or from a stop away from the roads). The leg to or from that stop may leave the road, as the party did. Before, it showed 'No way found' and the route line disappeared.
- Within 6 minutes of a stop, the party counts as at it, so changing a setting there no longer adds another stop beside it.

## 0.97.3: changing pace during a journey

- Changing the pace, hours on the road or the way of travel during a journey now applies from where the party is. A stop marks where they stand, and every leg already travelled keeps the settings it was travelled with. Before, the whole route was retimed: a slower pace turned the hours already travelled into fewer miles, and the party moved back along the route, past camps already made.
- Undo steps from before such a change are dropped, since they would bring back the old timing of the way travelled.

## 0.97.2: travel panel pull tab

- The travel panel and map editor can no longer be made shorter than their header, tabs, pinned rows and footer. A too-short saved height made those spill past the bottom edge, squash the route list and hide the resize grip.
- The resize grip is now a pull tab hanging under the panel's bottom edge, easy to see and grab. Drag it to resize; double-click it to fit the content.

## 0.97.1: skill challenge GM override

- **Something else**: when a character does something no approach lists, the GM clicks "Something else" on their row, notes what they did, and gives it a success or a failure. It counts as that character's act for the stage (even over a pending spell request), uses up no skill, and its note shows on the panel and the summary card. Every stage has it.
- The GM's own **+ Success** and **+ Failure** take an optional note too.
- **The encounter box** on a scene with a skill challenge has a Skill challenge button: it opens the builder, or, while one is under way, brings its panel back up.

## 0.97.0: skill challenges

- **Skill challenges** on a Site or local map (a theater or battlemap scene): the party needs a number of successes before a number of failures, across stages run in order. Open the builder from the Token tools ("Skill challenge"), the Scenes sidebar's menu or Scene Config.
- **The builder**: the name, a hook read aloud at the start, the goal (successes before failures, and partial success from a set number when the last stage ends) and the rules: **No repeats** (a character uses each skill or check once in the whole challenge), **Spells can count** (players can ask; the GM decides), **Show DCs to players**, **Everyone must act** (before a stage can end). Each stage has its read-aloud text and its approaches: one or more skills or ability checks at one DC, and what each does in the scene. A stage can list spells that count, and what an allowed spell does: an automatic success, DC âˆ’2, or advantage. Each ending (full success, partial success, failure) has its text and its effects: items (drop them in), journal entries, damage with a save, exhaustion and time.
- **Import and Export** in the builder save a challenge as a `.json` file and load one back, onto any scene or into another world. An imported challenge's items and journals keep their links; any this world doesn't have are named, and marked "not found" on their outcome, so you can drop in your own.
- **Running it**: one panel at the top for the GM and the players on that scene. Everyone sees the success and failure tracks, the stages, and the stage's text and approaches. Each player picks how their character helps, with their own bonus on each skill (a used one is crossed out), and rolls with the system's dialog. They can ask for a spell to count instead; the GM allows it, lowers the DC by 2, or says it's not enough. The GM sees every DC and everyone's state, rolls for anyone (a character with no player online shows "No player online"), skips anyone, adds a success or failure of their own, moves to the next stage and can end it early.
- **The ending** shows for everyone: full success at the goal, failure at the failure limit, and when the last stage ends without either, partial success from its threshold, else failure. The GM gives items to a chosen character, posts a card with dnd5e's save and damage buttons, adds exhaustion to everyone, moves the clock on, and posts a summary card with who did what and any journal links.
- The challenge is kept on its scene; the one under way is too, so a GM's reload or a player joining late picks it up where it is. Only a GM changes it: a player's roll and spell request go to the primary GM, who checks them.
- Macros: `game.modules.get("kg-realms").api.challenges.open(scene)`, `.run(scene)` and `.end(scene)`.

## 0.96.9: map levels, and the party as its members on Site maps

- Every scene now has a map level: **Realm**, **Region**, **Place** (a local map) or **Site**. A Site is a local map marked as one (a "Site map" checkbox in Scene Config, or "Make site map" in the scene directory) or any scene with no KG level at all: a cave, a tavern, a battlemap. A local map marked Site keeps its places and its way back. Scene Config shows each scene's level.
- On a Site map the party is its members' own tokens, each with their own vision, darkvision and rotation. When the party token is placed there, each member gets a token on a free square around it (not through walls, not on another token; a member already on the scene keeps theirs) and the party token is hidden. It stays as the party's place for travel, the HUD and Monk's TokenBar, and keeps up with the party.
- **Linked**, the members follow whoever is moved (by the GM or by a player), in a line behind them along the squares the leader crossed, so nobody cuts through a wall. A member who would have to cross a wall to join the line (after a deploy, say) stays where they are, with a note saying so. Moving several of one party at once, or anyone in a running combat, moves only those tokens.
- **Deploy** (on a member's HUD, the unlink button) lets everyone move on their own; **Link** joins them up again where they stand.
- **Split or merge** from a member's HUD: select members of two parties to merge them. Whoever is in a party is linked to it, so a split takes its people with it.
- A scene can show the party token instead ("The party on a Site map" in Scene Config): the tokens made for the members go and the party token comes back in the middle of them. If any of them are in a running combat, it asks first. A party token already on a Site map before this version has "Bring out the members" on its HUD.
- Macros: `game.modules.get("kg-realms").api.parties.link(token)`, `.unlink(token)` and `.level(scene)`.

## 0.96.8: party people on Monk's TokenBar, fixed

- The people in each party now show on Monk's TokenBar on Realms scenes, as in KG Cities. In 0.96.5 and 0.96.6 a party that had never been split was not recognised as a party (its party record is only written on a split), so the bar showed the group's own token at most (and only with Monk's "show offline players" on), without the party picture.
- The people also show when KG Cities' copy of this code hooked into the bar first.
- The console says once per scene how many parties and people were put on the bar ("KG parties | Monk's TokenBar: ...").

## 0.96.6: the people in each party on Monk's TokenBar

- On a scene with KG party tokens, Monk's TokenBar lists the people in each party instead of one entry per party. Each party's people sit together, with a small gap before the next party, and the bar updates as parties split, merge or change size. Hovering a person shows their party. Everyone in a party is listed whether or not their player is logged in (before, Monk's hid party entries unless it was set to show offline players).
- Click a person to select their party's token and pan to it (shift-click adds it to the selection, ctrl-click targets it). Double-click opens the person's sheet, or asks their party for a roll when Monk's double-click is set to request a roll.
- Someone with a token of their own on the scene keeps that token's entry.

## 0.96.5: parties on Monk's TokenBar

- On any scene with a KG party token, Monk's TokenBar shows the party as one entry. Its picture shows the people inside the party. Requesting a roll for that entry asks the members, each once, without the party's vehicles.
- Encounter Perception requests go through Monk's TokenBar when it is active, else the chat card as before. Flash Token Bar 5e is no longer used.

## 0.96.4: a camp catching up on watches saves once

- When the clock moves on past several watches by itself (skipping ahead into a night's rest), the GM's client rolls every passed watch's dice and saves them all together, once, with the step the camp goes to: the first watch whose encounter came, else the watch now. Before, each watch was saved on its own, with a two-second dice reveal to wait through for each.

## 0.96.3: players draw the GM's route instead of working it out

- During a journey, the GM's client works out the route (roads, sea passages, timing) and saves the finished plan with the journey, once, whenever it changes. Players' clients draw that plan instead of working out the whole route again themselves on every route or timing change. With no GM online, players work it out as before.
- While a route change is on its way from the GM, players briefly see no route line instead of working it out.

## 0.96.2: skipping ahead moves the party at once

- When the clock moves the journey on (skipping to the next camp or encounter, say), the party's tokens move first. The party members' biome flags, the scene's weather and a hazard found now run alongside the move instead of one round trip to the server after another, with the tokens waiting behind them all.

## 0.96.1: far less server and network load in play; the camp keeps its view on its own scene

- A world's road file is downloaded once per browser. With regional maps linked, it was downloaded again on every journey sync (each clock tick), every route plan and every map draw, by every connected client, which slowed the server for everyone (in one session, 24 downloads in 8 minutes, each waiting up to 2 seconds on the server).
- While the party is on the move, its tokens' positions (and the regional map's party token) go to every connected client at most every 2 seconds of real time, gliding between updates. Before, they went out on every change of the world clock. Stops, camps, encounters, arriving, a big jump in the clock and the GM's own clock advances still move the tokens at once, and a move held back is made when it falls due even if the clock stops.
- A camp's own scene (Go to the scene from the camp) keeps the camp and watch view for everyone, run by the journey on its realm map. It folds to its bar only for an encounter or while combat runs there. Before, going to the scene closed the camp view.
- On the camp's own scene, the GM has the way back to the realm map in the camp view's header and bar: everyone back to the map, or view it alone.
- The encounter box keeps Conclude Encounter and Back to the map visible even when folded, and folds itself to its header while combat runs on the scene (its fold button still opens it).

## 0.96.0: creature harvesting, Provisioning, ration sharing and safer route edits

Includes 0.95.5, which was never published on GitHub.

### Harvesting

- A downed creature's token HUD (0 hit points, dead or defeated) has a Harvest button for the GM. It opens the harvest window with every downed creature on the scene; more can be dropped in from a compendium or the Actors sidebar.
- Parts come from the creature's own sheet: type, size, CR, attacks and damage types, senses, flying speed, traits, spellcasting and legendary actions. Any creature works, homebrew included.
- The party is the party token's members and the player characters with a token on the scene, each once.
- Start harvest opens the harvest's steps on the GM's and the players' screens: a step for each creature, then Done. Each step has Who and what: who leads, who helps, each one's skill (Survival takes 4 off the DC, Medicine 2, Sleight of Hand nothing) and which parts to take. The GM or any player with a character in the party can change it until the GM requests that creature's rolls, so each creature can be set up differently. In the window, drag players onto creatures, or right-click a player to set them as primary or secondary on every creature, to set where each step starts.
- Each part is its own check. A helper's success adds 1, a failure takes 1 off. Failing by 5 or more ruins the part. A failed meat check still gives a quarter, as mangled meat: edible and good for rations, but nobody buys it.
- Players roll their own checks with their bonus on the button; the GM rolls for anyone with no player online. The GM can allow a reroll, or rule any part a success or failure with a reason. Confirm results gives the leader the parts, marks them on the token and goes straight on to the next creature.
- Items are made on the spot, named by rarity and kind ("Uncommon edible meat"), so like stacks with like. Values follow the rarity and the world's Prices setting.
- Finish moves the clock on by the longest share (a moving party halts for that long) and logs the harvest in the window's Log tab, a GM chat card and a Harvests journal with a page a day.
- The harvest's step view is a window like the others: drag it by its header, double-click the header to put it back. It sits below Foundry's windows, so roll dialogs open on top of it.
- Practice run: the same steps on the GM's screen only, rolled quietly. Nothing is given, marked, posted or logged, and no time passes.
- DCs tab: the GM changes the base DC, what Survival and Medicine take off, and each part's difficulty.
- New settings: eat humanoids and giants (off), and meat spoils 3 days after the kill (off).

### Camp

- Provisioning: a new Advanced watches camp task. Survival DC 10 for each character on it. A success preserves up to 20 lb of harvested meat, a failure 10 lb. Every 3 lb makes 1 ration.
- After a Provisioning success, Share the rations lists each party member with a checkbox and how many rations they carry, and one button, Share rations equally. Everyone ticked ends with an equal share; what doesn't divide evenly goes to whoever had fewest. Anyone with Rest Recovery's no food or water trait (`flags.dnd5e.noFoodWater`) starts unticked. Any player in the party can press it; the GM's client does the sharing.
- A camp's rest is always a new day for Rest Recovery, so its long rest asks each character for food and water and runs its daily recovery. Before, a rest that began and ended on one calendar date was sent as no new day, and food and water were skipped.
- Downtime reminder: when a camp reaches Setup camp, each player with a character in the party gets a small window, once per camp, to roll their downtime and say what they are doing, whispered to the GM. A world setting, Camp: downtime reminder, turns it off.

### Routes during a journey

- The way the party has already travelled can't change. An edit to the leg they're on first puts a stop where the party stands now, so the leg so far stays as it was and the edit applies only to the way on. Before, the leg was worked out again from where it began and the party's token moved onto the new line.
- Edits to anything already behind the party are refused with a message, including clicking the route behind them.
- While the GM edits the route or the journey's encounters, changes are worked out and drawn on the GM's screen only. The players get the finished route once, when editing ends, instead of every client working out the whole route again on each click.

### Panels

- Appearance: a palette button before the lock on every panel header changes the window theme, glass opacity and blur on the spot, for your view.
## 0.95.5: static map lights, serialized saves, faster sea routing

- Night lights, gold place glows and settlement lights are static. The realm map no longer redraws 10 times a second at night or with gold places.
- Map search and street search highlights show without blinking, then clear after a few seconds.
- Place, road and waterway saves run one at a time. A second save started before the first finished no longer overwrites it.
- Sea routes between unconnected waters fail immediately instead of searching the whole map. Existing routes are unchanged.
- Open cards and the GM's scene bar no longer redraw on travel position updates.
- The primary GM answers each player's sync requests for a scene at most once every 2 seconds.
- Removed the Watch background setting and its bundled video.
- Carriage ride pictures are tracked in the repository; packaging stops if either is missing.

## 0.95.4: consistent local marker editing

- Drag existing settlement and local-map places directly while the KG Realms Places editor is open, including from token mode. Preview locally and save only coordinates on release. Keep marker IDs, cards, scene links, gates, docks and export data. Double-click a marker to open its card.
- Cancel an unfinished drag with Escape, loss of pointer capture, changing editor tabs, closing the editor, changing scenes or losing GM access. Do not overwrite a position changed by another GM during the drag. Coalesce previews to one animation frame and save once per completed drag.
- Keep KG place markers out of native Journal Notes selection, dragging, configuration and deletion. Protect against Delete and Clear Notes, including bulk deleteAll operations. Ordinary journal notes retain their normal controls. Keep confirmed deletion through the KG editor or place card and preserve internal preset cleanup.

## 0.95.3: Naval Hazards, map animation work and readable card chips

- Add Naval Hazard to the Hazard subtype selectors in the map editor and encounter cards. Place it anywhere on the sea without snapping to roads or requiring a river. Retain perception, reach, linked cards, discovery and visibility controls.
- Trigger Naval Hazards only during sea, shipping-lane and trade-wind travel. Ignore land, flying, river travel and camp encounters. Check the actual sea intervals, including short crossings and separate return passages, using Regional scale where applicable. Keep the daily schedule and journey encounter stops consistent.
- Include permanent Naval Hazards in encounter files and realm exports even when current Travel is excluded. Keep hidden hazards private until discovered.
- Update night flicker only on a map canvas containing its glow layer. Combine glow timers, skip hidden browser tabs and avoid repeated MapLibre camera updates when the view is unchanged. Limit settlement sprite flicker updates to 10 per second, skip offscreen light artwork and avoid resizing unchanged sprites.
- Use an opaque theme surface and matching text for the category chip over hover-card artwork. Preserve the GM-only border and warning. Check ordinary and highlighted chips in all eight themes against light and dark Foundry themes.

## 0.95.2: route marker proportions and dropdown colours

- Give route-number badges equal 24 px width and height, with matching grid columns. Keep the starting-party badge circular and numbered stops square with rounded corners.
- Set opaque option and option-group backgrounds, text and selected-option colours from each KG Realms theme. Prevent Foundry's global light or dark theme from creating unreadable dropdowns, including Holy White.

## 0.95.1: frosted glass interface and compact watch cards

- Apply the approved glass style to Travel, Camp, settlement travel, map and local editors, place and encounter cards, trade, navigation, setup, generation, export/import and progress windows. Use translucent frames, darker inset controls, thin borders, Signika titles and consistent selected states. Keep existing actions, permissions, scene content and travel behavior.
- Add Blue Slate as the default window theme and adapt Chocolate, Oxblood, Royal Blue, Emerald, Amethyst, Iron and Holy White to the same surfaces. Preserve saved theme choices. Start at 75% panel opacity with 8 px backdrop blur. Add client-only opacity and blur controls in module settings, with opaque fallbacks when blur is unsupported.
- Theme KG Realms-owned native dialogs without changing their callbacks or results. Keep GM-only encounter borders orange-yellow. Retain the scrolling travel plan, pinned progress controls, collapsed HUD and compact layers rail.
- Compact practice and live watch-order cards. Put Take a watch and Watch with on one row below the character details. Preserve watch hours, ordering, joining, permissions and fatigue notes; retain larger checkbox targets on touch devices.

## 0.94.9: editable companion worlds and portable settings

- Change a local marker between Place, Gate and Dock directly in the Local Places list or on its card. Keep its position, text, artwork and linked scene; update its travel entrance behavior with its type.
- Permanently delete local and realm places from this world. Remember source identities after local-place renames, preserve deletions across preset reloads and Regional projections, and exclude deleted canonical places from new exports. Existing preset maps keep their edited places, roads, art and effects. Restore deleted preset places only through the explicit restore action. Companion updates no longer reset the GM's calendar selection or edits.
- Include carriage audio settings, the referenced sound file and portable settlement travel settings in companion exports. Preserve settings and bundled audio when re-exporting a companion.
- Use Calendaria's native Export Settings dialog during realm export. Bundle its settings payload, custom weather assets and the requested technical values its current exporter omits. Ask the receiving GM before applying the companion configuration, back up changed settings, and keep later GM changes. Applying a different companion calendar preserves elapsed world time and defers reload until settings finish importing.
- Offer a GM-only Calendaria recommendations prompt for lighting, weather, clock speed, pause/combat handling and rest durations. Explain each proposed change, allow individual selection, and support Maybe later or Keep my settings. Skip the prompt when values already match. Calendaria remains recommended rather than required by KG Realms.

## 0.94.8: companion scene folders and behavior dependencies

- Keep generated realm maps at the Scenes root, put Regional maps in Regional Maps, and place each settlement and its linked interiors together in Places/<place name>. Apply the same folder rules to checklist generation, place-card generation, regenerated copies and compendium imports. Arrange already imported companion scenes once on load, including when the setup prompt was dismissed. Preserve unrelated scenes and later GM folder changes.
- Record the modules required by authored Region behaviors in exported companion manifests, including requirements from linked Regional maps. Preserve the behavior data. Older exports report the affected scene, Region and missing provider before generation when a behavior type is not registered.
- Count only documents Foundry actually creates when filling companion compendiums. Report partial failures and retain failed templates for retry. A rejected scene no longer marks checklist generation complete or produces a successful map count.

## 0.94.7: export history and missing document locations

- Exclude Foundry document import history from export dependency scans, including history on embedded items, tokens and pages. An old source compendium recorded in `_stats` no longer blocks exporting the current content. Keep live documents and their import history unchanged. Required links in descriptions, cards and map data still block export if their targets are missing.
- Include owning documents, embedded IDs, exact fields, preset files and referring scenes for missing document links in the readable repair report and its JSON download.

## 0.94.6: fresh-install setup and V14 rendering

- Show Generate in the Scenes sidebar only when an enabled companion module provides a root realm. Hide it on a clean install, with only manually created realms, or with only Regional definitions. Apply the same check to the generator action. Stop local-map setup from trying an implicit Toril load without any registered realm, and replace private companion examples and developer-only setup errors with generic setup instructions.
- Decode KTX2 artwork with Foundry V14's native Khronos parser while retaining the V13 Basis parser. Preserve shared source buffers and decoded alpha handling. The decoder serves realm terrain, local backgrounds and optimized placed tiles.
- Use native V14 scene-menu labels, visibility checks and click handlers, including the selected row argument. Read and update the starting Level's background when making or reverting realm maps. Retain V13 scene fields and menu contracts.
- Treat a Foundry compatibility maximum of 14 as the whole V14 generation. Keep explicit build ceilings and Foundry-reported incompatibility checks, and identify installed module versions when an update is required.

## 0.94.5: downloadable export repair reports

- Add Download repair report to Export needs repair. Save a JSON file with the readable report, selected export options and failed references for every included realm and Regional map.
- Include owning scene and document IDs, source UUIDs, field paths, embedded sound, tile, note, item and page IDs, and the affected field values. Identify shared custom marker settings separately. This provides the locations needed for targeted cleanup while keeping the world unchanged. Incomplete modules remain blocked.

## 0.94.4: export content choices and asset locations

- List Video Game Music among compatible/integrated optional modules, with installed-module detection and optional enabling. Calendaria remains the recommended integration.
- Add Export current Travel (including encounters) and Export linked Card actors to the module export form. Both start unchecked and apply to the realm and its linked Regional maps. Include saved Travel progress and encounters when selected, with the focused party's route available as the generated scene's default. Player tokens remain excluded. Permanent map hazards remain included.
- Exclude unchecked Card actor attachments and actor links from exported place and encounter cards, including local pins and legacy local-map presets. Keep their readable link labels. Retain actors required by placed scene tokens. Gather only referenced documents so re-exporting an installed companion respects the same choices and leaves excluded actors, their items and their artwork out of the ZIP.
- List every owning scene or document beside a failed file, including the exact field and embedded tile, token, item or page identity. Show referring scenes for actor, item and journal assets. Keep repeated uses visible even when one file is copied once, and record the selected export options in the report. Missing required files continue to block download.

## 0.94.3: local-map build progress

- Show the current background or placed image, its filename, and its saved and verified chunk count. Number placed tiles across the whole build instead of presenting each source as another identical build.
- Show completed sources and accumulated verified chunks with separate current-source and overall progress bars. Report picture loading, preview verification and catalogue verification. Count still images only, and resolve existing previews to their original source pictures.
- Keep the final scene switch separate and reserve overall completion for a successful save. Retain the previous tile selection on failure or cancellation. Detect placed source changes made while the background is building.

## 0.94.2: accept re-encoded tile previews

- Validate rewritten tile previews as decoded images rather than requiring identical file bytes. Accept ordinary PNG/WebP re-encoding while checking aspect, image content and transparency. Reject corrupt images, lost transparency and mismatched previews. Keep byte-exact checks for compressed KTX2 artwork and detail catalogues, with the previous map selection retained on failure.
- Bound MapLibre's requested pixel ratio to the canvas size and GPU limits before creating or resizing the ground and label canvases. Keep the existing 4096-pixel ceiling and avoid requesting oversized canvases on large or high-DPI displays.

## 0.94.1: tile upload readback and Regional map labels

- Use the file path confirmed by Foundry after upload. Verify placed tile previews, compressed chunks and catalogues at their saved locations instead of assuming their requested names. Reject uploads without a confirmed path and retry briefly when a saved file is not yet available. Readback errors include the file path, and failed builds retain the previous map selection.
- Give places linked to Regional maps a point and label at overview zoom, on both Places and Areas. Keep the entry label visible through ordinary POI collisions, retain the custom area border, and avoid a duplicate area label. Hidden places still respect player visibility.
- Show road and trail crossing handles only while the GM is editing. Keep them out of normal search and travel destinations while retaining their routing connections and saved alignment edits. Apply layer choices to both source-image and vector-map place labels.

## 0.94.0: complete map packages and local tile rebuilding

- Export a realm with its linked Regional maps, local maps and interiors, including full scene contents and referenced files. Re-exports retain packaged scenes and documents that have not been generated in the current world. Missing required files block download and appear in a repair report. Large archives use ZIP64.
- Offer a map checklist on first GM load and through Generate in the Scenes sidebar. Show realm, Regional, local and interior hierarchy, select required parent maps, and leave existing scenes intact. Unselected packaged maps remain available from their place cards. Discover the scene catalogue in older exported modules without rebuilding their code.
- Add Regenerate map on linked place cards and Regenerate copy in the checklist. Create a fresh linked copy from the package while retaining the previous scene. Include scene tokens is off by default for regeneration, and selectable in the checklist.
- Add Regenerate local map tiles from Background Image in Configure Scene. Build and verify three compressed detail levels before switching the background. Optimize standard and overhead image tiles separately, preserving each tile's geometry, elevation, sort, transparency and occlusion settings. Keep videos native. Preserve pins, roads, grid, walls, lights and links. Background rebuilding currently requires one Foundry scene level.
- Load optimized placed tile artwork according to zoom and the client's texture budget. Release offscreen display textures, retain small native previews, and keep Foundry's tile meshes and elevation handling. Export the detail catalogues, editable source images and previews with the scene.
- Keep Edit Scene available in Token Controls for scene configuration, including scenes awaiting conversion. Put the map editor in Token Controls on realm, Regional and local maps, with E to open or close it. Retain the Local places shortcut under Journal Notes. The removed Regional setup shortcut stays removed.

## 0.93.13: local-map setup from realm and Regional place links

- Read the same combined place list as map cards, including places inherited from a parent realm. Prefer the viewed map and find an existing scene-to-place link across registered maps before guessing by name. An explicitly supplied map remains authoritative.
- Allow the GM to prepare local maps for hidden places without changing player visibility. Exclude synthetic road-crossing markers from the picker.
- Keep the shared scene link on the canonical place while retaining independent Regional marker positions. Report map-loading failures as loading failures instead of claiming places are missing.

## 0.93.12: local-map conversion with unnamed realm places

- Keep unnamed, blank or invalid-name settlement and site records out of the Make local map picker. These records no longer crash the dialog, and the realm's records remain unchanged.
- Explain when no named, visible settlement or site is available instead of opening an empty place picker. Keep named-place matching, pin conversion and scene linking intact.

## 0.93.11: fit the layer rail to the Travel HUD

- Keep the layer rail within the Travel HUD's height when the HUD is collapsed or resized. Its buttons shrink to fit and return to their normal size when space is available.
- Keep buttons usable on exceptionally short panels with scrolling, and remove the HUD height limit when the rail stands alone. Preserve each viewer's selected filters and fold preference.

## 0.93.10: skip unnecessary integration prompts

- Skip automatic integration setup when all installed integrations are already enabled. Only offer setup when an installed, disabled integration can be enabled with its available dependencies and compatible versions.
- Leave module settings and setup status unchanged when skipping. Manual Review integrations remains available in module settings.

## 0.93.9: first-load integration setup

- On the first active GM load, list installed integrations and mark active ones Already Enabled. Show Calendaria as Recommended and the remaining integrations as Compatible/integrated optionals. Inactive integrations start unchecked.
- Save and Reload enables selected modules and their required installed dependencies, preserves other module choices, saves setup completion and reloads connected clients. Missing dependencies and incompatible versions block activation.
- Maybe Later leaves settings unchanged and offers setup on the next load. Don't Show Again suppresses automatic prompts for the world. Configure Settings > KG Realms > Module integrations > Review integrations reopens setup manually.
- Keep only Calendaria in the package's recommended-module relationship. Other supported integrations remain optional choices in setup.

## 0.93.8: realm exports include linked Regional maps

- Show Export as module on companion realm scenes as well as maps created from an image. Export the current world's edits without converting the companion realm into a homebrew map.
- Include every linked Regional map's scene, data, scale, roads, artwork and referenced documents in the same module ZIP. Give each map its own terrain tile paths so equal source filenames cannot overwrite one another.
- Register the exported Regional worlds automatically. Importing the realm scene brings its Regional scenes with it and restores coverage, alignment, crossing and marker adjustments, and Regional snow choices. Existing links and edits in the destination game world retain priority. Missing linked map data blocks an incomplete export.
- Carry the companion's terrain grid, declared terrain package and compressed local-map artwork into the export. Rewrite local-map catalogues and registry metadata to the exported module's paths, and retain original local images when referenced and available.
- Remove Regional map settings from realm scene context menus. Keep it on linked Regional maps and newly created Regional maps awaiting parent placement.
- Remove the Regional maps toolbar button. Create detailed maps through Make regional map in the scene directory and configure them from their own scene menu.

## 0.93.6: Areas terminology

- Use Areas as the umbrella for Domains and Territories in the place list and map filter rail. Keep Domain and Territory as the individual place kinds.
- Rename Draw region border to Draw area border, and Region place to Area in regional-map setup. Keep Regional maps as the name for detailed maps beneath a realm.
- Display older Region and Macroregion place types as Area without rewriting their source records, coordinates, borders or scene links. Existing saved layer preferences and regional-map settings remain compatible. Foundry Regions keep their core name.

## 0.93.5: GM-only encounter hover cards

- Hover journey encounter dots to preview the correct encounter, with its description, Perception DC and GM notes. Double-click opens its full card. Card references retain the owning scene and party when viewed on a regional map.
- Mark private encounter previews, hover cues and full cards with an orange-yellow outline and a GM only badge. Ordinary encounter cards do not offer player-facing secret-reveal controls.
- Filter private encounter dots and labels out of player map sources, with additional style, hit-test and card-access checks. Queued renders recheck permission, and a local GM role change clears private cards and redraws marker sources. Existing discovered river-hazard visibility and encounter roll/result presentation are preserved.

## 0.93.4: combined map filters, regional scene entry and independent territory borders

- Toggle Places, Realms and Geography independently. Remember the combination per browser, retain older single-filter preferences, and enable a selected place's layer without hiding others.
- Regional place cards and hover previews offer Enter and View for the linked scene. Recognise older outline links and uniquely matching region/map names. A Region place selector explicitly associates a place with a scene; manual scene links retain priority.
- Keep the picture's sizing rectangle separate from the domain or territory's custom border. Advanced alignment preserves saved scene coverage, and the Places editor's Draw region border tool explains which shape it changes.
- Start the editor's place groups collapsed on every visit. Search expands matches temporarily, and clearing it collapses all groups again, including nested groups and the selected place's group.

## 0.93.3: adjustable crossings and independent regional snow

- Save regional crossing-marker coordinate adjustments instead of discarding them during place edits. Realm-side crossing positions remain fixed, and regional roads attached by crossing ID follow the adjusted endpoint.
- Link the original realm crossing to its adjusted regional representation without adding phantom distance or travel time. Planned route display separates the map-alignment transfer from physical roads.
- Regional snow lines are opt-in, off by default, independently of the realm snow switch. Map editor > Snow has an Enable snow line on this regional map checkbox. Each region keeps its own snow configuration.

## 0.93.2: regional map navigation

- Show the existing top map-navigation bar on regional maps, with the parent realm and current region in the trail.
- Preserve the back arrow's view-only behaviour, scene activation controls and GM-only navigation policy. Regional settlements can continue the same scene hierarchy.
- Refresh the navigation trail when regional links change.

## 0.93.1: transparent party surround and GM outline colour

- Remove the dark donut band and inner band edge around party portraits. Keep a single outer outline with a layered additive glow matching the travel trails.
- Add Party token appearance in module settings. The GM chooses one world-wide colour for the outer outline, its glow and all member portrait borders. Changes redraw on clients without reloading portrait images.
- Preserve portrait positions and the central party artwork. Glow uses simple strokes rather than blur filters or an animation timer.

## 0.93.0: rectangular region placement and road crossings

- Choose the detailed map first, then place its aspect-matched rectangle on the parent realm. Drag to move, Alt + mouse wheel to resize, and Use this rectangle to save. Regional scale remains independent. Four-corner registration is automatic; three-landmark refinement remains available.
- Generate named road/trail crossing markers on both maps from parent routes crossing regional coverage. Regional road drawing snaps to these markers. Crossings refresh from the parent road data when maps load or plans are rebuilt.
- Clip realm journey lines and encounter/camp/party overlays to the regional footprint and picture. Trips outside the region no longer appear on its map. Repeated visits render as separate path segments.
- Regional POI coordinates remain independent of realm marker coordinates. Existing maps can be repositioned without rebuilding their tiles.
- Across-country and flying paths can cross any rectangle edge; road/trail endpoints are provided as explicit construction handles. Regional-only waterway routing remains deferred.

## 0.92.3: allow imperfect regional alignment

- Remove the rejection when a realm coverage outline extends outside the aligned regional picture. Cartographers' outlines do not have to match.
- Keep regional distance throughout the selected coverage. Beyond the detailed picture, retain realm roads and terrain as a fallback, split routing at the picture edge, and identify the fallback in the HUD.
- Keep regional token mirrors within the detailed picture. The authoritative realm token and journey continue through unmatched coverage.
- Include the regional setup controls, dialog labels and expanded instructions from 0.92.2. Existing detailed maps can be linked through Regional map settings without rebuilding their tiles.

## 0.92.2: regional setup controls and instructions

- Add Draw regional coverage directly to Map editor > Places, visible before selecting a place. Choose an existing region or name a new one, place its label, and draw its coverage on the map.
- Regional coverage drawing has an explicit Finish closed coverage action. Enter closes it, three corners are required, and cancelling a redraw preserves the previous outline.
- Make regional map now opens a correctly named regional dialog, labels its name field and build action correctly, and explains that parent linking and inherited POIs follow tile creation.
- Expand the setup guide with exact buttons, map clicks and closing actions, including the manual steps for users still on 0.92.0. Missing-outline errors identify the coverage tool.

## 0.92.0: connected regional maps

- Add a regional travel-map type beneath a realm, with independent scale, coverage and three-landmark alignment. Create it from a scene picture with Make regional map, or link an existing map through Regional map settings.
- Combine realm and regional roads in one journey. Regions own distance and terrain inside their outline, including through-travel, reverse travel, several regions and repeated entry/exit. Route selection compares true travel costs, including roads around coverage.
- Share canonical POI metadata while retaining separate marker positions. Inherit parent POIs, optionally publish approximate regional markers to the realm, and find regional destinations from the Travel panel.
- Share the parent journey, camps and party controls across realm and regional views. Regional group-token mirrors follow the selected party during entry and exit. Linked views do not insert an away pause.
- Use regional encounter reach distances and record border transitions in the travel log. The HUD identifies the current scale and opens either map view.
- Save new itineraries at departure so map edits cannot retime active regional travel. Existing journeys retain their earlier calculation. Missing regional data blocks new plans instead of silently using realm distances.
- First version: one regional level, separate non-touching outlines, affine alignment, and realm-based water routes. Regional-only waterway routing and automatic cross-map boat suggestions are deferred. Setup and validation details are in docs/regional-maps.md.

## 0.91.4: journey, map and panel fixes

- **Fixed:** background journeys use their own world's coordinates and distance scale, including shoreline and lake checks, when the GM views another world.
- **Fixed:** switching worlds pauses an active map download after its current transfers finish. Saved files can be resumed later. Late manifest responses and queued tile requests retain the correct world and file source.
- **Fixed:** overlapping map rebuilds cannot overwrite each other's tile files. Regeneration runs on the primary GM, blocks a second build of the same world, and checks for a newer map before publishing. The Background Image changes from 0.91.3 are retained.
- **Fixed:** player camp requests use Foundry's User document updates to identify their sender. Watch edits validate party members and values, task choices check actor ownership, and requests from an earlier camp are rejected.
- **Fixed:** Progress only no longer names the final destination in the travel panel's title.
- **Changed:** travel updates reuse unchanged controls and update the changed parts of the panel, preserving keyboard focus during clock updates.
- **Fixed:** floating panels stay within the viewport when moved or resized near its bottom edge.

## 0.91.3: Background Image back in the scene config

- **Fixed:** Foundry's Background Image is back in a realm map's scene config, and saves with the scene as usual. The Map picture box that replaced it is gone: it could not be saved.
- **Regenerate map tiles from this picture** sits right under Background Image and uses the picture there, saved or not. Once the tiles are made, the field empties again, and the panel notes which picture they came from.
- If a picture cannot be read, the message now says which path it tried.

## 0.91.2: new art keeps its detail

- **Changed:** Regenerate map tiles keeps all the detail of a bigger picture, as finer levels of tiles shown when you zoom in. The canvas, the map's scale and everything on it stay exactly as they are. Any picture is fitted to the map's shape.

## 0.91.1: only the tiles change

- **Changed:** Regenerate map tiles now replaces only the tiles. Any picture is fitted to the map's existing size and shape, so the canvas, scale and coordinates stay exactly as they are and everything on the map lies over the new art. For a larger map, make a new scene.

## 0.91.0: a better map picture

- **New:** got a better map picture? Open a made realm map's scene config. Map picture and **Regenerate map tiles from this picture** are where Background Image was.
- Places, roads, rivers, shorelines and journeys stay on the same spot of the map. The map doubles in size as needed to hold all of a bigger picture, up to 16,384 px.
- A picture of a different shape asks first, because it would be stretched to fit.
- The current map keeps working while the tiles are made. Stopping or a failure leaves it unchanged. When it finishes, everyone's game reloads.

## 0.90.2: route points in their place

- **Changed:** route points are always in view, above the stop they lead to, each with its name and a remove button. They are no longer folded into one list after the route.
- **Fixed:** "Places on this leg" no longer shows when there are none.
- **Changed:** the ship line no longer repeats the Boat list. It only says you can drop a ship there.

## 0.90.1: stop controls back in view

- **Fixed:** an opened stop in the travel panel hid its own controls. Stay, Show on the map, Bypass, Remove this stop and Places on this leg were stuck behind the rows below, leaving a blank gap.
- **Changed:** the "no boat option" line says which stop it means, for example "The stop before this one, Wilderness, has no port or drawn river".

## 0.90.0: UX overhaul

The travel panel is reorganized around one layout: the plan scrolls in the middle, and what to do now stays pinned at the bottom.

- **What now is always in the same place:** the day, the progress bar, where the party is and the buttons. Any decision (a town, an encounter, the end of the day) appears right above it, with its own buttons.
- **One row per stop:** handle, number, name, how the party gets there, miles, days and arrival day. Click a row to open it: Land or the ways by water, boat or method, fare, stay, Bypass and Remove. Places passed fold away inside it.
- **Setup and the journey:** how the party travels is one line, with the full form behind Setup. The journey's totals are a labelled list, open while planning and folded on the way.
- **A Camp tab:** it appears for setting up camp and the night, then hands back to the route in the morning. While the camp scene runs the night, the panel keeps only a summary.
- **Clearer words:** Pause travel and Paused replace Stop travel and Stopped, Skip to next encounter and Skip to next camp say they move time, Not started replaces Not set off, Camp ends at replaces Ready at, and Undo route change shows only when there is one. The panel now says that the party moves as time moves on.
- **Clearer problems:** when a leg has no way, its row says so, with the fix and a way to change it. Encounters off the route have their own list.
- **New buttons:** Enter (the town you arrived at) and New journey when the party arrives.
- **Fixed:** a player set to see Progress only could read every stop ahead in the panel. They now see only the stops already reached.
- More "?" rule tips: what players see, and noticing an encounter.

Also in this release:

- **Picture icons on the map are smaller:** they now match the circle for the same kind of place.
- **One fold symbol everywhere:** a caret pointing right when shut and down when open, in every collapsible list and section, editor included.

## 0.89.2: blue on the water

- **Changed:** the route line on the map is blue on any leg going by boat, by sea or by river, and stays gold on land. It works in day and night view.

## 0.89.1: closed coasts always work

- **Fixed:** a closed shoreline now always works. With its water side set to Outside the loop, everything outside it is sea and everything inside it is land. Inside and outside now come from the loop's shape, so a wiggly coast can't confuse them.
- **Fixed:** the false "Its water leaks" warning no longer appears on closed loops. Only an open shoreline can leak.
- Loops inside loops work: the smallest loop around a spot decides, so a lake in the land and an island in the lake are both right.

## 0.89.0: the new route panel

- **New route flow:** pick where the journey ends first, by searching or clicking the map. After that, every click on a place adds a stop, or use the Add stop button, which also has a search box.
- **Reorder by dragging:** each stop not yet reached has a handle. Drag it up or down the list, or press the up and down arrows on it. This replaces Earlier and Later. Go on from here and Shift+click are gone.
- **Land, Sea route, River route, River and sea:** each leg between boarding points shows the options that exist, with miles and days on each. River and sea lists its two parts underneath.
- **It says where you board and land:** "The party boards at the port of Arine and lands at the port of Wakeflow, the next stop."
- **Bypass a stop:** when a boat goes to a stop and can go on, Bypass keeps the party aboard to the next stop. The bypassed stop stays in the list with a Stop here button to undo it.
- **Road crossing a river:** when the road crosses a drawn river that reaches the next stop and the boat is sooner, the leg offers the river route from the crossing, or Stay on the road.
- The Rules tab has a new By water section, with a ? on each leg's question.

## 0.88.5: boats on rivers

- **Fixed:** a stop on a drawn river can take a boat. A stop within 3 miles of a river boats can use says "On the river Oban: boat travel available", and its legs offer By boat, to a port or to another stop on a river.
- The leg's list and ship line name both ends: "By boat, the river Oban to port of Karackas".

## 0.88.4: a port is a port

- **Fixed:** a port is a port. Any leg between two ports can go by boat, every time. The "No water joins these ports" message is gone.
- A ship heads out from the port: into the water if the port is on it, down a river if one runs through it, otherwise in a straight line to the nearest water.
- A strait too narrow for the route finder, or a shoreline drawn across a bay, no longer stops a voyage. The ship goes through by the shortest way.
- **Changed:** the panel names the port wherever sea travel comes up: "Port of Arine: sea travel available" on the stop, "By boat, port of Arine to port of Wakeflow" in the leg's list and on the ship line.

## 0.88.3: ports work

- **Fixed:** a settlement marked as a port now works as one. A ship finds the nearest water even if the port was placed well inland (up to 100 miles).
- **Fixed:** a party in town couldn't sail from its port unless within a mile of the marker. A stop now counts as at a port within 5 miles, the same distance that counts as being in that town. A stop named for a port counts wherever it stands, so moving the place later doesn't break it.

## 0.88.2: stops say where they are; the party stays visible

- **Route stops show their domain and territory**, under the stop's name: "In Empiria, Salvae Empire". It comes from drawn borders and Part of links, so a stop outside every drawn border shows nothing.
- **The party token stays visible when zoomed out.** On a realm map it never draws smaller than about 40 pixels on screen. Its picture and portraits grow from its middle, and it can be clicked at that size. Its position and its size in the scene don't change.

## 0.88.1: wagon and coach deals

- **Wagon and coach deals.** In the journey setup, each one can be Party pays, Free ride, or paid: Paid to guard for a wagon, Paid as escort for a coach. Rates are copper per mile per party member. Wagons start as a free ride, and coaches at the book's 3 cp. Pay is shown on each leg and in the journey's totals, the same way fares are.
- Encumbrance and slow walkers don't slow a wagon or coach. The rules now say so.
- Rewrote the wagon, coach and fare rules.
- **Go on from here** only shows while editing the route.
- **Fixed:** journey names used the whole location line ("In Arine, Empiria, Salvae Empire to Karackas"). They now read "Arine to Karackas".

## 0.88.0: wagons and coaches keep to the road

- **Wagons and coaches keep to roads and trails.** They no longer go across country, however much shorter it is. A stop must be beside a road: within 3 miles, or a marker's width on a large map. If it is not, or no road joins two stops, the panel says which and how far, and suggests moving the stop, drawing a road, or choosing another way for that leg.
- **Coaches are faster on roads.** 6 mph at normal pace, because a coach changes horses at stations. The speed can be changed when Coach is chosen. Pace scales it, and on trails a coach keeps the travel pace. This is a house rule, and its "?" says so: the book gives a coach wagon speed.

## 0.87.3: Go on from here fits

- **Fixed:** on a route's last stop, Go on from here broke across three lines and pushed Earlier off the edge. It now stays on one line, and a stop's tools wrap when the panel is narrow.

## 0.87.2: where a place sits, on its card

- **Place cards say where a place sits, in a sentence**, under its name: "A settlement in Empiria, a territory of the Salvae Empire". A natural feature adds what it crosses. A place that is part of nothing says nothing. This replaces the Part of and Crosses rows from 0.87.0. Players never see a hidden domain or territory in it.

## 0.87.1: a nested list

- **The Places list nests domains and territories.** One section, Domains and territories, shows each with what is part of it folded beneath, by its Part of link or by the borders around it. A country holds its states, and they their counties. A search lists matches flat, and selecting one opens the way to it.

## 0.87.0: domains, territories and Part of

- **Domains and territories.** Territory/Domain becomes two kinds. A **Domain** is the top level: a country or empire. A **Territory** is anything below one, at any depth and of any type: a state, a county within it, a region. Existing places split by their type: Empire, Kingdom, Country, Republic and the like are domains; Region, State, County, Province and the like are territories. A kingdom under an empire is a territory: set its Kind so.
- **Part of.** On a selected territory (Places tab), choose the domain or territory it belongs to: Empiria is part of the Salvae Empire. Territories nest as deep as you like. Choices that would go round in a circle are not offered, and a domain has nothing above it.
- **Everything else works it out.** A settlement or site inside a drawn border knows it is part of that territory and everything above it, with no link of its own. A territory with no link knows from a larger border around it.
- **Natural features may cross boundaries.** One with an outline is part of whatever holds all of it, and says what else it crosses. One without an outline goes by its point.
- **Shown** on place cards as Part of and Crosses, on the selected place in the Places tab, and in the location line: "In Empiria, Salvae Empire, in Rawlinswood near Arine". Players never see a hidden domain or territory in any of these.

## 0.86.0: Territory/Domain

- **A new kind of place: Territory/Domain.** Empires, kingdoms, provinces and regions were natural features, which they are not. They now have their own kind, in the Kind list, in Add place, and in their own group in the Places list. A new one starts as a Region, on the Realms layer.
- **Existing places move by themselves:** a natural feature whose type is a realm's (Region, Macroregion, Kingdom, Empire and the like) now reads as a Territory/Domain. It shows on the same layer as before, with no marker, and is still no travel stop or road target.
- **You can say otherwise:** set Kind back to Natural feature (The Steppes, say) and it stays one, on the Geography layer.
- A new natural feature now starts on the Geography layer, not Realms.

## 0.85.0: shared borders

- **Borders are shared, whichever came first.** An outline defined on a shoreline, a biome zone or a place can be used by the other two. They keep a link, not a copy, so reshaping the one moves all that follow it.
  - **Places** (Places tab, Border): follow a shoreline, a biome zone or another place, with those of its name first.
  - **Biome zones** (Biomes tab, on a selected zone, Border): follow a shoreline or a place. Make a place makes a place from the zone.
  - **Shorelines** (Waterways tab, on a selected shoreline, Border): follow a biome zone or a place. New shoreline from makes a new one from either.
- It is always your choice: nothing links by itself. Its own border stays the default, and leaving a shared border keeps a copy to change on its own.
- A shared outline's corners are edited only where it is defined, and the panel says which tab that is. Links that would go round in a circle are not offered.
- If an outline is deleted, or stops closing, what follows it says so. A place keeps its point, a shoreline keeps its last line, and a biome zone turns off until it has a closed outline again.

## 0.84.0: places follow shorelines; lakes take their land's weather

- **One outline, drawn once.** A place can follow a shoreline, so there is no need to draw the same contour again for a place and a biome.
  - **Make a place** on a shoreline's panel makes a place of its name: a Lake if its water is inside, Islands if outside, a Coast if its ends are apart. If a place of that name already exists, you are asked whether to link it instead.
  - **Border** on a selected place (Places tab) offers "Its own border" or any shoreline, with those of its name first. It is your choice and nothing links by itself.
  - Reshape the shoreline and the place's border and any biome zone follow. Its corners are edited on the shoreline. Choosing "Its own border" keeps a copy to change separately. A shoreline that stops closing takes the biome zone with it, and you are told.
- **A lake has the weather of the land around it.** A party on inland water gets the climate of the commonest biome just outside it, not the Open Sea's. Inland water is a closed shoreline with its water inside, or a Lake with a closed border. Biome zones stay land only, so an island can be one and a lake cannot. Open water still gets Open Sea.

## 0.83.4: your places stay

- **Fixed:** a natural place you added or changed vanished on saving if a named river or shore had the same name or nearly so ("Lake Oban" beside a shore called Lake Oban). It was saved but hidden, leaving a gold handle for nothing. A place you added or changed now always shows, and any hidden this way come back. Shipped places a waterway already names are still left out, so they do not show twice.
- **Fixed:** the map editor kept hold of a place that had gone from the map, showing its gold handle with no place behind it.
- The handle's name follows a rename. When a new type moves the selected place to another layer (a new Lake starts as a Region), the map switches to that layer with it.

## 0.83.3: places show at a useful zoom

- **Fixed:** on a made world, places appeared only when zoomed far in, because the zooms were Toril's. They now follow the map's own size: rank 4 places show at about the whole-map view, and every place from half the picture's full size. FaerÃ»n's are unchanged.
- **Fixed:** searching for a place could land where its marker was still hidden. Search now switches to the place's layer and zooms close enough to show it, whatever its rank. A closer view stays as it is. On FaerÃ»n this lands one zoom level closer than before, because its rank 5 places need it.
- The crosshairs on the Places list and on place cards do the same.

## 0.83.2: code review fixes

Fixes from a full code review.

- **Fixed:** a party crossing into a new biome rebuilt the whole realm map for everyone viewing it.
- **Fixed:** a settlement opened before any realm map could read the wrong land under it, and so get the wrong weather and winter picture. Biome zones you drew were not affected.
- **Fixed:** biome climates could be added twice at once, duplicating zones. They now go in one run at a time, after Calendaria has started and any module's calendar is set, so FaerÃ»n's first load no longer adds them to Gregorian first.
- **Fixed:** a biome zone outlived its place. It now goes when the place is deleted or removed from the map, or stops being a land area with a closed border on Geography, and you are told. Restoring a removed place does not bring the zone back: press Make biome zone again.
- **Fixed:** a scene reached only through a link in text exported with player tokens and journey data, without its actors or the id its links need. It now exports like every other scene, with what it links to.
- **Fixed:** wildcard token art (tokens/wolf/*.webp) was reported missing on export. All its files now go into the module and the wildcard still works.
- **Fixed:** rolling weather on entering a zone could clear that zone's forecast.

## 0.83.1: one less waterways button

- Removed the "Back to the module's waterways" button from the Waterways tab. Undo and Export stay.

## 0.83.0: biomes set the weather

- **The party's biome sets its weather.** When a party token enters an arctic biome, the realm scene switches to arctic weather in Calendaria, and Calendaria rolls from what that climate allows: blizzards there, sandstorms in a desert, monsoons in a jungle, and never the wrong one. At sea it uses the Open Sea climate. A settlement takes the climate of its place on the realm map.
- **A climate for every biome, in every world.** Each biome preset has its own Calendaria climate zone, named "Biome: Arctic" and so on: the weather it can have and how often in each season, temperatures for each season, and wind. They are added to the active calendar, in one save, and to each calendar you switch to. Edit them under Calendaria's Zone Climate. One you edit stays edited, and one you delete stays deleted.
- **More biome presets:** Arctic, Jungle, Swamp, Savanna, Steppe, Badlands, Coast and Volcanic join Plains, Forest, Desert, Tundra, Taiga, Hills, Wetlands, Mountains and Glacier, each with its own speeds, DCs and colour, editable as before.
- **Weather** in the Biomes tab chooses which Calendaria climate a biome type uses, or one zone of it. Custom biome types start on Plains'.
- **The GM's own choice stands.** A scene set to "No Zone" in Calendaria, or to a zone KG Realms did not set, is left alone. With Calendaria's auto weather off, the zone still follows the party but nothing is rolled.
- A ranger's favored terrain knows the new biomes: Arctic, Swamp, Coast, and Grassland for Savanna and Steppe.
- Area suggestions use them too: a Jungle suggests Jungle, a Swamp suggests Swamp, a Coast suggests Coast.

## 0.82.0: geography as biomes, and where the party is

- **A geography area can be a biome.** A land area with a closed border (map editor, Places tab) gets a Biome row: choose the type, already suggested from its class (a Forest is forest, a Swamp is wetlands), and press Make biome zone. The zone takes the area's name and follows its border as you reshape it, and goes if the border is opened or removed. Set its speeds and DCs in the Biomes tab.
- **Where the party is reads in full.** "In Thay, in Rawlinswood near Arine", "On Turquoise Bay near Wakeflow", "In Arine, Thay". In for land, on for water. Anything missing is left out with no gap, and a settlement within 60 miles comes before a closer landmark. Only borders you have drawn count. Hidden places never show. A long name wraps to two lines at most, with the whole of it in the tooltip.
- **The in-game date goes with an exported calendar.** It is used only where the clock has not started.
- **A world module can set a starting year:** calendar: { id, name, startYear }. Where the clock has already moved, the date stays. If Calendaria does not land on that year, the GM is told.
- **A campaign already running on another calendar keeps it.** A module's calendar is not forced onto a game world whose clock has moved on a calendar the GM chose. The GM is told. Calendaria's untouched default gives way.
- **Water side set:** a shoreline whose water side is set shows a green Water side set button. Click again to change it.

## 0.81.0: exported modules carry their calendar

- **Exported modules carry their Calendaria calendar.** The export captures the calendar the game world uses, complete, with its date display formats, whether it is built in, a built-in one you edited, or your own. The export window names it, and so does the report. Pictures it uses, such as custom moon phases, go to assets/calendar. Calendaria's own stay linked.
- **Set when the module is first loaded.** The first GM to load it gets the calendar added if need be and set as active, then Foundry offers to reload. It is set once: change calendar afterwards and your choice stays, unless a new version of the module brings a different calendar.
- A built-in calendar missing from the other game world's copy of Calendaria is added from the captured copy.
- Without Calendaria, the GM is told once, and the calendar is set when Calendaria is enabled. Exported modules list Calendaria as recommended. A calendar that cannot be set says why and tries again next load.
- A world module can also name a built-in calendar in its registration: calendar: { id: "harptos", name: "Harptos" }.
- The in-game date is not part of the export.

## 0.80.0: exported modules ship compendiums

- **Exported modules ship compendiums.** Scenes, actors, journals, items, tables, macros, playlists and card decks each get a compendium, in a folder of the world's name, GM only.
  - **Everything linked comes along:** whatever a place, pin, encounter or scene links to, in any field or in card text, and whatever those link to in turn. Links into your game system's own compendiums stay as they are.
  - **Links follow:** they change to the module's compendiums, including @UUID links in text and links to journal pages. A link to something that no longer exists stays as it was and is listed in the report.
  - **Art follows:** actor, item and journal pictures are copied to assets/actors, assets/items and assets/journals, and relinked.
- **Filled on first load.** A browser cannot write Foundry's compendium databases, so the zip holds their contents as JSON, and the first GM to load the module fills them. Updating a module replaces its compendiums, so they fill again, and edits made inside them are lost: import a document to change it. A compendium that cannot be filled says why and tries again next load.
- **Scenes come from the compendium, not by themselves.** Drag the realm map in and its settlements come with it. Any scene brings its tokens' actors. A scene keeps the id its places and pins know it by.
- **Scenes keep their tokens,** except your players' own and party tokens.
- Modules exported with 0.79.0 need exporting again.

## 0.79.0: the whole world in a module export

- **Export as module now holds the whole world.** The zip works in any game world, with nothing left in this one:
  - **Its data, with every edit applied:** places (with borders, shapes and layers), roads, rivers and shores, biomes, encounters, trade, snow, custom markers and sea lore.
  - **Its scenes:** the realm map, every settlement map, and every scene its places and pins link to, and theirs. Each keeps its pins, lights, walls, regions and settlement roads. Tokens stay out, because their actors stay in this game world.
  - **Its art:** every picture and sound named anywhere in that data (card art, card galleries, pictures in card text, markers, scene maps and tiles) is copied in and its links changed. Card art and markers go to assets/poi-img, scene maps to assets/maps, sound to assets/audio. Two different files of one name are kept apart.
- **A report after every export**, also in the zip as export-report.txt: what went in, and anything that could not be carried (files that could not be read, linked scenes that no longer exist, actors and journals linked on cards).
- **A world module's scenes come in by themselves:** the first GM to load a game world with the module gets them in a Scenes folder of the world's name, keeping their ids so links hold. A scene already there is left as it is, and one you delete stays deleted.
- A large world no longer has to fit in the browser's memory all at once to be zipped. A world over 4 GB says so.
- A world module can ship its own trade prices, under any the GM sets.

## 0.78.0: made worlds move to KG Realms Data

- **Made worlds are saved outside the worlds folder.** Make realm world now saves a map's files in Data/KG Realms Data/World/<world id>/, not in the game world's folder.
- **Worlds already made move by themselves.** The next time a GM loads the game world, each one is copied to the new folder, every file read back and compared, and only then does the world switch to it. If anything fails, it says so, keeps working from its old folder, and tries again next load.
- Foundry cannot delete files, so the old folder (Data/worlds/<game world>/kg-realms/) stays until you delete it. A message names it when the move is done.
- Two game worlds with a map of the same name get a folder each.
- Places, roads, rivers, biomes and snow settings are still saved in the game world's own settings, as before.
- Include Data/KG Realms Data in your backups: Foundry's world backups do not cover it.

## 0.77.3: original picture markers

- **New picture markers.** All 71 picture markers (buildings, ports, danger, treasure, heraldry, shapes and points) are redrawn as original art, made entirely by code (tools/markers/draw-icons.py). Their names and ids are the same, so places keep the marker chosen for them.
- Grey square and grey hexagon, which were damaged in the old set, are now whole.
- Removed the scripts that cut the old markers from an image sheet.

## 0.77.2: marker sizes

- **Fixed:** picture markers (temple, gate, fortress and the rest) drew about twice the size of the round map markers on the realm map. They are now about a fifth larger than the circle, so their detail still reads. The Map marker size setting still scales them all.

## 0.77.1: border fixes

- **Fixed:** on the map editor's Places tab, Close the shape, Open the shape, Remove border, and the Shape and Layer buttons did nothing (the panel stopped with an error before saving). They work again.
- **Fixed:** exported places left out a border's "ends apart", so the export looked closed, and importing it closed the border. Exports now keep it.
- Selecting an area or line in the map editor switches the map to its layer, so its border and name can be seen.
- A selected area or line shows its name at a gold handle (the place's own point). Drag the handle to move the name.
- Closing a border with the name outside it moves the name inside, to the middle of its widest stretch (a bay or crescent's centre can lie outside it).

## 0.77.0: map layers

- **Map layers.** A layers rail on the travel panel's left edge unfolds into three layers, and the realm map shows one at a time. Each viewer chooses their own; Places is the default.
  - **Places:** settlements, keeps, castles, ruins, temples, mines, ports, lighthouses, peaks, volcanoes, caves, passes. Single points a party can travel to.
  - **Realms:** kingdoms, empires and regions: who holds the land. Each shows its border, a light wash of its colour and its name spread wide in capitals.
  - **Geography:** forests, mountain ranges, hills, deserts, marshes, glaciers, seas, bays, gulfs, straits, lakes and rivers: what the land and water are. Land in green, water in blue, names in italic.
  - A place shows only on its own layer. The journey, roads and rivers show on every layer. Road and Trail names are on no layer (roads carry their own names).
- **Shape and Layer** (map editor, Places tab, on the selected place): a place is a Point, an Area or a Line, on Places, Realms or Geography. Its type gives the default (an Island is a point, a Kingdom an area, a River a line); each can be changed for one place.
- **Drawing a border:** Draw border, then click the map to add corners. Click the first corner to close it (an area), or press Enter or double-click to leave its ends apart (a line: a strait, a mountain spine, a border line). Drag a corner to move it, click an edge to add one, right-click a corner (or select it and press Delete) to remove it. Open the shape, Close the shape and Remove border do as they say.
- FaerÃ»n's 102 area records (regions, lakes, seas) show as their rectangles until a border is drawn.
- Hovering an area's name opens its place card, as a place's name does.
- Exported places carry their shape, layer and border.
- tools/preview.html?layer=realms (or geo, places) shows a layer outside Foundry.

## 0.76.0: names above effects

- **Names above effects.** The realm map's names and markers, the journey (its line, camps and stop names), encounter markers and the search flash are drawn above the scene's effects. A region's water filter (FXMaster) or the weather now ripples the sea and the land, never the sea's name or the route across it. The map is drawn as two layers following one camera: the ground under the effects, the rest above.
- New setting, **Names above effects** (on by default, each player's own). Off: the map is drawn as one picture under the effects, as before, which is a little lighter on the computer.
- tools/preview.html?split=1 draws the realm map split this way outside Foundry.

## 0.75.6: each world's map files and lore are its own

- **Each world's map files are its own.** The map files window (Ctrl+Shift+M) names the world on screen, and each world's map is streamed or saved on its own. A player who saved FaerÃ»n's map to a folder saw nothing on a world made from your own map: KG Realms read only from the folder, which held FaerÃ»n's tiles. Now a world not saved in the folder streams from the server, and a world saved there still reads only its saved files (a missing one is a repair, as before). One folder holds every world's saved files. A choice saved before this version stays FaerÃ»n's.
- **The Rules tab's sea lore is the world's.** "Sword Coast winds", the Moonshae current and the storm season showed in every world. The tab now gives the general rule for winds and currents; a world module adds its own lore (KG Realms: FaerÃ»n 1.0.2 brings the Sword Coast's back).

## 0.75.5

- **No way overland? By boat.** When a leg has no way overland (an island, a port cut off by water), the journey goes by boat if water joins its two ends, and the route sheet says so ("No way overland: going by boat"). Before, the journey simply had no route.
- **Leaking shorelines are named.** A shoreline whose water runs round an open end (or through a gap) into the land on its other side is marked in the Waterways list, the tab says how many leak, and the selected one says how to fix it. Leaked water once turned the land round a city into sea, with no word anywhere.
- Roads already ignore what lies under them, so a road over water (a bridge, a causeway) is always passable; since 0.75.4 the short step from a road onto a place on the water is too.

## 0.75.4

- Fix: a journey could not end (or start) at a town on the water's edge, such as a port drawn on the coast. Its point lies in a water cell, and the way overland refused any step that touched water, even the last one onto the town, so no route was found and the route vanished from the travel panel. Water within about 2 miles of either end no longer blocks the way; water further along still does.
- When no route can be found, the travel panel says which leg has no way, what each of its ends stands on (land, or water from the map, a shoreline's water side or a painted biome), and still lists the stops, start included, instead of showing nothing. The console (F12) logs the stops' positions with it ("kg-realms | no route").

## 0.75.3

- A world made from your own map no longer logs "404 (Not Found)" for encounters.json and local/index.json: it gets those files, empty. Worlds made earlier get them the next time the GM loads the game. (The 404s did no harm: KG Realms reads a missing file as none.)

## 0.75.2: setting a route's end

- **Clicking a place's name picks the place.** A click on a place's name or marker while editing a route snaps to it. Before, only a click within a few pixels of its marker did, so clicking a name made a "Wilderness" stop beside it.
- **Clicking the map sets where the journey ends.** The first click sets the end; a later click off the route moves the end there (stops in between stay), and the route takes the best roads to it. Before, every click was added after the last, so the end kept changing to the last thing clicked.
- **Shift+click a place** puts it into the journey as a stop, in the leg where it adds the least way.
- **Go on from here** (on the last stop in the route sheet) keeps the end as a stop and lets the next click set a new end beyond it.
- Click the route to add a point, then drag it to pull the path that way, or onto a place to stop there (as before).
- **A route that cannot be worked out says so** in the travel panel, with the reason, instead of showing an empty route sheet.

## 0.75.1

- Snow tab: the mountains, hills and patchy edge boxes were squeezed to a sliver. Each is now a full box with its unit beside it, high ground has its own box, every "?" sits beside its heading, and the sliders are all one length.

## 0.75.0: snow for each world, shorelines with water, lists of places and roads

- **Snow tab** (map editor): each world's realm map snow, saved for that world. Snow at the north pole only (the default), the south pole only, both, or neither: each pole has its own tickbox. For each pole: how far across the map it reaches at the depth of winter, how far it draws back by midsummer, and how wide its patchy edge is. The month its winter is deepest; with snow at both poles, the south's falls half a year after the north's unless you untick "The south's seasons are reversed". How many miles further mountains and hills hold snow. The map shows the snow as you change it, and "See the snow in" shows any month without changing the date. Snow is drawn only on realm maps.
- Toril keeps its month-by-month snow line until you change it; **Set my own** starts from it.
- A world exported as a module takes its snow settings with it.
- **Shorelines say where the water is**: give a shoreline a water side (pick it from the list, or **Click the water side** and click the map). The water runs out from that side to the next shoreline or the map's edge, so ships sail on it and snow stays off it. A map made from your own picture knows its water only this way. A new shoreline asks for its water side when you finish it.
- **Islands and lakes**: click a shoreline's first point while drawing to close it into a loop, or use **Close into a loop** on one already drawn. A loop's water is inside (a lake) or outside (an island).
- **Places tab**: every place on the map in a list, by kind then class (Settlements, then City, Town...), each section opening and closing, with a box to find a place by name. Click one to select it and centre the map on it.
- **Roads tab**: every road and trail in a list, named ones A to Z and the unnamed ones in their own group, with each one's length and ends. Click one to select it and centre the map on it.
- Made worlds now have a terrain grid (plains, plus your shorelines' water), so snow and ships work on them.
- tools/snow-test.html draws the snow on any realm map picture outside Foundry.

## 0.74.3

- Fix: after 0.74.2 moved a made world, its map went black (only weather showed) until the next full reload, and a cached copy of the world's index could keep it black after one. The map's placement and its tiles' list are now read again when either changes.
- Realm scenes always zoom out until the whole map fits the screen by its longest side (as the Zoom/Pan Options module does for Foundry's own limit). The old limit, a web map at least 2.6 screens wide, is now exact: zooming stops only where the map would start to slide against the scene.

## 0.74.2

- Fix: a realm world made from your own map could not zoom out far enough to see the whole map. Made worlds now sit in a web map four times the picture's size. Worlds made with 0.74.0 or 0.74.1 that have nothing placed on them yet are moved over when the GM next loads the game (their map tiles are kept); you will see "can now zoom out to its whole map".

## 0.74.1

- Fix: Make realm world stopped at "Save the world" with "could not save routes.geojson". Foundry does not accept .geojson uploads, so a made world's roads are saved as routes.json.
- Make realm world: the map width in miles starts from the scene's grid when it is measured in miles (for example 40 miles per 100 px on an 8,192 px picture is 3,277 miles).

## 0.74.0: the first public release

KG Realms is now an engine for realm maps of any world. Worlds come in their own modules, or you make one from your own map picture.

- **Make realm world**: right-click a scene with a map picture in the Scenes sidebar and choose Make realm world. Give the world a name and the map's width in miles. KG Realms backs up the scene to a "KG Realms backups" folder, cuts the picture into compressed map tiles in your browser (KTX2, with a progress window you can stop), saves the world in this game world's data folder, and turns the scene into a realm map. The realm starts empty: nothing is read from the picture. Add places, roads, rivers, regions and biomes with the editors.
- **Afterwards**, the converted scene's right-click menu has **Realm world settings** (name and width in miles), **Revert to backup** (the scene's picture and grid come back; the world and its tiles stay saved, so converting again skips making tiles) and **Export as module** (a zip that installs like any world module).
- **No world installed**: the GM's notice now points to Make realm world.
- **Carriage ride sound**: none ships with KG Realms. Choose your own in the settings (Carriage ride sound); empty keeps the ride silent.
- **World modules** can bring their own default custom markers.
- Tile pictures larger than 16,384 px on a side are shrunk to fit (a browser limit); the picture file is never changed. Foundry does not accept .ktx2 uploads, so tiles are saved as .ktx2.fbx with their bytes unchanged; exported modules use .ktx2.
- Uses Binomial's Basis Universal encoder (Apache 2.0, lib/basis) to make the tiles.
- Fix: the realm terrain loaded only the first world's tiles in a session; a scene from another world now loads its own.

Earlier versions (0.1.0 to 0.73.0) were private development builds.
