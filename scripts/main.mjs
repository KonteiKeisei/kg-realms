import {RealmDialog} from "./ui-theme.mjs";
import {registerPartyAppearance} from './party-appearance.mjs';
import { installMonksPartyBar, isKgParty, addPartyRule } from "./monks-bar.mjs";
import { installMonksMembers } from "./monks-members.mjs";
import { listenForShops, receivePeddler } from "./peddler.mjs";
import { installFlashParties } from "./flash-parties.mjs";
import {registerWindowAppearance} from './ui-theme.mjs';
import {registerIntegrationSetup,promptIntegrations} from './integration-setup.mjs';
import {localMapPicture} from './local-map-tiles.mjs';
import {PlacedTileLods} from './placed-tile-lods.mjs';
import {sceneEditorTools} from './scene-tools.mjs';
import {groupRealmSettings} from './settings-layout.mjs';
import {dayGate} from './day-gate.mjs';
Hooks.once('init',registerIntegrationSetup);
const placedTileLods=new PlacedTileLods();Hooks.once('init',()=>placedTileLods.install());
Hooks.once('ready',async()=>{
  try {await promptIntegrations();}
  catch(error){console.error('kg-realms | integration setup',error);ui.notifications.error(`KG Realms: ${error.message}`);}
});
import { RegionalMaps } from "./regional-service.mjs";
import { receiveCampMessage } from "./camp-messages.mjs";
import { PartyTokenFit } from "./party-token-fit.mjs";
import { registerShell } from "./ui-shell.mjs";
import { worldUrl, registerWorld, allWorlds, collectWorlds, defaultWorldId, worldDef } from "./worlds.mjs";
import { registerHomebrew, sceneMapPicture } from "./homebrew/homebrew.mjs";
import { setExportData } from "./homebrew/export.mjs";
import { calendarSwitchedClimates, setSceneClimate, followClimate } from "./biome-weather.mjs";
import { flagsNeedRedraw, lakeBiome } from "./biome-climate.mjs";
// The worlds first (worlds.mjs), before anything that loads one: the GM's homebrew worlds saved in
// this game world (homebrew/), then each world module's on the kgRealmsRegisterWorlds hook (KG Realms:
// Faerûn registers Toril). A module registering the same id replaces the homebrew copy.
Hooks.once("init", () => { registerHomebrew({ makeLocalMap: scene => localMaps.make(scene) }); collectWorlds({ registerWorld }); });
import {bypassPartyEncounter} from './party-encounters.mjs';
import {writeJourney} from './journey-write.mjs';
import {writeQueue} from './write-queue.mjs';
import {requestCoalescer} from './sync-requests.mjs';
import {journeyKey} from './journey-state.mjs';
import {nextPartyStop} from './party-schedule.mjs';
import {focusedScene,partyScene,journeyScenes,sceneParties,partyLabel,partyMeta,groupMembers} from './party-groups.mjs';
import {PartyManager} from './party-manager.mjs';
import {PartyPortraits,PartyInterface} from './party-ui.mjs';
import {SiteParty,sceneLevel} from './party-battlemap.mjs';
import { latLonToScene, makeFrame, sceneToLatLon, aspect, worldFloor } from "./geo.mjs";
import { isPrimaryGM, primaryGMChoices, userChangeMatters } from "./authority.mjs";
import { needsRouteRefresh, ROUTE_FIELDS, onlyJourneyProgress } from "./journey-state.mjs";
import { TravelBounce } from "./travel-motion.mjs";
import { rollCampRequest, applyWatchFatigue } from "./camp-rolls.mjs";
import { partyPicker, scenePartyPicker } from "./party-token.mjs";
import {registerIconPackSetting} from './local-icon-packs.mjs';
import {registerPlaceLinks} from './place-links.mjs';
import {adoptEncounterDefaults} from './encounter-defaults.mjs';
import {LocalMapEffects, enableLocalMapFx, waterRegionSettingUI} from './local-map-effects.mjs';
import {SettlementTravelUI} from './city/ui.mjs';
import { RealmLayer } from "./realm-layer.mjs";
import { MapAssets } from './terrain/map-assets.mjs';
import { MAX_SIDE, SCALE, REGION_SCENE_FLAGS, fittingScale, generateRegion, loadWorld, maxSide, openGenerator, sceneSizeAt,renderGeneratorButton } from "./generator.mjs";
import { applyEdits, placesGeoJSON, moduleMarkers, dropWaterDuplicates } from "./places.mjs";
import { PlaceCard } from "./ui-card.mjs";
import { RealmSearch } from "./ui-search.mjs";
import { StreetNames } from "./city/street-names.mjs";
import { reconcileAway, placeSplitParties } from "./away-pause.mjs";
import { scaledDrawingShape } from "./scene-resize.mjs";
import { installWeatherFilter, enforceWeatherFilter } from "./weather-filter.mjs";
import { NightLights } from "./night-lights.mjs";
import { applySceneAmbience } from "./scene-ambience.mjs";
import { JourneyLight } from "./journey-light.mjs";
import { LocalMaps } from "./local-maps.mjs";
import { LocalMapRenderer } from "./local-map-renderer.mjs";
import { mapSnowEnabled, SnowCover, snowLines, snowConfig, yearFraction, TORIL_SNOW } from "./snow.mjs";
import { areasGeoJSON, outlinedIds, placeLayer, withFollowedBorders, placeFromShore, placeFromZone, inlandWaters, canBeBiome } from "./map-layers.mjs";
import { borderChoices, followOf, waterwaysWithBorders, zonesWithBorders } from "./borders.mjs";
import {encounterPreview,journeyEncounterPreview,privateEncounterId} from './encounter-map.mjs';
import { LayersRail, chosenLayers } from "./ui-layers.mjs";
import { shoreWater } from "./waterways.mjs";
const snow = new SnowCover();
const nightLights = new NightLights();
const journeyLight = new JourneyLight(() => currentLook(), () => layer.map?.getZoom() ?? 0);
const travelBounce = new TravelBounce();
const localMapRenderer = new LocalMapRenderer({seasonSource: scene => localMaps.seasonSource(scene)});
const mapAssets=new MapAssets({onChange:terrain=>layer.setTerrain(terrain)});
Hooks.once("init", () => {localMapRenderer.install();mapAssets.install();});
// Monk's TokenBar: the people in each party token on the scene, grouped by party; clicking one
// selects and pans to their party.
Hooks.once("init", () => {
  // A Realms party is any group actor (its party record is only written when it splits).
  addPartyRule((a) => a.type === "group");
  installMonksPartyBar();
  installMonksMembers({ isScene: (s) => s.tokens.some((t) => isKgParty(t.actor)) });
installFlashParties({ isScene: (s) => s.tokens.some((t) => isKgParty(t.actor)) });
});
Hooks.on('renderSettingsConfig', (_app, html) => waterRegionSettingUI(html?.[0] ?? html));
import { applyRouteEdits, smoothRoutes } from "./routes.mjs";
import { RoadEditor } from "./ui-roads.mjs";
import { PinEditor } from "./ui-pins.mjs";
import { MapEditor } from "./ui-editor.mjs";
import { PracticeTab } from "./ui-practice.mjs";
import { SnowTab } from "./ui-snow.mjs";
import { WaterwayEditor } from "./ui-waterways.mjs";
import { BiomeEditor } from "./ui-biomes.mjs";
import { biomeLookup, biomeTypes, biomeFlag, onlyBiomeFlagChanged, mergeBiomeConfig, biomeEdits } from "./biomes.mjs";
import { followCrossingWaters } from "./regional-placement.mjs";
import { hazardVisible, isRiverHazard, isHazard, hazardSubtype, HAZARD_TYPES } from "./river-hazards.mjs";
import { EncounterBox, heldEncounterId } from "./ui-encounter-box.mjs";
import { HarvestWindow, isDowned, harvestParty } from "./harvest/ui-harvest.mjs";
import { installChallenges } from "./challenge/index.mjs";
import { HarvestRun } from "./harvest/run.mjs";
import { spoilFood, repairHarvestIcons } from "./harvest/items.mjs";
import { advancedWatchesMenu } from "./ui-camp.mjs";
import { seasonOf, buildSea, automaticPort, terrainHarbours } from "./waterways.mjs";
import { TravelHud } from "./ui-hud.mjs";
import { SOURCE_MAP, lonLatToSource, sourceToLonLat, applySourceMap, sourceProjection } from "./source-map.mjs";
import { PlaceCards } from "./place-card.mjs";
import { registerKinds } from "./card-kinds.mjs";
import { TradeMarkets } from "./trade.mjs";
import { refreshTradeEditors, openTradeEditor } from "./ui-trade.mjs";
import { importJournals, removeRepeats } from "./journals.mjs";

const MODULE_ID = "kg-realms";
const localMapEffects = new LocalMapEffects();
/** Deepest zoom on a realm scene (Foundry's own limit is 3). */
const REALM_MAX_ZOOM = 8;
const LOOKS = { auto: "auto", night: "night", day: "day" };
const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));

const layer = new RealmLayer();
layer.onJourneyChanged = (coords) => journeyLight.setPath(coords);
/** Custom markers adopted into the module (data/markers/defaults.json). */
// Shipped default markers: the engine's, then each world's own (its definition's markers).
let defaultMarkers = {};
const shippedMarkers = () => Object.assign({}, defaultMarkers, ...allWorlds().map((w) => w.markers ?? {}));
Hooks.once("init", () => fetch(foundry.utils.getRoute("modules/kg-realms/data/markers/defaults.json")).then((r) => r.json()).then((m) => { defaultMarkers = m ?? {}; }).catch(() => {}));
const setting = (key) => game.settings.get(MODULE_ID, key);
/** The region scene flag: { world, level, bounds, milesPer100, version }, or null. */
const regionOf = (scene) => (scene?.getFlag(MODULE_ID, "world") ? scene.flags[MODULE_ID] : null);
let current = null; // { scene, region, world (the index), places (edits applied) }

// A world's road file, fetched once per browser (0.96.1). It was fetched again on every journey sync
// (each clock tick), every route plan and every map draw, on every connected client, which buried
// the server. The file only changes with a module update; route edits are kept apart and applied after.
const roadFiles = new Map();
function roadFile(url) {
  if (!roadFiles.has(url)) roadFiles.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }).catch((e) => { roadFiles.delete(url); throw e; }));
  return roadFiles.get(url);
}
const regional = new RegionalMaps({
  loadWorld, getLayer:()=>layer, onPlacementStart:()=>{if(editor.active)editor.onClose();hud.suspend(true);}, onPlacementEnd:()=>hud.suspend(false), getEdits:id=>editsOf(id),
  rawPlaces:(id,places)=>applyEdits(places,editsOf(id),"surface"),
  getTerrain:async(id,data)=>{await loadShippedWaterways(id);await loadShippedBiomes(id);return terrainFor(id,data);},
  getBiomes:id=>biomesOf(id),
  // A realm's waterways, for where they cross its Regional maps' outlines (crossings).
  getWaterways:async(id)=>{await loadShippedWaterways(id);return waterwaysOf(id);},
  // Crossing markers are the GM's, shown only while the map editor is open (0.97.7).
  showCrossings:()=>game.user.isGM&&!!editor?.active,
  getRoutes:async(id,data)=>{const file=data.routes?await roadFile(worldUrl(id,data.routes)).catch(e=>{throw Error(`${id} roads: ${e.message}`);}):{type:"FeatureCollection",features:[]};const routes=regional.followRoutes(id,applyRouteEdits(regional.withSections(id,file),routeEditsOf(id))),p=sourceProjection(data.sourceMap);return data.sourceMap?smoothRoutes(routes,p.toSource,p.toLonLat):routes;},
  revision:(worlds)=>["placeEdits","routeEdits","biomes","waterways"].map(key => {
    const records = setting(key);
    return worlds.map(world => records?.[world]);
  }),
  onChange:()=>{backgroundJourneys.clear();if(canvas.ready){localMaps.refreshNavigation();drawRegion();}}
});
Hooks.once("init",()=>regional.init());
const travelWorld=()=>regional.links[current?.region.world]?.parent??current?.region.world;
const travelScene=()=>regional.rootScene(current?.scene??canvas.scene)??current?.scene??canvas.scene;
const travelPlaces=()=>{const id=travelWorld();return id&&regional.indexes[id]?regional.destinations(id):current?.places??[];};

/* ---------------------------------------- */
/*  Places and the GM's edits                */
/* ---------------------------------------- */

// The GM's edits are a world setting holding every world, keyed by world id:
// { [world]: { edits: { [placeId]: {...} }, added: { [id]: {...} } } }.
const editsOf = (world) => (setting("placeEdits") ?? {})[world] ?? { edits: {}, added: {} };
/** One place's edits in a world (null removes a field), as the place editor saves them. */
async function savePlaceEdit(world, id, fields) {
  await saveEdits(world, (w) => {
    if (w.added?.[id]) w.added[id] = { ...w.added[id], ...fields };
    else { w.edits ??= {}; w.edits[id] = { ...(w.edits[id] ?? {}), ...fields }; }
    for (const k of Object.keys(fields)) if (fields[k] === null) { delete w.edits?.[id]?.[k]; delete w.added?.[id]?.[k]; }
    if (w.edits?.[id] && !Object.keys(w.edits[id]).length) delete w.edits[id];
    return w;
  });
}
// Place cards: one window for every place and encounter, and its editor (place-card.mjs).
const cards = new PlaceCards();
let tradeWrites = Promise.resolve();
const trade = new TradeMarkets({
  getEdits: world => (setting("tradeEdits") ?? {})[world] ?? {},
  getScale: () => setting("priceScale"),
  // A region's card sums up the trade of the settlements inside it (trade.mjs summarizeTrade).
  getPlaces: world => realmPlaces(world),
  // A Regional map trades from its realm's catalogue (trade.mjs data).
  parentOf: world => regional.links[world]?.parent ?? null,
  saveEdits(world, id, value, revision) {
    tradeWrites = tradeWrites.catch(() => {}).then(async () => {
      if (!game.user.isGM) throw Error("Only a GM can edit trade.");
      const all = foundry.utils.deepClone(setting("tradeEdits") ?? {}), own = all[world] ??= {};
      if (JSON.stringify(own[id] ?? null) !== revision) throw Error("Trade changed while this editor was open. Close and reopen it before saving.");
      if (value == null) delete own[id]; else own[id] = value;
      await game.settings.set(MODULE_ID, "tradeEdits", all);
    });
    return tradeWrites;
  }
});
/**
 * Once (0.97.7): trade edits saved for a realm place while viewing it on its Regional map were kept
 * under the Regional map, so the two maps showed different markets. Each moves to the place's realm
 * record, where both maps now read it, unless the realm already has its own (then it is left as is).
 */
async function moveSharedTrade() {
  if (!isPrimaryGM()) return;
  const all = foundry.utils.deepClone(setting("tradeEdits") ?? {});
  let moved = 0;
  for (const link of Object.values(regional.links)) {
    const own = all[link.world];
    if (!own || !Object.keys(own).length) continue;
    try { await regional.prepare(link.world); } catch { continue; }
    for (const p of regional.places(link.world)) {
      if (!p.canonicalWorld || p.canonicalWorld === link.world || !own[p.id]) continue;
      const home = all[p.canonicalWorld] ??= {}, id = p.canonicalId ?? p.id;
      if (home[id]) continue;
      home[id] = own[p.id]; delete own[p.id]; moved++;
    }
  }
  if (!moved || !isPrimaryGM()) return;
  await game.settings.set(MODULE_ID, "tradeEdits", all);
  ui.notifications.info(`KG Realms: moved the trade of ${moved} place${moved === 1 ? "" : "s"} shown on a Regional map to its realm record, where both maps now read it.`);
}
Hooks.once("ready", () => moveSharedTrade().catch((err) => console.warn(`${MODULE_ID} | shared trade:`, err)));
const openCard = (ref, options) => cards.open(ref, options);
/** A world's index, with its map sheet in use unless a realm map of another world is on screen. */
const worldWithSheet = async (id) => { const data = await loadWorld(id); if (!current || current.region.world === id) applySourceMap(data.sourceMap); return data; };
const realmPlaces = async (world) => {await regional.prepare(world);return current?.region.world===world?current.places:regional.places(world);};
// Local maps: a settlement's (or site's) own scene with its places on it (local-maps.mjs).
const localMaps = new LocalMaps({
  regionalParent:scene=>{const link=regional.links[scene?.getFlag?.(MODULE_ID,'world')],to=link?game.scenes.get(link.parentScene):null;return to?{to,place:link.title,focus:null}:null;},
  roadEditor:()=>cityTravel.editor,
  travel:()=>cityTravel.open(),
  needsDock: scene => localMapNeedsDock(scene),
  applyEffects: (scene, entry, world) => localMapEffects.apply(scene, entry, world),
  getRealmPlaces: realmPlaces,
  savePlaceEdit,
  openCard,
  hoverDelayMs: () => setting("hoverDelayMs"),
  // Seasonal local map pictures follow the Seasonal snow setting and the realm map's snow line:
  // winter while the place is nearer the full cover than the bare ground.
  enabled: () => setting("seasonalSnow"),
  isWinter: async (world, placeId) => {
    const p = placeId ? (await realmPlaces(world)).find((x) => x.id === placeId) : null;
    if (!p) return false;
    await worldWithSheet(world);
    const lines = snowToday(world);
    if (!lines) return false;
    const y = lonLatToSource(p.lon, p.lat)[1];
    return (!!lines.north && y < (lines.north.full + lines.north.bare) / 2) || (!!lines.south && y > (lines.south.full + lines.south.bare) / 2);
  },
  // Presets the module ships (Neverwinter...), set up once per world.
  presetsDone: () => setting("localPresetsDone") ?? [],
  savePresetsDone: (ids) => game.settings.set(MODULE_ID, "localPresetsDone", ids),
  // The realm map to go back to from a local map: the active one if it is of that world, else the first.
  realmSceneFor: (world) => { const all = game.scenes.filter((s) => regionOf(s)?.world === world && (regionOf(s).level ?? "surface") === "surface"); return all.find((s) => s.active) ?? all[0] ?? null; },
  // An encounter's scene, or a camp's: the way back (the top bar) to its realm map.
  encounterParent: (scene) => encounterParentOf(scene)
});
/**
 * The realm map a scene an encounter is set on goes back to: the one whose journey is waiting at an
 * encounter there, else one whose journey has an encounter there, else the realm map of the world
 * whose placed encounter it is. { to, place, focus } or null.
 */
function encounterParentOf(scene) {
  if (!scene || regionOf(scene)) return null;
  // A camp's own scene (a journey's, or this GM's practice night's): the journey's realm map.
  const camp = campJourneyFor(scene);
  if (camp) return { to: camp.realScene ?? camp, place: null, focus: null };
  const P = hud.camp.practice, practiceRealm = hud.scene?.realScene ?? hud.scene;
  if (P && practiceRealm && Object.values(P.state?.watch?.scenes ?? {}).includes(scene.id)) return { to: practiceRealm, place: null, focus: null };
  const realms = game.scenes.filter((s) => regionOf(s));
  const placed = allWorlds().flatMap((w) => Object.entries(encountersOf(w.id) ?? {}).filter(([, e]) => e?.scene === scene.id).map(([id, e]) => ({ world: w.id, id, e })));
  let fallback = null;
  for (const real of realms) for (const view of journeyScenes(real)) {
    const j = view.getFlag(MODULE_ID, "journey"), own = (j?.encounters ?? []).filter((e) => e.scene === scene.id);
    const waiting = own.find((e) => heldEncounterId(j, e.id)) ?? placed.find((x) => heldEncounterId(j, x.id))?.e;
    if (waiting) return { to: real, place: waiting.name, focus: null };
    if (own.length && !fallback) fallback = { to: real, place: own[0].name, focus: null };
  }
  if (fallback) return fallback;
  for (const x of placed) { const to = localMaps.realmSceneFor(x.world); if (to) return { to, place: x.e.name, focus: null }; }
  return null;
}
const cityTravel=new SettlementTravelUI({localMaps});
localMaps.editorHost = () => {
  if (!cityTravel.hud.el) cityTravel.hud.show();
  cityTravel.suspendPlanning(true);
  cityTravel.hud.closeRide();
  return cityTravel.hud.el;
};
localMaps.editorClosed = () => cityTravel.suspendPlanning(false);
const partyManager=new PartyManager({before:scene=>syncJourney(scene,{force:true}),busy:id=>cityTravel.fleet.busy(id),
 // A party splitting mid settlement trip: the trip stops where the party is (unused fares refunded), rather than refusing.
 stopTravel:id=>cityTravel.fleet.worker(id).stop('The party split.'),
 isRealm:s=>!!regionOf(s),changed:async scene=>{if(scene===canvas.scene){if(hud.el)hud.mount();await syncJourney(scene,{force:true});}}});
cityTravel.partyManager=partyManager;
const partyPortraits=new PartyPortraits(),partyInterface=new PartyInterface(partyManager);
const partyTokenFit=new PartyTokenFit({isParty:t=>sceneParties(canvas.scene).some(p=>p.id===t.document?.id||p===t.document||p===t)});
// On Site maps the party is its members' own tokens (party-battlemap.mjs); split and merge from a member open the usual window.
const siteParty=new SiteParty({busy:id=>cityTravel.fleet.busy(id),editParties:docs=>{docs.sort((a,b)=>(partyMeta(a.actor)?.number??1)-(partyMeta(b.actor)?.number??1));return partyInterface.open(docs[0],docs[1]??null,docs.slice(2));}});
Hooks.once('init',()=>{registerPartyAppearance(()=>partyPortraits.fitStrokes());partyPortraits.install();partyInterface.install();partyTokenFit.install();siteParty.install();});
Hooks.once("init", () => {localMaps.install();cityTravel.install();});
// Biome climates (biome-climate.mjs): added to each calendar, and the settlement takes its place's.
Hooks.once("init", () => game.settings.register(MODULE_ID, "biomeClimatesAdded", { scope: "world", config: false, type: Object, default: {} }));
Hooks.on("calendaria.calendarSwitched", calendarSwitchedClimates);
Hooks.on("updateScene", followClimate);
Hooks.on("canvasReady", async (cv) => {
  const scene = cv.scene, map = scene?.getFlag(MODULE_ID, "localMap");
  if (!map?.placeId || !map.world || game.user !== game.users.activeGM) return;
  try {
    const place = (await realmPlaces(map.world)).find((p) => p.id === map.placeId);
    if (!place || !Number.isFinite(place.lat)) return;
    await loadShippedBiomes(map.world);
    const data = await worldWithSheet(map.world);
    const query = biomeLookup(biomesOf(map.world), (await import("./travel.mjs")).terrainLookup(await terrainFor(map.world, data)), lonLatToSource);
    const [x, y] = lonLatToSource(place.lon, place.lat);
    await setSceneClimate(scene, await biomeOrLake(map.world, query(x, y), x, y, query));
  } catch (err) { console.warn("kg-realms | settlement weather:", err); }
});
Hooks.once("ready", async () => {
  await enableLocalMapFx().catch(error => console.warn('kg-realms | Could not enable FXMaster world effects:', error));
  await installEncounterDefaults();
  for (const w of allWorlds()) await localMaps.applyPresets(w.id);
  await importOldJournals();
  await removeCardRepeats();
});
/** Once per world (the active GM): cards given the same text twice (0.31.0 to 0.36.0) keep one copy. */
async function removeCardRepeats() {
  if (!isPrimaryGM() || !game.scenes || setting("cardRepeatsRemoved")) return;
  try {
    const n = await removeRepeats({
      worlds: () => Object.keys(setting("placeEdits") ?? {}), editsOf, savePlaceEdit,
      encounterWorlds: () => Object.keys(setting("encounters") ?? {}), saveEncounters
    });
    await game.settings.set(MODULE_ID, "cardRepeatsRemoved", true);
    if (n) ui.notifications.info(`KG Realms: ${n} card${n === 1 ? "" : "s"} had the same text twice; each now has it once.`);
  } catch (err) { console.warn("kg-realms | repeated card text:", err); }
}
/** Journals out, once per world (the active GM): linked journal text goes into the cards (journals.mjs). */
async function importOldJournals() {
  if (!isPrimaryGM() || !game.scenes || setting("journalsImported")) return;
  try {
    const n = await importJournals({
      worlds: () => Object.keys(setting("placeEdits") ?? {}), realmPlaces, editsOf, savePlaceEdit,
      encounterWorlds: () => Object.keys(setting("encounters") ?? {}), saveEncounters
    });
    await game.settings.set(MODULE_ID, "journalsImported", true);
    if (n) ui.notifications.info(`KG Realms: journal text copied into ${n} place and encounter card${n === 1 ? "" : "s"}, hidden from players until you reveal it. Nothing links to a journal any more; the journals are still in the world.`, { permanent: true });
  } catch (err) { console.warn("kg-realms | journal import:", err); }
}
// Snow starting or stopping (Calendaria) changes seasonal local maps.
Hooks.on("calendaria.weatherChange", () => localMaps.applySeasons());
// The card follows changes to what it shows (another GM's edit, a save, a reveal).
// A party's position as it travels (journey.now) is not on any card: those updates leave it be.
for (const hook of ["updateNote", "deleteNote", "updateScene"]) Hooks.on(hook, (_doc, changes) => { if (hook === "updateScene" && onlyJourneyProgress(changes)) return; cards.refresh(); });

// Each of these settings is read, changed and written whole: their writes go one at a time, so a
// save never works from a value an earlier save is about to replace.
const placeWrites = writeQueue(), routeWrites = writeQueue(), waterwayWrites = writeQueue();
function saveEdits(world, fn) {
  return placeWrites(async () => {
    const all = foundry.utils.deepClone(setting("placeEdits") ?? {});
    const before=structuredClone(all[world]??{edits:{},added:{}});
    all[world] = regional.reconcileEdits(world,before,fn(structuredClone(before)),all);
    await game.settings.set(MODULE_ID, "placeEdits", all);
  });
}

/**
 * A world's places with the GM's edits, less any the waterways name: a river, lake or sea drawn as a
 * waterway carries its own name on the map, so the printed label's place goes. Settlements stay
 * (a town may share its river's name). Names match without case, punctuation or a leading "the"
 * (Serpents Tail Stream is Serpent's Tail Stream). A place that is a water itself (a river, stream,
 * lake) also matches with "River" anywhere in it (Rauvin River, the River Rauvin), or spelt a
 * letter or two apart (The Winding Wwater, Winding Water). A site never does (Ascore, the ruin on
 * the Ascore River).
 */
function placesFor(world, places, level) {
  const named = Object.values(waterwaysOf(world)).filter((w) => w.kind !== "wind" && w.name).map((w) => w.name);
  const base=level==="surface"&&regional.indexes[world]?regional.places(world):applyEdits(places,editsOf(world),level);
  return dropWaterDuplicates(withFollowedBorders(base, borderIndex(world)), named);
}

/** The places on the map: their points, and the borders and names of the areas among them (map-layers.mjs). */
function drawPlaces(list) {
  const regions = current?.world?.regions ?? [];
  layer.setPlaces(placesGeoJSON(list, outlinedIds(list, regions)));
  layer.setAreas(areasGeoJSON(list, regions));
}
/**
 * After biome edits (debounced): places only if one's outline follows a zone and so changed, the
 * travel panel's route only while planning (a journey under way keeps the biomes it set off with),
 * the background journeys, and the shoreline zones.
 */
const biomesChanged = foundry.utils.debounce(() => {
  refreshPlaces({ onlyIfChanged: true });
  water.refresh();
  if (hud.state?.trip) hud.render(); else hud.refresh();
  syncViewedJourneys();
  syncShoreZones().catch((err) => console.warn("kg-realms | shared biome zones:", err));
}, 250);
function refreshPlaces({ onlyIfChanged = false } = {}) {
  if (!current) return;
  const places = placesFor(current.region.world, current.world.places, current.region.level);
  if (onlyIfChanged && JSON.stringify(places) === JSON.stringify(current.places)) return;
  current.places = places;
  drawPlaces(current.places);
  nightLights.draw(current.places, layer.frame);
  pins.refresh();
}
const hazardPlaces = world => Object.entries(encountersOf(world)).filter(([,e])=>isHazard(e)&&hazardVisible(e,game.user.isGM)).map(([id,e])=>({...e,id:`river-hazard:${id}`,class:HAZARD_TYPES[hazardSubtype(e)]??"Hazard",kind:"natural",hidden:false}));
// An encounter marker the GM hovers (realm-layer.mjs placeAt): its card, as a place's.
const encounterPlace = id => { if (!game.user.isGM || !current) return null; const e = encountersOf(current.region.world)[id.slice(10)]; return e ? encounterPreview(e,id,{kind:"encounter",world:current.region.world,id:id.slice(10)}) : null; };
const getPlace = id => id?.startsWith("journey-encounter:") ? journeyEncounterPreview(id) : id?.startsWith("river-hazard:") ? hazardPlaces(current?.region.world).find(p=>p.id===id)??null : id?.startsWith("encounter:") ? encounterPlace(id) : current?.places.find(p=>p.id===id)??null;

// Road edits, like place edits: a world setting keyed by world id,
// { [world]: { edited: { [id]: {...} }, added: { [id]: {...} }, deleted: [id] } }.
const routeEditsOf = (world) => (setting("routeEdits") ?? {})[world] ?? { edited: {}, added: {}, deleted: [] };
function saveRouteEdits(world, fn) {
  return routeWrites(async () => {
    const all = foundry.utils.deepClone(setting("routeEdits") ?? {});
    all[world] = fn(foundry.utils.deepClone(all[world] ?? { edited: {}, added: {}, deleted: [] }));
    await game.settings.set(MODULE_ID, "routeEdits", all);
  });
}
/** Roads as drawn and travelled: curves through the nodes the editor keeps. */
const curved = (fc) => (fc && current?.world?.sourceMap ? smoothRoutes(fc, lonLatToSource, sourceToLonLat) : fc);
function refreshRoutes() {
  if (!current?.routesBase) return;
  current.routes = regional.followRoutes(current.region.world,applyRouteEdits(current.routesBase, routeEditsOf(current.region.world)));
  current.drawn = curved(current.routes);
  layer.setRoutes(current.drawn);
  journeyLight.setRoutes(current.drawn);
  roads.refresh();
  hud.refresh();
}
// Encounters: a world setting { [world]: { [id]: { lon, lat, name, dc, radius (mi), notes } } }, GM only.
const encountersOf = (world) => (setting("encounters") ?? {})[world] ?? {};
let encounterWrites=Promise.resolve();
function saveEncounters(world, fn) {
  encounterWrites=encounterWrites.catch(()=>{}).then(async()=>{
    if(!game.user.isGM)return;
    const all = foundry.utils.deepClone(setting("encounters") ?? {});
    all[world] = fn(foundry.utils.deepClone(all[world] ?? {}));
    await game.settings.set(MODULE_ID, "encounters", all);
  });
  return encounterWrites;
}
// A world module export (homebrew/export.mjs): the world as this game world has it, every edit applied.
setExportData(async (world) => {
  await loadShippedWaterways(world); await loadShippedBiomes(world);
  const index = await loadWorld(world), edits = editsOf(world);
  const levels = new Set([...index.places, ...Object.values(edits.added ?? {})].map((p) => p.level ?? "surface"));
  return {
    places: [...levels].flatMap((level) => applyEdits(index.places, edits, level)),
    routeEdits: routeEditsOf(world), waterways: waterwaysOf(world), biomes: biomesOf(world), encounters: encountersOf(world),
    tradeEdits: (setting("tradeEdits") ?? {})[world] ?? {}, snow: (setting("snow") ?? {})[world], markers: setting("customMarkers") ?? {},
    regionalLinks: structuredClone(Object.values(setting("regionalMaps") ?? {}).filter(link => link.parent === world)),
    regionalEdits: structuredClone(edits), regionalSnow: (setting("regionalSnow") ?? {})[world]
  };
});
/** Each world's shipped encounters (its encounters.json, if it has one), adopted once (the primary GM). */
async function installEncounterDefaults() {
  if (!isPrimaryGM()) return;
  for (const { id } of allWorlds()) {
    try {
      const response = await fetch(worldUrl(id, "encounters.json"));
      if (response.status === 404) continue;
      if (!response.ok) throw Error(`HTTP ${response.status}`);
      const defaults = await response.json();
      encounterWrites = encounterWrites.catch(() => {}).then(async () => {
        if (!isPrimaryGM()) return;
        const all = foundry.utils.deepClone(setting('encounters') ?? {}), history = foundry.utils.deepClone(setting('encounterDefaultsApplied') ?? {});
        const next = adoptEncounterDefaults(defaults, all[id], history[id]);
        if (JSON.stringify(next.history) === JSON.stringify(history[id])) return;
        all[id] = next.records;
        history[id] = next.history;
        await game.settings.set(MODULE_ID, 'encounters', all);
        await game.settings.set(MODULE_ID, 'encounterDefaultsApplied', history);
      });
      await encounterWrites;
    } catch (error) { console.warn(`kg-realms | ${id} encounter defaults:`, error); }
  }
}function refreshEncounters() {
  if (!current) return;
  layer.setEncounters(Object.fromEntries(Object.entries(encountersOf(current.region.world)).filter(([,e])=>hazardVisible(e,game.user.isGM))));
  roads.refresh();
  hud.refreshProgress();
}
const shippedBiomes=new Map();
async function loadShippedBiomes(world){if(!borderPlaces.has(world)){borderPlaces.set(world,{});loadWorld(world).then(data=>borderPlaces.set(world,Object.fromEntries((data.places??[]).filter(p=>p.area||p.follow||p.shore).map(p=>[p.id,p])))).catch(()=>borderPlaces.delete(world));}if(!shippedBiomes.has(world)){const work=(async()=>{const r=await fetch(worldUrl(world, "biomes.json"));if(r.status===404)return{};if(!r.ok)throw Error(`Biome defaults: HTTP ${r.status}`);return r.json();})().catch(error=>{console.warn("kg-realms | biome defaults:",error);return{unavailable:true};});shippedBiomes.set(world,work);work.then(data=>shippedBiomes.set(world,data)).catch(()=>shippedBiomes.delete(world));}return shippedBiomes.get(world);}
const storedBiomes = world => mergeBiomeConfig(shippedBiomes.get(world) instanceof Promise?{}:shippedBiomes.get(world),(setting("biomes")??{})[world]??{});
// The borders a zone can follow are gathered (place edits, waterways) only when one does: the biome
// editor reads this on every redraw.
const biomesOf = world => { const c = storedBiomes(world); return Object.values(c.zones ?? {}).some((z) => z?.follow) ? zonesWithBorders(c, borderIndex(world)) : c; };
let biomeWrites=Promise.resolve();
function saveBiomes(world,fn){
  biomeWrites=biomeWrites.catch(()=>{}).then(async()=>{if(!game.user.isGM)return;const shipped=await loadShippedBiomes(world);if(shipped.unavailable)throw Error("Biome defaults could not load. Reload before saving biome edits.");const all=foundry.utils.deepClone(setting("biomes")??{}),next=fn(foundry.utils.deepClone(mergeBiomeConfig(shipped,all[world])));all[world]=biomeEdits(shipped,next);await game.settings.set(MODULE_ID,"biomes",all);});return biomeWrites;
}
async function discoverHazard(world,id){
  if(!isPrimaryGM())return;
  return saveEncounters(world,all=>{const e=all[id];return e&&isHazard(e)&&e.autoDiscover!==false&&(e.visibility??"hidden")==="hidden"?{...all,[id]:{...e,visibility:"discovered"}}:all;});
}
// Waterways: the module's (data/worlds/<world>/waterways.json: rivers, shorelines, and the winds
// and currents) always, with the GM's changes on top. The world setting keeps only the changes:
// { [world]: { [id]: { kind, name, pts: [[lon, lat]], current, factor, seasons } | null } }, a
// line of the GM's own or one of the module's as changed, null for one of the module's deleted.
// A line the GM leaves as the module has it keeps following the module's next releases.
const shippedWaterways = new Map();
// What the module has since corrected on its lines (a spelling, a river's current): { [id]: { field: the old value } }.
const shippedWas = new Map();
async function loadShippedWaterways(world) {
  if (shippedWaterways.has(world)) return shippedWaterways.get(world);
  shippedWaterways.set(world, {});
  try {
    const r = await fetch(worldUrl(world, "waterways.json"));
    if (r.ok) { const data = await r.json(); shippedWaterways.set(world, data.waterways ?? {}); shippedWas.set(world, { ...Object.fromEntries(Object.entries(data.renames ?? {}).map(([id, name]) => [id, { name }])), ...(data.was ?? {}) }); }
  } catch { /* none shipped */ }
  return shippedWaterways.get(world);
}
function storedWaterways(world) {
  // A Regional map: its realm waterway sections first (regional-placement.mjs), then the module's and its own.
  const out = { ...regional.waterSections(world), ...(shippedWaterways.get(world) ?? {}) };
  for (const [id, w] of Object.entries((setting("waterways") ?? {})[world] ?? {})) { if (w) out[id] = w; else delete out[id]; }
  return out;
}
/** Everything with an outline, as stored, for shared borders (borders.mjs). The world's own places with their edits on top. */
const borderPlaces = new Map();
function borderIndex(world) {
  const edits = editsOf(world), places = { ...(borderPlaces.get(world) ?? {}) };
  for (const [id, e] of Object.entries(edits.edits ?? {})) places[id] = e.removed ? null : { ...(places[id] ?? {}), ...e };
  for (const [id, p] of Object.entries(edits.added ?? {})) places[id] = { ...p, ...(edits.edits?.[id] ?? {}) };
  for (const id of Object.keys(places)) if (!places[id]) delete places[id];
  return { shores: storedWaterways(world), zones: storedBiomes(world).zones ?? {}, places };
}
// A Regional map's waterways tied to crossings end where those crossings are (regional-placement.mjs).
function waterwaysOf(world) { const ww = waterwaysWithBorders(storedWaterways(world), borderIndex(world)); return regional.links[world] ? regional.settleWaters(world, followCrossingWaters(ww, regional.entrances(world))) : ww; }
/** fn(the waterways as they are) gives them as they should be; only what differs from the module's is kept. */
function saveWaterways(world, fn) {
  return waterwayWrites(async () => {
    // What is there without the GM's own: the module's, and on a Regional map its realm sections where its crossings are.
    const module = await loadShippedWaterways(world), next = fn(foundry.utils.deepClone(waterwaysOf(world))) ?? {};
    const shipped = regional.links[world] ? followCrossingWaters({ ...regional.waterSections(world), ...module }, regional.entrances(world)) : module;
    const own = {};
    for (const [id, w] of Object.entries(next)) if (!shipped[id] || JSON.stringify(shipped[id]) !== JSON.stringify(w)) own[id] = w;
    for (const id of Object.keys(shipped)) if (!(id in next)) own[id] = null;
    const all = foundry.utils.deepClone(setting("waterways") ?? {});
    all[world] = own;
    await game.settings.set(MODULE_ID, "waterways", all);
  });
}
/**
 * Each load (the active GM): a world's own copy of one of the module's lines that is now just the
 * module's (the GM's export became the module's default), or differs from it only where the copy
 * still holds what the module has since corrected (an old spelling, a river's old current), is let
 * go, so the line follows the module from then on. A value the GM set themselves stays.
 */
async function tidyWaterways() {
  const all = foundry.utils.deepClone(setting("waterways") ?? {});
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  let dropped = 0;
  for (const [world, own] of Object.entries(all)) {
    if (!own) continue;
    const shipped = await loadShippedWaterways(world), was = shippedWas.get(world) ?? {};
    for (const [id, w] of Object.entries(own)) {
      const s = shipped[id];
      if (!w || !s) continue;
      const fields = [...new Set([...Object.keys(w), ...Object.keys(s)])].filter((k) => !same(k === "name" ? w[k] ?? "" : w[k], k === "name" ? s[k] ?? "" : s[k]));
      if (fields.every((k) => was[id] && k in was[id] && same(w[k], was[id][k]))) { delete own[id]; dropped++; }
    }
  }
  if (dropped) await game.settings.set(MODULE_ID, "waterways", all);
}

/**
 * Once (v0.49.0): a world's waterways used to replace the module's. Now they go on top of it, so
 * the lines that were the module's come out of the world's own: the traced rivers and joined
 * shorelines of v0.45.0 (gone from the module), and the winds and currents (now the module's,
 * named). The GM's own rivers and shorelines stay as they were.
 */
async function migrateWaterways() {
  if (!isPrimaryGM()) return;
  if (setting("waterwaysOnTop")) return tidyWaterways();
  const all = foundry.utils.deepClone(setting("waterways") ?? {});
  let dropped = 0;
  for (const [world, own] of Object.entries(all)) {
    if (!own) continue;
    const shipped = await loadShippedWaterways(world);
    for (const [id, w] of Object.entries(own)) {
      const made = /^ww-(river|shore)-\d+$/.test(id) || id.startsWith("ww-default-");
      const wind = w?.kind === "wind" && shipped[id];
      const same = w && shipped[id] && JSON.stringify(shipped[id]) === JSON.stringify(w);
      if (made || wind || same) { delete own[id]; dropped++; }
    }
  }
  if (dropped) await game.settings.set(MODULE_ID, "waterways", all);
  await game.settings.set(MODULE_ID, "waterwaysOnTop", true);
  await tidyWaterways();
  if (dropped) ui.notifications.info(`KG Realms: waterways now come from the module, with your own on top. ${dropped} of this world's lines were the module's and now follow it.`);
}
/** The season now: the calendar's own season when it names one, else by the month. */
function currentSeason() {
  const c = game.time.components, cal = game.time.calendar;
  const v = cal?.seasons?.values, list = Array.isArray(v) ? v : Object.values(v ?? {});
  const name = c?.season != null && list[c.season]?.name ? game.i18n.localize(list[c.season].name) : "";
  return seasonOf(yearFraction(c, cal), name);
}
const terrainLoads = new Map(), shoreGrids = new Map();
/** A made world has no terrain grid of its own: plains everywhere, about 2,048 cells across at most. */
function blankTerrain(sheet) {
  const cell = Math.max(4, Math.ceil(Math.max(sheet.width, sheet.height) / 2048)), width = Math.ceil(sheet.width / cell), height = Math.ceil(sheet.height / cell);
  return { data: new Uint8Array(width * height).fill(1), width, height, cell };
}
/** A world's terrain grid with the water its shorelines mark (a shoreline's water side, 0.75). */
async function terrainFor(worldId, world) {
  const base = await baseTerrain(worldId, world);
  const { toSource } = sourceProjection(world.sourceMap);
  if (!base) return null;
  const shores = Object.entries(waterwaysOf(worldId)).filter(([, w]) => w?.kind === "shore" && w.water && w.pts?.length > 1).map(([id, w]) => ({ id, water: w.water, closed: !!w.closed, pts: w.pts.map((c) => toSource(c[0], c[1])) }));
  if (!shores.length) return base;
  const key = JSON.stringify(shores), was = shoreGrids.get(worldId);
  if (was?.base === base && was.key === key) return was.grid;
  const grid = shoreWater(base, shores);
  shoreGrids.set(worldId, { base, key, grid });
  return grid;
}
async function baseTerrain(worldId, world) {
  if (!world?.terrain && world?.sourceMap) {
    if (!terrainLoads.has(worldId)) terrainLoads.set(worldId, Promise.resolve(blankTerrain(world.sourceMap)));
    return terrainLoads.get(worldId);
  }
  if (!world?.terrain) return null;
  if (!terrainLoads.has(worldId)) {
    const pending = (async () => {
      const bmp = await createImageBitmap(await (await fetch(worldUrl(worldId, world.terrain.file))).blob());
      try {
        const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext("2d", { willReadFrequently: true });
        g.drawImage(bmp, 0, 0);
        const rgba = g.getImageData(0, 0, bmp.width, bmp.height).data, data = new Uint8Array(bmp.width * bmp.height);
        for (let i = 0; i < data.length; i++) data[i] = rgba[i * 4];
        return { data, width: bmp.width, height: bmp.height, cell: world.terrain.cell };
      } finally { bmp.close?.(); }
    })();
    terrainLoads.set(worldId, pending);
    pending.catch(() => { if (terrainLoads.get(worldId) === pending) terrainLoads.delete(worldId); });
  }
  return terrainLoads.get(worldId);
}
const localPortIndexes = new Map();
async function localMapNeedsDock(scene) {
  const map=scene?.getFlag(MODULE_ID,'localMap');if(!map?.placeId)return false;
  const places=await realmPlaces(map.world),place=places.find(p=>p.id===map.placeId);
  if(!place)return false;if(place.port!=null)return place.port===true;
  if(place.kind!=='settlement')return false;
  const world=await loadWorld(map.world);await loadShippedWaterways(map.world);
  const grid=await terrainFor(map.world,world);if(!grid)return false;
  const waterways=waterwaysOf(map.world),mpp=SOURCE_MAP.milesPerPixel;
  const ports=terrainHarbours(grid,places,lonLatToSource,mpp),key=JSON.stringify([waterways,ports]);
  let index=localPortIndexes.get(map.world);
  if(index?.grid!==grid||index.key!==key){
    const sea=current?.region.world===map.world&&hud.seaKey===JSON.stringify(waterways)&&hud.seaGrid===grid?hud.sea:buildSea(grid,Object.entries(waterways).map(([id,w])=>({id,...w,pts:(w.pts??[]).map(c=>lonLatToSource(c[0],c[1]))})),{milesPerPixel:mpp,ports,portsOnly:true});
    index={grid,key,sea};localPortIndexes.set(map.world,index);
  }
  return automaticPort(place,index.sea,lonLatToSource,mpp);
}

async function loadTerrain() {
  const region = current;
  if (!region?.world.terrain && !region?.world.sourceMap) return null;
  // The shipped waterways come with the terrain: both are read before the first route by water.
  await loadShippedWaterways(region.region.world);
  await loadShippedBiomes(region.region.world);
  if (current !== region) return null;
  const grid = await terrainFor(region.region.world, region.world);
  return current === region ? grid : null;
}
async function focusParty(id,scene=canvas.scene){
 if(!isPrimaryGM()||!sceneParties(scene).some(t=>t.actor.id===id))return;
 await syncJourney(scene,{force:true});await scene.setFlag(MODULE_ID,'partyFocus',id);
}
/**
 * The party in front broke camp (0.99.19): a party whose camp was held meanwhile comes up next, so
 * the GM makes that camp now. Its rest counts from when it stopped (TravelHud #decide).
 */
async function heldCampNext(scene){
 const real=scene?.realScene;if(!isPrimaryGM()||!real||focusedScene(real)!==scene)return;
 const journeys=real.getFlag(MODULE_ID,'partyJourneys')??{};
 const held=sceneParties(real).filter(t=>t.actor.id!==scene.partyId&&journeys[t.actor.id]?.trip&&journeys[t.actor.id]?.now?.status==='decide').sort((a,b)=>(journeys[a.actor.id].now.since??0)-(journeys[b.actor.id].now.since??0))[0];
 if(!held)return;
 ui.notifications.info(`KG Realms: ${partyLabel(scene)} has broken camp. ${held.name}'s held camp is next.`);
 await focusParty(held.actor.id,real);
}
/** Parties a skip is bringing up: their background encounter dialog is not shown (their tab opens instead). */
const skipTargets=new Set();
/**
 * Skip to next encounter / next camp with several parties (0.99.19): every party's journey is
 * replayed, time moves on to the stop that comes first (whichever party), and that party's tab
 * comes up. A party already waiting (an encounter, a held camp) is brought up instead: time does
 * not move past it. Camps a skip to the next encounter passes are made, as for one party.
 */
let globalSkipping=false;
async function globalSkip(enc){
 if(!isPrimaryGM()||globalSkipping)return;
 globalSkipping=true;
 try{
  const real=hud.scene?.realScene??travelScene();if(!real)return;
  await syncJourney(real,{force:true});
  const views=journeyScenes(real).filter(s=>s?.partyId&&s.getFlag(MODULE_ID,'journey')?.trip);
  const workers=views.map(s=>s===hud.scene?hud:backgroundJourneys.get(`${s.id}:${s.partyId}`)?.hud??null);
  const missing=views.filter((_s,i)=>!workers[i]?.plan);
  if(missing.length)return ui.notifications.warn(`KG Realms: ${missing.map(s=>partyLabel(s)).join(', ')} could not be worked out yet, so time was not moved on. Try again in a moment.`);
  const opts=w=>enc?{autoRest:w.state.rest??16,skipCamp:true}:(w===hud?{}:{skipCamp:true});
  const now=game.time.worldTime,label=s=>partyLabel(s);
  // A party waiting now (an encounter, a held camp) is found by its replay to now, never one that makes camps by itself.
  const nowRows=workers.map((w,i)=>{const p=w.progress();return p?{id:views[i].partyId,status:p.status,since:p.since,i}:null;});
  const rows=workers.map((w,i)=>{const p=w.progress(Infinity,opts(w));return p&&(!enc||p.status==='encounter')?{id:views[i].partyId,status:p.status,since:p.since,encounter:p.encounter,camp:p.camp,i}:null;});
  const held=nextPartyStop(nowRows,now)?.waiting,pick=held?{waiting:held}:nextPartyStop(rows,now);
  if(!pick)return ui.notifications.info(`KG Realms: no party has ${enc?'an encounter':'a camp'} ahead.`);
  if(pick.waiting){
   const s=views[pick.waiting.i],what=pick.waiting.status==='decide'?'is waiting to make camp':'is waiting at an encounter';
   ui.notifications.warn(`KG Realms: ${label(s)} ${what}. Time does not move on until it is dealt with.`);
   if(s!==hud.scene)await focusParty(s.partyId,real);
   return;
  }
  const target=pick.next,T=target.since,ts=views[target.i];
  // Camps the parties pass on the way to T are made now (each party's own, by its own replay to T).
  for(const w of workers){const p=w.progress(T,opts(w));if(p?.made?.length)await w.commitMade(p.made);}
  const what=target.status==='decide'?`${label(ts)}'s camp`:target.status==='arrived'?`${label(ts)}'s arrival`:target.camp?`${label(ts)}'s camp encounter`:`${label(ts)}'s encounter`;
  if(ts!==hud.scene)skipTargets.add(ts.partyId);
  try{
   const dt=Math.ceil(T-game.time.worldTime);
   if(dt>0)await hud.advanceClock(dt,what);
   if(ts!==hud.scene){ui.notifications.info(`KG Realms: ${label(ts)} is in front now.`);await focusParty(ts.partyId,real);}
  }finally{setTimeout(()=>skipTargets.delete(ts.partyId),5000);}
 }catch(err){console.warn('kg-realms | skip across parties:',err);ui.notifications.error(`KG Realms: the skip stopped: ${err.message}`);}
 finally{globalSkipping=false;}
}
/** The skip buttons' tooltips (several parties): the next encounter and who meets it, or who rests first. */
function skipPreview(enc){
 try{
  const real=hud.scene?.realScene??travelScene();if(!real)return '';
  const views=journeyScenes(real).filter(s=>s?.partyId&&s.getFlag(MODULE_ID,'journey')?.trip);
  const workers=views.map(s=>s===hud.scene?hud:backgroundJourneys.get(`${s.id}:${s.partyId}`)?.hud??null);
  if(!views.length||workers.some(w=>!w?.plan))return '';
  const opts=w=>enc?{autoRest:w.state.rest??16,skipCamp:true}:(w===hud?{}:{skipCamp:true});
  const want=enc?'encounter':'decide';
  const rows=workers.map((w,i)=>{const p=w.progress(Infinity,opts(w));return p?.status===want?{id:views[i].partyId,status:p.status,since:p.since,encounter:p.encounter,i}:null;});
  const pick=nextPartyStop(rows,game.time.worldTime)?.next;
  if(!pick)return enc?'No party has an encounter ahead.':'No party has a camp ahead.';
  const who=partyLabel(views[pick.i]),when=hud.dateText(pick.since);
  return enc?`Next encounter: ${pick.encounter?.name??'an encounter'}, met by ${who}, ${when}.`:`${who} rests first, ${when}.`;
 }catch(err){console.warn('kg-realms | skip preview:',err);return '';}
}
/** A lake has the weather of the land around it. Its outlines are worked out once per change to them. */
let inlandMemo = null;
async function biomeOrLake(world, biome, x, y, query) {
  if (biome || !query) return biome;
  const places = await realmPlaces(world), own = setting("waterways");
  const { toSource } = sourceProjection((await loadWorld(world)).sourceMap);
  if (inlandMemo?.places !== places || inlandMemo?.own !== own || inlandMemo?.world !== world) inlandMemo = { places, own, world, rings: inlandWaters(places, waterwaysOf(world)).map((r) => r.map((c) => toSource(c[0], c[1]))) };
  return lakeBiome(x, y, inlandMemo.rings, query);
}
const onBiome = async (scene, biome, here, query) => {
  try {
    const regionalWorld=biome?.world&&biome.world!==regionOf(scene)?.world?biome.world:null;
    await setSceneClimate(scene,regionalWorld?biome:here?await biomeOrLake(regionOf(scene)?.world,biome,here[0],here[1],query):biome);
    const detail=regionalWorld?game.scenes.get(regional.links[regionalWorld]?.scene):null;
    if(detail)await setSceneClimate(detail,biome);
  }
  catch (err) { console.warn("kg-realms | biome weather:", err); }
};
/** A biome zone on a place that follows a shoreline goes where the shoreline goes, and goes if it stops being able to be one. */
async function syncShoreZones() {
  if (!current || !isPrimaryGM()) return;
  const world = current.region.world, zones = storedBiomes(world).zones ?? {}, linked = current.places.filter((p) => p.shoreLine && p.biomeZone);
  const change = linked.filter((p) => zones[p.biomeZone] && (!canBeBiome(p) || JSON.stringify(zones[p.biomeZone].pts) !== JSON.stringify(p.area)));
  if (!change.length) return;
  await saveBiomes(world, (c) => {
    const next = { ...c.zones };
    for (const p of change) { if (canBeBiome(p)) next[p.biomeZone] = { ...next[p.biomeZone], pts: structuredClone(p.area) }; else delete next[p.biomeZone]; }
    return { ...c, zones: next };
  });
  const gone = change.filter((p) => !canBeBiome(p));
  for (const p of gone) await savePlaceEdit(world, p.id, { biomeZone: null });
  if (gone.length) ui.notifications.info(`KG Realms: removed the biome zone of ${gone.map((p) => p.name).join(", ")}: its shoreline no longer closes.`);
}
const hud = new TravelHud({
  onBiome,
  getScene:()=>focusedScene(travelScene()),
  getSourceMap:()=>regional.indexes[travelWorld()]?.sourceMap??current?.world.sourceMap,
  getRegionalNetwork:()=>regional.network(travelWorld()),
  getTokenFrame:scene=>regional.frame(scene)??layer.frame,
  onTravelPosition:(scene,at,ids)=>regional.syncPosition(scene,at,ids),
  openRegionalView:world=>regional.openView(world,travelScene()),
  onPartyFocus:id=>focusParty(id,travelScene()),
  onGlobalSkip:enc=>globalSkip(enc),onSkipPreview:enc=>skipPreview(enc),onCampOver:scene=>heldCampNext(scene),
  getBiomes:()=>current?biomesOf(travelWorld()):{},getWorld:()=>travelWorld(),discoverHazard:id=>{const ref=regional.recordRef(travelWorld(),id);return current&&discoverHazard(ref.world,ref.id);},
  onCampWorkEnded: (scene) => campWorkEnded(scene),
  getLayer: () => regional.viewLayer(layer,current?.region.world),
  getPlaces: travelPlaces,
  getDestinations:()=>regional.destinations(travelWorld()),
  chooseDestination: (places, pick) => search.open({ data: { places, regions: [], locals: [] }, pick }),
  getRoutes: () => regional.networks.get(travelWorld())?.network.routes ?? (regional.links[current?.region.world]?{type:"FeatureCollection",features:[]}:current?.drawn??current?.routes??{type:"FeatureCollection",features:[]}),
  getEncounters: () => current?regional.encounters(travelWorld(),encountersOf):[],
  getTerrain: () => travelWorld()===current?.region.world?loadTerrain():terrainFor(travelWorld(),regional.indexes[travelWorld()]),
  getWaterways: () => (current ? waterwaysOf(travelWorld()) : {}),
  // The world's own rules lore (its definition's rules: { seasons: [[label, text]] }).
  getWorldRules: () => (current ? worldDef(travelWorld())?.rules ?? null : null),
  getSeason: () => currentSeason(),
  onSyncNeeded: (sceneId) => game.socket.emit(`module.${MODULE_ID}`, { type: "request-sync", scene: sceneId, user: game.user.id }),
  // Towns and sites with a local map: travel stops there to ask whether the party is staying.
  getTowns: () => travelPlaces().flatMap((p) => {
    const scene = p.scene ? game.scenes.get(p.scene) : null, map = scene?.getFlag(MODULE_ID, "localMap");
    if (!map || map.placeId !== p.id || p.hidden) return [];
    const mpp = hud.sourceMap.milesPerPixel ?? 1;
    return [{ id: `town-${p.id}`, kind: "town", name: p.name, placeId: p.id, sceneId: scene.id, at: hud.toSource(p.lon, p.lat), radius: (p.kind === "settlement" ? 1.5 : 0.75) / (regional.indexes[p.regionalWorld]?.sourceMap?.milesPerPixel??mpp), ...regional.metricFor(travelWorld(),p.regionalWorld) }];
  }),  // Encounters placed in the map editor, edited from the travel panel's Encounters tab.
  saveWorldEncounter: (id, fields) => {if(!current)return;const ref=regional.recordRef(travelWorld(),id);return saveEncounters(ref.world,w=>w[ref.id]?{...w,[ref.id]:{...w[ref.id],...fields}}:w);},
  // An encounter's card: the journey's own (own) or one placed in the map editor.
  openEncounter: (id, own, options) => {if(!current)return;const ref=regional.recordRef(travelWorld(),id);return openCard(own?{kind:'journey',scene:hud.scene.id,partyId:hud.scene?.partyId,id}:{kind:'encounter',...ref},options);},
  // Route editing and the map editor never run together.
  onEditStart: () => { if (editor.active) editor.onClose(); }
});
// No timer: off-map progress is computed only for an observed journey or an explicit request.
// Cached headless planners share terrain bytes, never build a map, and never render a HUD.
const backgroundJourneys = new Map();
async function syncJourney(scene, { force = false } = {}) {
 if(!scene?.partyId){const views=journeyScenes(scene);if(views.some(s=>s?.partyId))return Promise.all(views.map(s=>syncJourney(s,{force})));}
  if (!isPrimaryGM() || !regionOf(scene) || !scene.getFlag(MODULE_ID, "journey")?.trip) return;
  if (hud.scene === scene && hud.el) return hud.tick({ force });
  let entry = backgroundJourneys.get(`${scene.id}:${scene.partyId??''}`);
  if (!entry) { entry = {}; backgroundJourneys.set(`${scene.id}:${scene.partyId??''}`, entry); }
  entry.force ||= force;
  if (entry.busy) { entry.again = true; return entry.busy; }
  entry.busy = (async () => {
    do {
      entry.again = false;
      const forceNow = entry.force; entry.force = false;
      const region = regionOf(scene), state = scene.getFlag(MODULE_ID, "journey");
      if (!isPrimaryGM() || !state?.trip) return;
      const world = await loadWorld(region.world);
      await regional.prepare(region.world);
      const { sourceMap, toSource, toLonLat } = sourceProjection(world.sourceMap);
      await loadShippedWaterways(region.world);
      await loadShippedBiomes(region.world);
      if (!isPrimaryGM()) return;
      const base = regional.withSections(region.world, world.routes ? await roadFile(worldUrl(region.world, world.routes)).catch((e) => { throw new Error(`Routes: ${e.message}`); }) : { type: "FeatureCollection", features: [] });
      const worldKey = JSON.stringify([region.world, sourceMap]);
      if (entry.worldKey !== worldKey) { entry.hud = null; entry.key = null; entry.worldKey = worldKey; }
      if (!entry.hud) {
        const bounds = world.sourceMap?.bounds ?? region.bounds, d = scene.dimensions;
        let rect = d.sceneRect ?? { x: d.sceneX, y: d.sceneY, width: d.sceneWidth, height: d.sceneHeight };
        if (world.sourceMap) { const ratio = aspect(bounds), width = Math.min(rect.width, rect.height / ratio), height = width * ratio; rect = { x: rect.x + (rect.width - width) / 2, y: rect.y + (rect.height - height) / 2, width, height }; }
        const frame = makeFrame(bounds, rect);
        entry.hud = new TravelHud({ headless: true, onBiome, getRegionalNetwork:()=>regional.network(region.world), onTravelPosition:(scene,at,ids)=>regional.syncPosition(scene,at,ids), getSourceMap: () => sourceMap, getScene: () => scene, getLayer: () => ({ frame }),
          getBiomes:()=>biomesOf(region.world),getWorld:()=>region.world,discoverHazard:id=>{const ref=regional.recordRef(region.world,id);return discoverHazard(ref.world,ref.id);},
          onCampWorkEnded: (scene) => campWorkEnded(scene),
          canSync: () => !(hud.scene===scene&&hud.el),
          onBackgroundEncounter:(worker,p)=>backgroundEncounter(worker,p),onCampOver:scene=>heldCampNext(scene),
          openEncounter:(id,own,options)=>openCard(own?{kind:'journey',scene:scene.id,partyId:scene.partyId,id}:{kind:'encounter',...regional.recordRef(region.world,id)},options),
          getPlaces: () => entry.places, getRoutes: () => entry.routes,
          getTerrain: () => terrainFor(region.world, world), getWaterways: () => waterwaysOf(region.world), getSeason: currentSeason,
          getEncounters: () => regional.encounters(region.world,encountersOf),
          getTowns: () => entry.places.flatMap((p) => { const local = p.scene ? game.scenes.get(p.scene)?.getFlag(MODULE_ID, "localMap") : null; return local?.placeId === p.id && !p.hidden ? [{ id: `town-${p.id}`, kind: "town", name: p.name, sceneId: p.scene, at: toSource(p.lon, p.lat), radius: (p.kind === "settlement" ? 1.5 : .75) / (regional.indexes[p.regionalWorld]?.sourceMap?.milesPerPixel??world.sourceMap?.milesPerPixel??1),...regional.metricFor(region.world,p.regionalWorld) }] : []; })
        });
      }
      entry.hud.unfocused=!!scene.partyId&&focusedScene(scene.realScene)!==scene;
      const key = JSON.stringify([ROUTE_FIELDS.map((k) => state[k]), state.trip?.walking, state.trip?.biomeTravel, routeEditsOf(region.world), editsOf(region.world), waterwaysOf(region.world), state.trip?.biomeTravel?.version ? null : biomesOf(region.world), setting("regionalMaps"), setting("travelRules"), entry.hud.speed().feet, entry.hud.favoredTerrains(), currentSeason()]);
      const projection = JSON.stringify([state.trip, state.encounters, state.rest, encountersOf(region.world)]);
      entry.hud.forceSnapshot ||= forceNow;
      if (key !== entry.key) {
        entry.places = regional.destinations(region.world);
        const routes = regional.followRoutes(region.world, applyRouteEdits(base, routeEditsOf(region.world)));
        entry.routes = world.sourceMap ? smoothRoutes(routes, toSource, toLonLat) : routes;
        await entry.hud.refresh();
        entry.key = key; entry.projection = projection;
      } else if (entry.projection !== projection) { await entry.hud.refreshProgress(); entry.projection = projection; }
      else await entry.hud.tick({ force: forceNow });
    } while (entry.again && isPrimaryGM());
  })().catch((err) => console.warn("kg-realms | requested journey sync:", err)).finally(() => { entry.busy = null; });
  return entry.busy;
}

const backgroundNotices=new Set();let backgroundDialogs=Promise.resolve();
function backgroundEncounter(worker,p){
 const scene=worker.scene,key=`${scene.id}:${scene.partyId}:${journeyKey(worker.state)}:${p.encounter.id}:${p.since}`;
 if(backgroundNotices.has(key))return;backgroundNotices.add(key);if(backgroundNotices.size>256)backgroundNotices.delete(backgroundNotices.values().next().value);
 backgroundDialogs=backgroundDialogs.catch(()=>{}).then(async()=>{
  if(!isPrimaryGM()||!sceneParties(scene.realScene).some(t=>t.actor.id===scene.partyId)||worker.progress()?.encounter?.id!==p.encounter.id)return;
  // Already in front (a skip across the parties brought its tab up): its own panel has it.
  if(skipTargets.has(scene.partyId)||focusedScene(scene.realScene)===scene)return;
  const e=p.encounter,escape=foundry.utils.escapeHTML;
  const result=await RealmDialog.wait({window:{title:`${partyLabel(scene)}: encounter`},position:{width:500},rejectClose:false,
   content:`<p><strong>${escape(partyLabel(scene))}</strong> stopped at <strong>${escape(e.name??'an encounter')}</strong>.</p><p>The other party continues to use the shared clock. This party waits here until you resolve its encounter.</p><label>Reason for bypassing<textarea name="resolution" rows="3" placeholder="How was the encounter resolved?"></textarea></label>`,
   buttons:[{action:'run',label:'Run encounter',callback:()=>({run:true})},{action:'bypass',label:'Bypass encounter',disabled:true,callback:(_e,b)=>({reason:b.form.elements.resolution.value.trim()})},{action:'later',label:'Leave waiting',callback:()=>null}],
   render:(_e,dialog)=>{const box=dialog.element.querySelector('[name="resolution"]'),button=dialog.element.querySelector('[data-action="bypass"]');box.addEventListener('input',()=>button.disabled=!box.value.trim());}
  });
  if(!result||!isPrimaryGM()||worker.progress()?.encounter?.id!==e.id)return;
  // Its tab opened, the panel in front announces the encounter (its card, the Perception request), as it was never marked told.
  if(result.run){await focusParty(scene.partyId,scene.realScene);return;}
  if(!result.reason)return;
  if(!await bypassPartyEncounter(scene,e,result.reason,{trip:journeyKey(worker.state)}))return;
  await ChatMessage.create({content:`<p><strong>${escape(partyLabel(scene))}</strong> bypassed ${escape(e.name??'an encounter')}: ${escape(result.reason)}</p>`,whisper:ChatMessage.getWhisperRecipients?.('GM').map(u=>u.id)});
  await syncJourney(scene,{force:true});
 });
}

function syncViewedJourneys() {
  if (!isPrimaryGM()) return;
  const viewed = new Set(Array.from(game.users).filter((u) => u.active).map((u) => u.viewedScene));
  for(const scene of game.scenes)if(scene.getFlag(MODULE_ID,'partyJourneys')&&journeyScenes(scene).some(s=>s.getFlag(MODULE_ID,'journey')?.trip))viewed.add(scene.id);
  for(const id of [...viewed]){const owner=regional.rootScene(game.scenes.get(id));if(owner)viewed.add(owner.id);}
  for (const id of viewed) { const scene = game.scenes.get(id); if (scene && (scene !== canvas.scene || scene.getFlag(MODULE_ID,'partyJourneys'))) syncJourney(scene); }
}

/*
 * The camp's own scene (0.96.2): a camp can be given a scene (Go to <scene> in the camp). On that
 * scene the camp and watch view stays up for everyone, run by the journey on its realm map: the
 * primary GM's background journey, or for players (and other GMs) a quiet copy that reads where the
 * journey stands from the scene. It folds to its bar for an encounter or a combat, and has the GM's
 * way back to the realm map.
 */
const awayCamp = { worker: null, key: null, busy: false, again: false };
/** The journey (a realm scene, or a party's view of one) whose camp has this scene as its own. */
function campJourneyFor(scene) {
  if (!scene || regionOf(scene)) return null;
  for (const s of game.scenes) {
    if (!regionOf(s)) continue;
    for (const v of journeyScenes(s)) {
      const j = v.getFlag(MODULE_ID, "journey");
      if (j?.trip && Object.values(j.watch?.scenes ?? {}).includes(scene.id)) return v;
    }
  }
  return null;
}
async function refreshAwayCamp() {
  if (awayCamp.busy) { awayCamp.again = true; return; }
  awayCamp.busy = true;
  try {
    do {
      awayCamp.again = false;
      // A practice night on one of its watch scenes (it went there with its Go to button): its own camp
      // view, on this client's practice. On any other scene off the realm map the GM's practice ends.
      const P = hud.camp.practice, here = canvas.scene;
      if (P && here && !regionOf(here)) {
        hud.camp.keepPractice = false;
        if (Object.values(P.state?.watch?.scenes ?? {}).includes(here.id)) {
          if (awayCamp.worker && awayCamp.worker !== hud) awayCamp.worker.camp.renderScene(null);
          awayCamp.worker = null; awayCamp.key = null;
          hud.camp.renderScene(hud.camp.prog());
          continue;
        }
        if (game.user.isGM && !P.view) hud.camp.endPractice();
      }
      const journey = campJourneyFor(canvas.scene), key = journey ? `${journey.id}:${journey.partyId ?? ""}` : null;
      if (!journey) { awayCamp.worker?.camp.renderScene(null); awayCamp.worker = null; awayCamp.key = null; continue; }
      let worker;
      if (isPrimaryGM()) { await syncJourney(journey); worker = backgroundJourneys.get(key)?.hud ?? null; }
      else { if (awayCamp.key !== key || !awayCamp.own) awayCamp.own = new TravelHud({ headless: true, getScene: () => journey }); worker = awayCamp.own; }
      if (awayCamp.worker && awayCamp.worker !== worker) awayCamp.worker.camp.renderScene(null);
      awayCamp.worker = worker; awayCamp.key = key;
      if (worker && campJourneyFor(canvas.scene) === journey) worker.camp.renderScene(worker.progress());
    } while (awayCamp.again);
  } catch (err) { console.warn("kg-realms | camp on its own scene:", err); }
  finally { awayCamp.busy = false; }
}

function campWorkEnded(scene) {
  if (!isPrimaryGM()) return;
  if ((scene.realScene??scene) === canvas.scene && hud.el) hud.tick();
  else if (Array.from(game.users).some((u) => u.active && u.viewedScene === scene.id)) syncJourney(scene);
}

function authorityChanged() {
  const config = game.settings.settings?.get(`${MODULE_ID}.primaryGM`);
  if (config) config.choices = primaryGMChoices();
  if (hud.el && hud.state.trip) {
    if (isPrimaryGM()) hud.tick({ force: true });
    else hud.onSyncNeeded?.(hud.scene.id);
  }
  syncViewedJourneys();
}
Hooks.once("ready", authorityChanged);
for (const event of ["userConnected", "createUser", "deleteUser"]) Hooks.on(event, () => authorityChanged());
// Any module's user flag write fires updateUser: only changes to who is GM, who is here, where
// they are looking, or a GM's name (the Primary GM list) matter.
Hooks.on("updateUser", (user, changes) => { if(user.id===game.user.id&&"role" in changes){card.hide();cards.enforceAccess();if(layer.journey)layer.setJourney(...layer.journey);refreshEncounters();} if (userChangeMatters(changes)) authorityChanged(); });

const planner = { open: () => hud.toggle() };
// On a scene an encounter links to: the encounter's small box (its assets, and back to the journey).
// Harvesting (0.96): the GM's harvest window, from a downed creature's token HUD.
const harvest = new HarvestWindow({ hud });
// A player's view of a harvest under way (the GM's is the harvest window's).
const harvestRun = new HarvestRun();
// A player who joins or reloads during a harvest is sent it again.
Hooks.once("ready", () => { if (!game.user.isGM) setTimeout(() => HarvestRun.askAgain(), 1500); });
// Skill challenges (0.97.0): built on a Site or local map, run in one panel for the GM and the party,
// who are the same people a harvest on that scene would take.
const challenges = installChallenges({ party: harvestParty, sceneLevel, onChange: (scene) => { if (scene.id === canvas?.scene?.id) refreshEncounterBox(); } });
// Harvested items made with an icon Foundry doesn't have (0.96.0 to the 0.97.0 test build) get their real one.
Hooks.once("ready", () => { if (isPrimaryGM()) repairHarvestIcons(game.actors).then((n) => { if (n) ui.notifications.info(`KG Realms: fixed the icons of ${n} harvested item${n === 1 ? "" : "s"}.`); }).catch((err) => console.warn(`${MODULE_ID} | harvest icons:`, err)); });
Hooks.on("renderTokenHUD", (app, html) => {
  const token = app.object ?? app.token, root = html instanceof HTMLElement ? html : html?.[0];
  if (!game.user.isGM || !root || !isDowned(token)) return;
  const col = root.querySelector(".col.left") ?? root.querySelector(".col.right");
  if (!col || col.querySelector('[data-action="kgr-harvest"]')) return;
  const b = document.createElement("button");
  b.type = "button"; b.className = "control-icon"; b.dataset.action = "kgr-harvest"; b.dataset.tooltip = "Harvest";
  b.setAttribute("aria-label", "Harvest this creature");
  b.innerHTML = '<i class="fa-solid fa-scissors"></i>';
  b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); harvest.open(token).catch((err) => { console.error(`${MODULE_ID} | harvest window:`, err); ui.notifications.error(`KG Realms: the harvest window could not open: ${err.message}`); }); });
  col.append(b);
});
Hooks.on("canvasReady", () => { if (harvest.el && harvest.sceneId !== canvas.scene?.id) harvest.close(); });
for (const h of ["updateActor", "updateToken", "updateCombatant", "createToken", "deleteToken"]) Hooks.on(h, () => { if (harvest.el) harvestRefresh(); });
const harvestRefresh = foundry.utils.debounce(() => harvest.render(), 150);
// Spoilage (the world setting): fresh meat goes off after 3 days. The primary GM checks as time passes.
const checkSpoilage = foundry.utils.debounce(async () => {
  if (!isPrimaryGM() || !setting("harvestSpoilage")) return;
  try {
    const gone = await spoilFood(game.actors.filter((a) => a.hasPlayerOwner));
    if (gone.length) ChatMessage.create({ content: `<p><i class="fa-solid fa-biohazard"></i> <b>Spoiled</b>: ${gone.map((g) => `${foundry.utils.escapeHTML(g.actor.name)}'s ${g.lb} lb of ${foundry.utils.escapeHTML(g.name.toLowerCase())}`).join(", ")}.</p>`, speaker: { alias: "Harvest" }, whisper: game.users.filter((u) => u.isGM).map((u) => u.id) });
  } catch (err) { console.error(`${MODULE_ID} | spoilage:`, err); ui.notifications.error(`KG Realms: spoilage could not be checked: ${err.message}`); }
}, 1000);

const encounterBox = new EncounterBox({ worldEncounters: () => setting("encounters") ?? {}, openCard: (ref) => openCard(ref), challenge: (scene) => challenges.about(scene), openChallenge: (scene) => challenges.openFrom(scene), onJourneyChanged: (scene) => syncJourney(scene, { force: true }) });
const refreshEncounterBox = () => (regionOf(canvas.scene) ? encounterBox.close() : encounterBox.refresh());
const pins = new PinEditor({
  // The map being edited, so each Ctrl+Z step only lands on the map it was taken on (undo-stack.mjs).
  getWorld: () => current?.region.world ?? null,
  getLayer: () => layer,
  getPlaces: () => current?.places ?? [],
  getPlace: (id) => getPlace(id),
  // The world's own area records (Toril's regions, as rectangles) for areas with no border drawn yet.
  getRegions: () => current?.world?.regions ?? [],
  // A place selected in the editor: the map shows its layer.
  showLayer: (name) => layersRail.setLayer(name),
  // The outlines a place can follow.
  getBorderChoices: (self, name) => (current ? borderChoices(borderIndex(current.region.world), self, name) : []),
  // A geography area can be a biome zone (0.82).
  getBiomes: () => (current ? biomesOf(current.region.world) : null),
  saveBiomes: (fn) => current && saveBiomes(current.region.world, fn),
  openCard: (id, options) => current && openCard({ kind: "realm", world: current.region.world, id }, options),
  getEdits: () => (current ? editsOf(current.region.world) : null),
  saveEdits: (fn) => saveEdits(current.region.world, fn),
  // Places the GM removed from this world, to bring back.
  getRemoved: () => (current ? applyEdits(current.world.places, editsOf(current.region.world), current.region.level, { removed: true }) : []),
  restorePlace: (id) => current && saveEdits(current.region.world, (w) => { if (w.edits?.[id]) { const { removed, ...rest } = w.edits[id]; w.edits = { ...w.edits, [id]: rest }; } return w; }),
  getMarkers: () => moduleMarkers(shippedMarkers(), setting("customMarkers") ?? {}),
  saveMarkers: async (fn) => game.settings.set(MODULE_ID, "customMarkers", fn(foundry.utils.deepClone(setting("customMarkers") ?? {}))),
  // Every place as the map shows it (edits applied), with the raw edits and custom markers, so
  // the export can be imported again or adopted as the module's default.
  exportPlaces: () => {
    if (!current) return;
    const keep = ["id", "name", "kind", "kindChosen", "class", "rank", "lon", "lat", "shape", "layer", "area", "areaClosed", "shore", "follow", "biomeZone", "partOf", "color", "summary", "img", "scene", "gold", "hidden", "visibility", "known", "rumours", "gmNotes", "actor", "marker", "added"];
    const places = current.places.map((p) => Object.fromEntries(keep.filter((k) => p[k] !== undefined && (p[k] !== false || k === "areaClosed")).map((k) => [k, p[k]])));
    const data = { type: "kg-realms-places", world: current.region.world, version: game.modules.get(MODULE_ID).version, edits: editsOf(current.region.world), customMarkers: setting("customMarkers") ?? {}, places };
    foundry.utils.saveDataToFile(JSON.stringify(data, null, 1), "application/json", `${current.region.world}-places.json`);
  },
  importPlaces: () => {
    const input = document.createElement("input");
    input.type = "file"; input.accept = ".json,application/json";
    input.addEventListener("change", async () => {
      try {
        const data = JSON.parse(await input.files[0].text());
        if (data?.type !== "kg-realms-places" || !data.edits) throw new Error("not a KG Realms places export");
        const ok = await RealmDialog.confirm({ window: { title: "Import places" }, content: `<p>Replace this world's place edits with the ${Object.keys(data.edits.edits ?? {}).length} edited and ${Object.keys(data.edits.added ?? {}).length} added places in the file?</p>`, rejectClose: false });
        if (!ok) return;
        await saveEdits(current.region.world, () => data.edits);
        if (data.customMarkers) await game.settings.set(MODULE_ID, "customMarkers", { ...(setting("customMarkers") ?? {}), ...data.customMarkers });
        ui.notifications.info("KG Realms: places imported.");
      } catch (err) { ui.notifications.error(`KG Realms: could not import places (${err.message}).`); }
    });
    input.click();
  },
  // While a marker is dragged, only this client's map moves it.
  preview: (id, [lon, lat]) => {
    if (!current) return;
    drawPlaces(current.places.map((p) => (p.id === id ? { ...p, lon, lat } : p)));
  },
  onClose: () => {
    const tool = ui.controls?.controls?.notes?.tools?.kgRealmsPins;
    if (tool) tool.active = false;
    pins.close();
    ui.controls?.render();
  }
});
const roads = new RoadEditor({
  // The map being edited, so each Ctrl+Z step only lands on the map it was taken on (undo-stack.mjs).
  getWorld: () => current?.region.world ?? null,
  getWorld:()=>current?.region.world,
  getWaterways:()=>current?waterwaysOf(current.region.world):{},
  getLayer: () => layer,
  getRoutes: () => current?.routes ?? { type: "FeatureCollection", features: [] },
  // The roads as the map draws them (curved through their corners), for picking one by a click.
  getDrawnRoutes: () => current?.drawn ?? current?.routes ?? { type: "FeatureCollection", features: [] },
  getBase: () => current?.routesBase ?? { type: "FeatureCollection", features: [] },
  getPlaces: () => current?.places ?? [],
  getEdits: () => (current ? routeEditsOf(current.region.world) : { edited: {}, added: {}, deleted: [] }),
  saveEdits: (fn) => saveRouteEdits(current.region.world, fn),
  getEncounters: () => (current ? encountersOf(current.region.world) : {}),
  saveEncounters: (fn) => saveEncounters(current.region.world, fn),
  openEncounter: (id) => current && openCard({ kind: "encounter", world: current.region.world, id }),
  onClose: () => {
    const tool = ui.controls?.controls?.notes?.tools?.kgRealmsRoads;
    if (tool) tool.active = false;
    roads.close();
    ui.controls?.render();
  }
});

const water = new WaterwayEditor({
  // The map being edited, so each Ctrl+Z step only lands on the map it was taken on (undo-stack.mjs).
  getWorld: () => current?.region.world ?? null,
  // On a Regional map, its crossings: a line drawn from or to one is tied to it (regional-placement.mjs).
  getCrossings: () => (current && regional.links[current.region.world] ? regional.entrances(current.region.world) : []),
  getLayer: () => layer,
  // The place that follows a shoreline; making one, or linking one of its name (the GM's choice).
  shorePlace: (id) => current?.places.find((p) => followOf(p) === `shore:${id}`) ?? null,
  getBorderChoices: (self, name) => (current ? borderChoices(borderIndex(current.region.world), self, name) : []),
  makeShorePlace: async (id) => {
    if (!current) return;
    const world = current.region.world, w = waterwaysOf(world)[id], name = String(w?.name ?? "").trim();
    if (!name) return ui.notifications.warn("KG Realms: name the shoreline first: the place takes its name.");
    const same = current.places.find((p) => !followOf(p) && String(p.name).trim().toLowerCase() === name.toLowerCase());
    if (same && await RealmDialog.confirm({ window: { title: `${name}: link a place` }, content: `<p>A place called <b>${foundry.utils.escapeHTML(same.name)}</b> (${foundry.utils.escapeHTML(same.class ?? "")}) already exists. Link it to this shoreline? Its border will follow the shoreline. Choose No to make a new place instead.</p>`, rejectClose: false })) {
      await savePlaceEdit(world, same.id, { follow: `shore:${id}`, area: null, areaClosed: null, shape: null });
      return ui.notifications.info(`KG Realms: ${same.name} now follows this shoreline.`);
    }
    const placeId = `added-${foundry.utils.randomID()}`;
    await saveEdits(world, (e) => { e.added = { ...(e.added ?? {}), [placeId]: { id: placeId, ...placeFromShore(id, w) } }; return e; });
    ui.notifications.info(`KG Realms: made the place ${name}, on the Geography layer. Set its card and type in the Places tab.`);
  },
  getWaterways: () => (current ? waterwaysOf(current.region.world) : {}),
  saveWaterways: (fn) => saveWaterways(current.region.world, fn),
  // Shorelines whose water leaks round an open end (shoreWater), by id.
  getLeaks: () => (current ? shoreGrids.get(current.region.world)?.grid?.leaks ?? [] : []),
  prepare: () => current && terrainFor(current.region.world, current.world),
  getSeason: () => currentSeason(),
  // The map's water as the travel panel's route finder has it, for Show the map's water.
  getSea: () => hud.sea
});
const biomes = new BiomeEditor({
  // The map being edited, so each Ctrl+Z step only lands on the map it was taken on (undo-stack.mjs).
  getWorld: () => current?.region.world ?? null,
  // Outlines a zone can follow, and the place made from or following it.
  getBorderChoices:(self,name)=>current?borderChoices(borderIndex(current.region.world),self,name,{closedOnly:true}):[],
  zonePlace:id=>current?.places.find(p=>p.biomeZone===id||followOf(p)===`biome:${id}`)??null,
  makeZonePlace:async id=>{
    if(!current)return;const world=current.region.world,z=biomesOf(world).zones?.[id];if(!z)return;
    const placeId=`added-${foundry.utils.randomID()}`;
    await saveEdits(world,e=>{e.added={...(e.added??{}),[placeId]:{id:placeId,...placeFromZone(id,z)}};return e;});
    ui.notifications.info(`KG Realms: made the place ${z.name}, on the Geography layer. Its border follows this zone.`);
  },
  getLayer:()=>layer,getBiomes:()=>current?biomesOf(current.region.world):{},getTerrain:loadTerrain,saveBiomes:fn=>current&&saveBiomes(current.region.world,fn)});
// The Snow tab: this world's snow (snowOf), shown on the map as it changes.
const snowTab = new SnowTab({
  isRegional:()=>!!regional.links[current?.region.world],getEnabled:()=>snowEnabled(current?.region.world),
  setEnabled:async enabled=>{const id=current?.region.world;if(!id||!regional.links[id])return;const all=structuredClone(setting('regionalSnow')??{});all[id]={...all[id],enabled};await game.settings.set(MODULE_ID,'regionalSnow',all);},
  snow, getWorld: () => current?.region.world, getSnow: () => snowOf(current?.region.world),
  saveSnow: (fn) => current && saveSnow(current.region.world, fn),
  getSheet: () => ({ width: SOURCE_MAP.width, height: SOURCE_MAP.height, milesPerPixel: SOURCE_MAP.milesPerPixel }),
  getMonths: () => { const c = game.time.calendar, list = c?.monthsArray ?? (Array.isArray(c?.months?.values) ? c.months.values : Object.values(c?.months?.values ?? {})); return list.length ? list.map((m, i) => game.i18n.localize(m?.name ?? `Month ${i + 1}`)) : Array.from({ length: 12 }, (_, i) => `Month ${i + 1}`); },
  hasTerrain: () => !!current?.world?.terrain
});
const editor = new MapEditor({ pins, roads, water, biomes, snow: snowTab, practice: new PracticeTab({ camp: hud.camp }) });
/** Open or close the map editor: the travel panel steps aside, and the edit-only map markings show meanwhile. */
function setMapEditor(on) {
  if (!game.user.isGM || !current) return;
  if (!on) return editor.onClose();
  if (editor.active) return;

  hud.suspend(true, { keepVisible: true });
  layer.setEditing(true);
  editor.open({ hud: hud.el });
  // Regional crossings show while the map editor is open (regional-service.mjs places).
  if (regional.hasCrossings(current.region.world)) refreshPlaces();
  const tool = ui.controls?.controls?.kgRealms?.tools?.edit;
  if (tool) { tool.active = true; ui.controls?.render(); }
}
editor.onClose = () => {
  layer.setEditing(false);
  const tool = ui.controls?.controls?.kgRealms?.tools?.edit;
  if (tool) tool.active = false;
  editor.close();
  hud.suspend(false);
  if (current && regional.hasCrossings(current.region.world)) refreshPlaces();
  ui.controls?.render();
};
const card = new PlaceCard({
  isBlocked: () => editor.active || hud.editing, hoverDelayMs: () => setting("hoverDelayMs"), getPlace,
  getTrade: p => current && !p.gmOnly && !/^(river-hazard|encounter):/.test(p.id) ? trade.get(current.region.world, p) : null,
  editTrade: p => current && openTradeEditor({ service: trade, world: current.region.world, place: p, changed: () => cards.refresh() }),
  openCard: id => {if(!current||(!game.user.isGM&&privateEncounterId(id)))return;return openCard(getPlace(id)?.cardRef??{kind:/^(river-hazard|encounter):/.test(id)?"encounter":"realm",world:current.region.world,id:id.replace(/^(river-hazard|encounter):/,"")});}
});
registerKinds(cards, {
  realmPlaces, savePlaceEdit, localMaps, trade, cityTravel,
  // A coastal or riverside settlement is a port unless the GM says otherwise.
  autoPort: (p) => hud.autoPort(p),
  // Deletions belong to this world. A later companion reload must not restore them.
  removePlace: (world, id) => {
    const place=regional.places(world).find(p=>p.id===id),ref=regional.recordRef(world,id);
    const targetId=place?.canonicalId??ref.id;
    return saveEdits(place?.canonicalWorld??ref.world, (w) => {
      w.deleted=[...new Set([...(w.deleted??[]),targetId])];
      delete w.added?.[targetId];delete w.edits?.[targetId];
      return w;
    });
  },
  presetFor: (p) => localMaps.presetFor(p.id, current?.region.world ?? defaultWorldId()),
  setupLocal: (entry) => localMaps.applyPreset(entry, { create: true, world: current?.region.world ?? defaultWorldId() }),
  // Show a spot on the realm map, when one is drawn.
  locate: (lon, lat, place) => { if (!layer.frame || !regionOf(canvas.scene)) return; showLayerOf(place); layer.showSpot(lon, lat, 400); },
  encounters: (world) => encountersOf(world),
  saveEncounters: (world, fn) => saveEncounters(world, fn)
});
/** Places on local maps, for search: every local map of a world, or one scene's. Hidden ones only for the GM. */
function localItems({ world = null, scene = null } = {}) {
  const out = [];
  for (const s of scene ? [scene] : game.scenes) {
    const map = s.getFlag(MODULE_ID, "localMap");
    if (!map || (world && map.world !== world)) continue;
    for (const n of s.notes) {
      const r = n.getFlag(MODULE_ID, "local");
      if (!r) continue;
      out.push({ name: r.name, map: map.name, category: r.category, visibility: game.user.isGM ? "discovered" : r.visibility, sceneId: s.id, noteId: n.id });
    }
  }
  return out;
}
/** The map shows the layer a place is on; encounters and hazards show on them all. */
const showLayerOf = (place) => { const name = place && !String(place.id ?? "").startsWith("river-hazard:") && place.kind !== "encounter" ? placeLayer(place) : null; if (name) layersRail.setLayer(name); };
const search = new RealmSearch({
  getLayer: () => layer,
  showLayer: showLayerOf,
  getData: () => current
    ? { places: [...(regional.links[current.region.world]?current.places:regional.destinations(current.region.world)),...hazardPlaces(current.region.world)], regions: (current.world.regions ?? []).filter((r) => r.level === current.region.level), locals: localItems({ world: current.region.world }) }
    : { places: [], regions: [], locals: localItems({ scene: canvas.scene }) },
  goToLocal: (item) => localMaps.goToPlace(item.sceneId, item.noteId),
  // On a settlement map: its named streets too.
  getStreets: () => current ? [] : streetNames.names(),
  showStreet: (name) => streetNames.show(name)
});
const streetNames = new StreetNames();
streetNames.install();

// Time away from a realm map (away-pause.mjs): its journeys stand still while another scene is the
// active one. Parties split while away return at their party's location on the realm map.
const awayQueue = { task: Promise.resolve() };
function syncAway(changedScene = null) {
  if (!isPrimaryGM()) return;
  awayQueue.task = awayQueue.task.catch(() => {}).then(async () => {
    await reconcileAway({ isRealm: (s) => !!regionOf(s), sameMap:(a,b)=>(regional.rootScene(a)?.id??a?.id)===(regional.rootScene(b)?.id??b?.id), write: (s, fn) => writeJourney(s, fn) });
    const active = game.scenes.active;
    if (active && regionOf(active) && (!changedScene || changedScene === active)) await placeSplitParties(active, { isRealm: (s) => !!regionOf(s) });
  }).catch((err) => console.warn("kg-realms | away pause:", err));
}
Hooks.once("ready", () => syncAway());
Hooks.on("updateScene", (scene, changes) => { if ("active" in changes) syncAway(scene); });

/* ---------------------------------------- */
/*  Day and night                            */
/* ---------------------------------------- */

function worldHour() {
  const c = game.time.calendar?.timeToComponents?.(game.time.worldTime);
  return c?.hour ?? 12;
}

function currentLook() {
  const look = setting("look");
  if (look !== LOOKS.auto) return look;
  // Follow the scene's darkness (Foundry's, or Calendaria's when it syncs darkness).
  const dark = canvas?.environment?.darknessLevel ?? canvas?.scene?.environment?.darknessLevel;
  if (Number.isFinite(dark)) return dark >= 0.5 ? LOOKS.night : LOOKS.day;
  const h = worldHour();
  return h >= setting("dayStart") && h < setting("nightStart") ? LOOKS.day : LOOKS.night;
}

/* ---------------------------------------- */
/*  Settings                                 */
/* ---------------------------------------- */

Hooks.once("init", () => {
  registerPlaceLinks(cards);
  const register = (key, data) => game.settings.register(MODULE_ID, key, data);
  registerShell();
  registerIconPackSetting(()=>{localMaps.refreshMarkers(globalThis.canvas?.scene,true);localMaps.editor.render();});
  // KTX2 only (0.65.6): kept registered, hidden, so an old choice reads harmlessly; nothing consults it.
  register("localMapRenderer", { scope: "client", config: false, type: String, default: "ktx2" });
  register("primaryGM", { name: "Primary GM", hint: "Owns journey time, movement, shared camp actions and player requests. If the selected GM is offline, the first connected GM in the user list takes over.", scope: "world", config: true, type: String, default: "", choices: primaryGMChoices(), onChange: () => authorityChanged() });
  register("partyActor", { name: "Party token actor", hint: "Drop a group actor from the Actors sidebar or a compendium. Its members are the travelling characters and NPCs. Scene overrides take priority; split parties have separate tokens and travel state.", scope: "world", config: true, type: String, default: "", onChange: () => { if (hud.el) hud.refresh(); syncViewedJourneys(); } });
  const redraw = () => drawRegion();
  register("look", {
    name: "Day and night", hint: "Follow the world clock (Calendaria's, when installed), or keep the map always in day or night. At night the map darkens and settlements light up.",
    scope: "world", config: true, type: String, default: LOOKS.auto,
    choices: { [LOOKS.auto]: "Follow the clock", [LOOKS.day]: "Always day", [LOOKS.night]: "Always night" },
    onChange: () => layer.setLook(currentLook())
  });
  register("dayStart", { name: "Day starts at", hint: "Hour (0 to 23).", scope: "world", config: true, type: Number, default: 6, range: { min: 0, max: 23, step: 1 }, onChange: () => layer.setLook(currentLook()) });
  register("nightStart", { name: "Night starts at", hint: "Hour (0 to 23).", scope: "world", config: true, type: Number, default: 19, range: { min: 0, max: 23, step: 1 }, onChange: () => layer.setLook(currentLook()) });
  register("maxSide", {
    name: "Largest scene side", hint: "The most pixels a region scene may be across or down. A scale that would make a scene larger is made coarser, and scenes already larger are shrunk as the world loads. How large a scene a machine draws well varies; lower this if large scenes crash or stutter.",
    scope: "world", config: true, type: Number, default: MAX_SIDE, range: { min: 8000, max: 80000, step: 1000 }
  });
  register("relief", { name: "Mountain shading", hint: "Shade the land by its height (the atlas's elevation model).", scope: "client", config: false, type: Boolean, default: true, onChange: redraw });
  register('borders', { name: 'Country and area borders', hint: 'Show country and area boundaries as white dotted lines.', scope: 'client', config: false, type: Boolean, default: false, onChange: redraw });
  register("markerScale", { name: "Map marker size", hint: "Scale of place markers on the map (1 is the default).", scope: "client", config: true, type: Number, default: 1, range: { min: 0.5, max: 2.5, step: 0.1 }, onChange: redraw });
  register("labelScale", { name: "Map label size", hint: "Scale of place names on the map (1 is the default).", scope: "client", config: true, type: Number, default: 1, range: { min: 0.5, max: 2.5, step: 0.1 }, onChange: redraw });
  register("hoverDelayMs", { name: "Place card hover delay (ms)", hint: "How long to hold the pointer over a visible place label or marker before its card appears.", scope: "client", config: true, type: Number, default: 750, range: { min: 0, max: 1500, step: 50 } });
  // Names above effects (0.76): names, markers and the journey drawn above the scene's effects, so a
  // region's water filter ripples the sea but not its name. Off: one map, as before (a little lighter).
  register("namesAbove", { name: "Names above effects", hint: "Draws the realm map's names, markers and the journey above the scene's effects (FXMaster region filters, weather), so they stay readable while the land and water under them ripple. Off: everything is drawn as one picture, under the effects, which is a little lighter on the computer.", scope: "client", config: true, type: Boolean, default: true, onChange: redraw });
  register("highDpi", { name: "Sharp map on high-DPI screens", hint: "Draws the map at your screen's full resolution when its scaling is 150% or more.", scope: "client", config: true, type: Boolean, default: true, onChange: redraw });
  register("placeEdits", { scope: "world", config: false, type: Object, default: {}, onChange: () => { regional.networks.clear(); backgroundJourneys.clear(); card.hide(); refreshPlaces(); if(regional.links[current?.region.world])refreshRoutes(); cards.refresh(); water.refresh(); biomes.refresh(); syncShoreZones().catch((err) => console.warn("kg-realms | shared biome zones:", err)); } });
  register("journalsImported", { scope: "world", config: false, type: Boolean, default: false });
  register("cardRepeatsRemoved", { scope: "world", config: false, type: Boolean, default: false });
  // Travel panel placement, per user (client): -1 until first placed.
  register("seasonalSnow", { name: "Seasonal snow", hint: "Snow on the realm map follows the calendar: full cover near a pole in winter, a patchy band drawing back through spring, the high peaks in summer. Each world's snow lines are set on the map editor's Snow tab. Local maps with a winter picture (Helm's Hold) show it in winter and while it snows.", scope: "world", config: true, type: Boolean, default: true, onChange: () => { attachSnow(); localMaps.applySeasons(); localMapRenderer.refreshSeason(); } });
  register("travelRules", { name: "Travel rules", hint: "2014: off the road, forest, swamp, mountains and ice halve the distance. 2024: terrain caps the pace.", scope: "world", config: true, type: String, default: "2014", choices: { "2014": "D&D 2014", "2024": "D&D 2024" }, onChange: () => hud.refresh() });
  // Prices: the world's money against the book's, from ÷10 ("d10") to ×10 ("x10"), in steps of one.
  const scales = Object.fromEntries([...[10, 9, 8, 7, 6, 5, 4, 3, 2].map((n) => [`d${n}`, `÷${n}${n === 10 ? " (a tenth of the book price)" : ""}`]), ["x1", "×1 (the book price)"], ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [`x${n}`, `×${n}`])]);
  register("priceScale", { name: "Prices", hint: "Local trade prices and default ship and coach fares use this multiplier. A fare you haggle on a leg stays as you set it.", scope: "world", config: true, type: String, default: "x1", choices: scales, onChange: () => { card.hide(); hud.refresh(); cards.refresh(); refreshTradeEditors(); } });
  register("tradeEdits", { scope: "world", config: false, type: Object, default: {}, onChange: () => { card.hide(); cards.refresh(); } });
  register("travelHudX", { scope: "client", config: false, type: Number, default: -1 });
  register("travelHudY", { scope: "client", config: false, type: Number, default: -1 });
  register("travelHudLocked", { scope: "client", config: false, type: Boolean, default: false });
  // The panels' heights (their grips; 0 fits the content), and where the map editor was left.
  register("travelHudH", { scope: "client", config: false, type: Number, default: 0 });
  register("mapEditorX", { scope: "client", config: false, type: Number, default: -1 });
  register("mapEditorY", { scope: "client", config: false, type: Number, default: -1 });
  register("mapEditorLocked", { scope: "client", config: false, type: Boolean, default: false });
  register("mapEditorH", { scope: "client", config: false, type: Number, default: 0 });
  registerWindowAppearance(register);
  register("localPresetsDone", { scope: "world", config: false, type: Array, default: [] });
  register("lookMigrated", { scope: "world", config: false, type: Boolean, default: false });
  register("customMarkers", { scope: "world", config: false, type: Object, default: {}, onChange: () => { pins.refresh(); drawRegion(); } });
  register("routeEdits", { scope: "world", config: false, type: Object, default: {}, onChange: () => refreshRoutes() });
  register("encounters", { scope: "world", config: false, type: Object, default: {}, onChange: () => { refreshEncounters(); cards.refresh(); syncViewedJourneys(); if (canvas.ready) refreshEncounterBox(); } });
  register("encounterDefaultsApplied", {scope:"world", config:false, type:Object, default:{}});
  register("localMapFxEnabled", {scope:"world", config:false, type:Boolean, default:false});
  register("localMapWaterRegions", {name:"Water regions (FXMaster+)",hint:"Performance intensive. Disable if maps load slowly or water effects cause lag.",scope:"world",config:true,type:Boolean,default:true,onChange:async()=>{await enableLocalMapFx().catch(error=>console.warn('kg-realms | Could not enable FXMaster world effects:',error));for(const w of allWorlds())await localMaps.applySceneEffects(w.id);}});
  // A biome save: the editor follows at once; the rest once, a moment after the last of a run of edits
  // (the save itself, and a click right after it, never wait for it), and only what a change can move.
  register("biomes", {scope:"world",config:false,type:Object,default:{},onChange:()=>{biomes.refresh();biomesChanged();}});
  register("waterways", { scope: "world", config: false, type: Object, default: {}, onChange: async () => { refreshPlaces(); if(current)layer.setRiverNames(waterwaysOf(current.region.world)); await hud.refresh(); if (current) await terrainFor(current.region.world, current.world).catch(() => null); water.refresh(); refreshSnowGrid(); syncShoreZones().catch((err) => console.warn("kg-realms | shoreline biome zones:", err)); } });
  // Each world's snow (the Snow tab, snow.mjs): { [world]: { north, south, reversed, midwinter, mountains, hills } }.
  register("regionalSnow",{scope:"world",config:false,type:Object,default:{},onChange:()=>{attachSnow();snowTab.refresh();}});
  register("snow", { scope: "world", config: false, type: Object, default: {}, onChange: () => { if (current) snow.setConfig(snowOf(current.region.world)); snowTab.refresh(); localMaps.applySeasons(); } });
  register("waterwaysOnTop", { scope: "world", config: false, type: Boolean, default: false });
  // Making camp (ui-camp.mjs).
  // Before Advanced watches (0.56.0) foraging had a setting of its own: kept only to carry it over.
  register("forageAtCamp", { scope: "world", config: false, type: Boolean, default: false });
  // Advanced watches (ui-camp.mjs): its own window, Advanced watches in the module settings.
  for (const k of ["advancedWatches", "taskForage", "taskConceal", "taskAlarm", "taskProvision"]) register(k, { scope: "world", config: false, type: Boolean, default: false, onChange: () => hud.render() });
  // Harvesting (0.96).
  register("harvestDCs", { scope: "world", config: false, type: Object, default: {}, onChange: () => harvest.render() });
  harvest.registerSettingsMenu();
  register("harvestHumanoidMeat", { name: "Harvest: eat humanoids and giants", hint: "On: a downed humanoid or giant gives edible meat, as beasts do. Off: they give no meat at all.", scope: "world", config: true, type: Boolean, default: false, onChange: () => harvest.render() });
  register("harvestSpoilage", { name: "Harvest: meat spoils", hint: "On: harvested meat and greens spoil 3 days after the kill, unless Provisioning at camp turns them into rations first.", scope: "world", config: true, type: Boolean, default: false });
  register("campEncounterTable", { scope: "world", config: false, type: String, default: "" });
  register("advancedMigrated", { scope: "world", config: false, type: Boolean, default: false });
  register("rationItem", { scope: "world", config: false, type: String, default: "" });
  register("downtimeReminder", { name: "Camp: downtime reminder", hint: "On: when a camp reaches Setup camp, each player gets a small window, once per camp, to roll their downtime and tell the GM what they are doing (sent to the GM as a whisper).", scope: "world", config: true, type: Boolean, default: true });
  game.settings.registerMenu(MODULE_ID, "advancedWatchesMenu", { name: "Advanced watches", label: "Advanced watches", hint: "Camp tasks for the hour before sleep (Watch, Foraging, Concealment, Alarms), the ration item foraging hands out, and the random encounter table for a night in camp.", icon: "fa-solid fa-campground", type: advancedWatchesMenu(), restricted: true });
  register("watchesAtSea", { name: "Watches at sea", hint: "Off: aboard a crewed ship the crew keeps watch and the party sleeps through. On: the party keeps its watch order on a voyage's nights too.", scope: "world", config: true, type: Boolean, default: false, onChange: () => hud.render() });
  register("showPerceptionDC", { name: "Show Perception DC", hint: "Players see the DC of the checks the travel panel asks for (the watcher's Wisdom (Perception) check, the party's at an encounter on the road, and the forager's Wisdom (Survival) check), and the roll's chat card shows success or failure.", scope: "world", config: true, type: Boolean, default: true, onChange: () => hud.render() });
  // The GM's checkbox in camp, kept from one encounter to the next.
  register("hideEncounterRolls", { scope: "world", config: false, type: Boolean, default: false, onChange: () => hud.render() });

  game.keybindings.register(MODULE_ID, "search", {
    name: "Search the map", hint: "Find a place or region on a KG Realms map.",
    editable: [{ key: "KeyF", modifiers: ["Control"] }],
    onDown: () => {
      if (!regionOf(canvas.scene) && !canvas.scene?.getFlag(MODULE_ID, "localMap")) return false;
      search.toggle();
      return true;
    }
  });
  game.keybindings.register(MODULE_ID, "mapEditor", {
    name: "Map editor", hint: "Open or close the current realm, Regional or local map's editor. GM only.",
    editable: [{ key: "KeyE" }], restricted: true,
    onDown: () => {
      if (!game.user.isGM) return false;
      if (!regionOf(canvas.scene)) {
        if (!canvas.scene?.getFlag(MODULE_ID, 'localMap')) return false;
        localMaps.editor.toggle(!localMaps.editor.active);return true;
      }
      setMapEditor(!editor.active);
      return true;
    }
  });

  // Realm scenes always zoom out until the whole map fits the screen by its longest side (Foundry's
  // own limit, dimensions.scale.min, is lowered as Zoom/Pan Options does). Further out, the map's
  // whole world (Mercator, at MapLibre's zoom) would no longer reach past the screen's edges when
  // the camera sits at the scene's edge; MapLibre then centres the world instead of following the
  // camera and the map slides against the scene, so zooming stops there.
  // Realm scenes zoom in past Foundry's usual 3x, to the map's finest detail.
  const baseMaxZoom = CONFIG.Canvas.maxZoom ?? 3;
  Hooks.on("canvasInit", (c) => { CONFIG.Canvas.maxZoom = regionOf(c.scene) ? REALM_MAX_ZOOM : baseMaxZoom; });
  const Canvas = foundry.canvas.Canvas;
  const constrain = Canvas.prototype._constrainView;
  Canvas.prototype._constrainView = function (view = {}) {
    const dims = this.dimensions, realm = regionOf(this.scene) && layer.frame;
    if (realm && dims?.scale) {
      const { width, height } = this.app.renderer.screen;
      const fit = Math.min(width / (dims.sceneWidth ?? dims.width), height / (dims.sceneHeight ?? dims.height)) * 0.95;
      dims.scale.min = Math.min(dims.scale.min, fit);
    }
    const out = constrain.call(this, view);
    if (!out || !realm) return out;
    const { width, height } = this.app.renderer.screen;
    const least = worldFloor(layer.frame, dims, width, height);
    return out.scale < least ? { ...out, scale: least } : out;
  };

  layer.onError = (err) => {
    console.warn(`${MODULE_ID} |`, err);
    if (game.user.isGM) ui.notifications.error(`KG Realms: ${err.message}`);
  };

  game.modules.get(MODULE_ID).api = {
    get layer() { return layer; },
    generate: () => openGenerator(),
    /** Local maps: make(scene), settings(scene), convert(scene, place). */
    localMaps,
    // members(group): the party's people (KG Transit boards them as a party, 0.99.34).
    parties:{groups:(scene=canvas.scene)=>sceneParties(scene),members:actor=>groupMembers(actor),focus:(id,scene=canvas.scene)=>focusParty(id,scene),split:token=>partyInterface.open(token.document??token),merge:(left,right)=>partyInterface.open(left.document??left,right.document??right),link:party=>siteParty.setLinked(party.document??party,true),unlink:party=>siteParty.setLinked(party.document??party,false),level:(scene=canvas.scene)=>sceneLevel(scene)},
    localMapRenderer: { status: () => localMapRenderer.status() },
    settlementTransit:{open:(target,scene=canvas.scene)=>cityTravel.open(scene,target),editRoads:()=>cityTravel.openRoads(),preview:(target,mode='walk',scene=canvas.scene)=>cityTravel.fleet.selected(scene).preview(scene,target,mode),start:(target,options,scene=canvas.scene)=>cityTravel.fleet.selected(scene).start(scene,target,options),status:()=>structuredClone(cityTravel.fleet.state())},
    mapAssets,
    /** Place cards: cards.open({ kind: "realm", world, id } | { kind: "local", scene, note } | { kind: "encounter", world, id }, { edit }). */
    cards,
    biomes: {
      actor:actor=>foundry.utils.deepClone(actor?.getFlag(MODULE_ID,"biome")??null),
      get party(){return foundry.utils.deepClone(hud.currentBiome());},
      types:(world=current?.region.world??defaultWorldId())=>foundry.utils.deepClone(biomeTypes(biomesOf(world))),
      zones:(world=current?.region.world??defaultWorldId())=>foundry.utils.deepClone(biomesOf(world).zones??{}),
      async at(lon,lat,{world=current?.region.world??defaultWorldId()}={}){await loadShippedBiomes(world);const data=await worldWithSheet(world),grid=await terrainFor(world,data),query=biomeLookup(biomesOf(world),(await import("./travel.mjs")).terrainLookup(grid),lonLatToSource);return biomeFlag(query(...lonLatToSource(lon,lat)),{world});},
      sync:()=>hud.syncBiome()
    },
    /** Make a region scene without the dialog: { world, level, bounds, milesPer100, grid, name, view }. */
    generateRegion,
    /** Worlds (worlds.mjs): register one from its own module, and list those registered. */
    regionalMaps: {configure:scene=>regional.configure(scene??canvas.scene), links:()=>structuredClone(regional.links)},
    registerWorld,
    worlds: () => allWorlds(),
    world: (id = defaultWorldId()) => loadWorld(id),
    regionOf,
    latLonToScene: (lat, lon) => (layer.frame ? latLonToScene(layer.frame, lat, lon) : null),
    sceneToLatLon: (x, y) => (layer.frame ? sceneToLatLon(layer.frame, { x, y }) : null),
    /** A lat/lon to scene projection for any region scene, drawn or not. */
    projector(scene) {
      const r = regionOf(scene);
      const rect = scene?.dimensions?.sceneRect;
      if (!r || !rect) return null;
      const frame = makeFrame(r.bounds, rect);
      return (lat, lon) => latLonToScene(frame, lat, lon);
    }
  };
});

/* ---------------------------------------- */
/*  Weather off on region scenes             */
/* ---------------------------------------- */

// Region scenes made before 0.1.1 have Calendaria's weather on, and its sprites over a scene tens of
// thousands of pixels across crash the client as the world loads. At setup (the world's data is
// loaded, the scene not yet drawn) each region scene without a Calendaria weather choice is set to
// off in memory, so this load draws it without weather; the GM saves it once the world is ready.
// A GM who turns weather back on in Calendaria's scene settings keeps it.
//
// Scenes larger than the "Largest scene side" setting are
// shrunk the same way, before they are drawn: a coarser scale, the same area of the world (the map
// is drawn from it, so it stays right), and the scene's tokens, notes, drawings, tiles, lights and
// sounds moved with it.
//
// The changes are made in memory at setup and written once the world is ready, with diff off:
// Foundry otherwise compares against memory, finds nothing changed, and saves nothing.
const repairs = []; // { scene, data, embedded: { Token: [{ _id, ... }], ... }, weather, shrunk }
let repaired = false;
/**
 * Once, the first time the canvas draws (the world's scenes are loaded by then, and nothing is
 * drawn yet; the "setup" hook comes before the scenes are loaded).
 */
function repairScenes() {
  if (repaired || !game.scenes) return;
  repaired = true;
  for (const scene of game.scenes) {
    const region = regionOf(scene);
    if (!region) continue;
    const data = {}, embedded = {};
    // Weather is no longer turned off on region scenes; heavy effects are filtered instead.
    const weather = false;
    const expanded = region.world === "toril" && region.level === "surface" && region.version < 2
      && region.bounds.west === -82 && region.bounds.east === -27 && region.bounds.south === 6 && region.bounds.north === 58;
    const bounds = expanded ? { ...region.bounds, west: -84 } : region.bounds;
    // Every realm scene is kept at the one scale (generator.mjs SCALE).
    const shrunk = region.milesPer100 !== SCALE || Math.max(scene.width, scene.height) > maxSide();
    if (shrunk || expanded) {
      const miles = SCALE;
      const { width, height } = sceneSizeAt(bounds, miles);
      const size = scene.grid.size, pad = scene.padding;
      const offset = (w, h) => [Math.ceil((w * pad) / size) * size, Math.ceil((h * pad) / size) * size];
      const [ox, oy] = offset(scene.width, scene.height), [nx, ny] = offset(width, height);
      const oldFrame = makeFrame(region.bounds, { x: ox, y: oy, width: scene.width, height: scene.height });
      const newFrame = makeFrame(bounds, { x: nx, y: ny, width, height });
      const f = newFrame.kx / oldFrame.kx;
      const fy = newFrame.ky / oldFrame.ky;
      const at = (x, y) => {
        const ll = sceneToLatLon(oldFrame, { x, y }), p = latLonToScene(newFrame, ll.lat, ll.lon);
        return [p.x, p.y];
      };
      foundry.utils.mergeObject(data, {
        width, height, grid: { distance: miles },
        initial: { x: width / 2, y: height / 2, scale: Math.max(0.05, Math.min(1, 1600 / Math.max(width, height))) },
        flags: { [MODULE_ID]: { milesPer100: miles, ...(expanded ? { bounds, version: 2 } : {}) } }
      });
      for (const [name, coll, sized] of [["Token", scene.tokens, false], ["Note", scene.notes, false], ["Drawing", scene.drawings, true], ["Tile", scene.tiles, true], ["AmbientLight", scene.lights, false], ["AmbientSound", scene.sounds, false]]) {
        if (!coll?.size) continue;
        embedded[name] = coll.contents.map((d) => {
          const [x, y] = at(d.x, d.y);
          const u = { _id: d.id, x, y };
          if (sized && d.width != null) Object.assign(u, { width: d.width * f, height: d.height * fy });
          if (sized && d.shape?.width != null) u.shape = scaledDrawingShape(d.shape, f, fy);
          return u;
        });
      }
    }
    if (!weather && !shrunk && !expanded) continue;
    scene.updateSource(data);
    for (const [name, list] of Object.entries(embedded)) for (const u of list) scene.getEmbeddedDocument(name, u._id)?.updateSource(u);
    repairs.push({ scene, data, embedded, weather, shrunk, expanded });
  }
}
Hooks.once("init", () => {
  const Canvas = foundry.canvas.Canvas;
  const draw = Canvas.prototype.draw;
  Canvas.prototype.draw = function (...args) {
    try { repairScenes(); } catch (err) { console.error(`${MODULE_ID} | repairing region scenes`, err); }
    return draw.apply(this, args);
  };
});
// KG Realms is the engine: with no world module installed there is nothing to draw.
Hooks.once("ready", () => {
  if (game.user.isGM && !allWorlds().length) ui.notifications.warn('KG Realms has no realm map yet. Create one by right-clicking a scene with a map picture and choosing Make realm world, or install and enable a companion realm module.', { permanent: true });
});
Hooks.once("ready", () => {
  applySceneAmbience((s) => !!regionOf(s), (s) => !!s.getFlag(MODULE_ID, "localMap"))
    .catch((err) => console.error(`${MODULE_ID} | setting scene ambience`, err));
});
Hooks.once("ready", async () => {
  repairScenes();
  if (!game.user.isGM || !repairs.length) return;
  for (const { scene, data, embedded } of repairs) {
    await scene.update(data, { diff: false, render: false });
    for (const [name, list] of Object.entries(embedded)) await scene.updateEmbeddedDocuments(name, list, { diff: false, render: false });
  }
  const shrunk = repairs.filter((r) => r.shrunk).map((r) => `${r.scene.name} (now 100 px = ${r.scene.getFlag(MODULE_ID, "milesPer100")} mi)`);
  const weather = repairs.filter((r) => r.weather).length;
  const expanded = repairs.filter((r) => r.expanded).length;
  if (shrunk.length) ui.notifications.info(`KG Realms: converted to 100 px = ${SCALE} mi, with tokens, notes, drawings, tiles, lights and sounds moved to the same places on the map: ${shrunk.map((r) => r.split(" (")[0]).join(", ")}.`, { permanent: true });
  // The canvas was drawn while the scene was being changed: draw it again from the saved scene.
  if (repairs.some((r) => (r.shrunk || r.expanded) && r.scene === canvas.scene)) await canvas.draw();
  if (expanded) ui.notifications.info(`KG Realms: extended ${expanded} full Faerûn scene(s) west to include the Moonshae Isles.`);
  if (weather) ui.notifications.info(`KG Realms: weather effects turned off on ${weather} region scene(s). Turn them back on in a scene's Calendaria settings if you want them.`);
});

/* ---------------------------------------- */
/*  Drawing                                  */
/* ---------------------------------------- */

async function drawRegion() {
  teardown();
  const scene = canvas.scene;
  const region = regionOf(scene);
  if (!canvas.ready || !region) return;
  let world;
  try {
    world = await loadWorld(region.world);
    await regional.prepare(region.world);
    // This world's map sheet, for everything drawn from here (source-map.mjs).
    applySourceMap(world.sourceMap);
  } catch (err) {
    return layer.onError(err);
  }
  // The module's waterways, under the world's own (the waterways editor and the travel panel).
  await loadShippedWaterways(region.world);
  await loadShippedBiomes(region.world);
  if (canvas.scene !== scene) return;
  current = { scene, region, world, places: [] };
  current.places = placesFor(region.world, world.places, region.level);
  layer.places = placesGeoJSON(current.places, outlinedIds(current.places, world.regions));
  layer.areas = areasGeoJSON(current.places, world.regions);
  layer.mapLayers = chosenLayers();
  // A Regional map's roads carry its realm sections even before it has roads of its own (regional-service.mjs).
  if (world.routes || regional.links[region.world]) {
    const file = world.routes ? await roadFile(worldUrl(region.world, world.routes)).catch(() => null) : { type: "FeatureCollection", features: [] };
    current.routesBase = file && regional.withSections(region.world, file);
    if (current?.scene !== scene) return;
    current.routes = current.routesBase ? regional.followRoutes(region.world,applyRouteEdits(current.routesBase, routeEditsOf(region.world))) : null;
    current.drawn = curved(current.routes);
    layer.routes = current.drawn;
  }
  const terrain=await mapAssets.prepare({world:region.world,sourceMap:world.sourceMap});
  if(current?.scene!==scene)return;
  await layer.draw({
    terrain,
    world: region.world, level: region.level, bounds: world.sourceMap?.bounds ?? region.bounds,
    look: currentLook(), relief: setting("relief"), regions: world.regions, ground: 'tapestry', borders: setting('borders'),
    sharp: setting("highDpi") && window.devicePixelRatio >= 1.5,
    namesAbove: setting("namesAbove") !== false,
    markerScale: setting("markerScale"), labelScale: setting("labelScale"),
    // The map darkens itself only for "always night"; following the clock, Foundry's darkness does it.
    dim: () => setting("look") === LOOKS.night, customMarkers: () => moduleMarkers(shippedMarkers(), setting("customMarkers") ?? {}),
    attribution: world.source,
      detail: world.detail,
      // A Regional map's places show at its own zooms (source-map.mjs placeZooms), not its picture's.
      sourceMap: world.sourceMap && regional.links[region.world] ? { ...world.sourceMap, regional: true } : world.sourceMap,
      groundGeometry: world.ground ? Object.fromEntries(["land", "water", "cover", "rivers", "borders", "roads", "trails", "cliffs", "nature", "forests", "frame"].filter((k) => world.ground[k]).map((k) => [k, worldUrl(region.world, world.ground[k])])) : null
  });
  if (current?.scene !== scene) return;
  refreshEncounters();
  layer.setRiverNames(waterwaysOf(current.region.world));
  journeyLight.attach(layer.frame);
  journeyLight.setRoutes(current.drawn);
  hud.mount();
  layersRail.mount();
  if(regional.links[region.world])layersRail.setLayer("places");
  nightLights.draw(current.places, layer.frame);
  attachSnow();
  // The edit-only markings (hidden places ringed, edited names coloured) show only in the map editor.
  layer.setEditing(false);
  card.attach(layer);
  // Back from a local map: centre on its place.
  const focusId = localMaps.takeRealmFocus(scene.id), focus = focusId ? getPlace(focusId) : null;
  if (focus) { const c = latLonToScene(layer.frame, focus.lat, focus.lon); canvas.animatePan({ x: c.x, y: c.y, scale: Math.max(canvas.stage.scale.x, 1.5), duration: 500 }); }
}

/**
 * A world's snow (snow.mjs): the GM's settings for it (the Snow tab) over what its module ships
 * (its definition's snow; Toril's month-by-month line from KG Realms: Faerûn).
 */
function snowOf(worldId) {
  const def = worldDef(worldId);
  return snowConfig((setting("snow") ?? {})[worldId], def?.snow ?? (worldId === "toril" ? TORIL_SNOW : undefined));
}
async function saveSnow(worldId, fn) {
  const all = foundry.utils.deepClone(setting("snow") ?? {});
  all[worldId] = fn(foundry.utils.deepClone(all[worldId] ?? {}));
  await game.settings.set(MODULE_ID, "snow", all);
}
const monthCount = () => { const c = game.time.calendar; return c?.monthsArray?.length || (Array.isArray(c?.months?.values) ? c.months.values.length : Object.keys(c?.months?.values ?? {}).length) || 12; };
/** Today's snow lines on a world's map (the drawn world's sheet), or null when snow is off. */
const snowEnabled=id=>mapSnowEnabled(id,regional.links,setting("regionalSnow"),setting("seasonalSnow"));
function snowToday(worldId) {
  if (!snowEnabled(worldId) || !SOURCE_MAP?.height) return null;
  return snowLines(yearFraction(game.time.components, game.time.calendar), snowOf(worldId), { height: SOURCE_MAP.height, milesPerPixel: SOURCE_MAP.milesPerPixel, months: monthCount() });
}

/** Seasonal snow on the map, from the world's terrain grid, its snow settings and the date. */
async function attachSnow() {
  snow.detach();
  const region = current, world = region?.world;
  if (!world?.sourceMap || !layer.map || !snowEnabled(region.region.world)) return;
  const grid = await terrainFor(region.region.world, world).catch((err) => { console.warn("kg-realms | seasonal snow is off:", err); return null; });
  if (!grid || current !== region || !layer.map || !snowEnabled(region.region.world)) return;
  snow.attach(layer, {
    grid, config: snowOf(region.region.world), sheet: { height: world.sourceMap.height, milesPerPixel: world.sourceMap.milesPerPixel },
    toSheet: (lon, lat) => lonLatToSource(lon, lat),
    // "Always night" darkens the map itself; judge colours as they are by day.
    gain: () => (setting("look") === LOOKS.night ? 1 / 0.42 : 1)
  }).catch((err) => console.warn("kg-realms | seasonal snow is off:", err));
}
/** Shorelines changed: snow follows the new water. */
async function refreshSnowGrid() {
  const region = current;
  if (!region?.world?.sourceMap || !snow.map) return;
  const grid = await terrainFor(region.region.world, region.world).catch(() => null);
  if (grid && current === region) snow.setGrid(grid);
}

// The layers rail on the travel panel's edge (ui-layers.mjs): which layer the map shows, this viewer's own.
const layersRail = new LayersRail({ getPanel: () => hud.el, onChange: (names) => layer.setMapLayers(names) });

function teardown() {
  travelBounce.stop();
  journeyLight.destroy();
  nightLights.destroy();
  snow.detach();
  editor.close();
  hud.unmount();
  layersRail.unmount();
  card.detach();
  search.close();
  layer.destroy();
  current = null;
}

Hooks.on("canvasReady", () => { drawRegion(); enforceWeatherFilter(regionOf); refreshEncounterBox(); refreshAwayCamp(); });
// The camp's own scene follows its journey; the encounter box and the camp view fold for combat.
Hooks.on("updateScene", (scene, changes) => { const own = changes.flags?.[MODULE_ID]; if (own && ("journey" in own || "partyJourneys" in own) && !regionOf(canvas.scene)) refreshAwayCamp(); });
for (const name of ["combatStart", "updateCombat", "deleteCombat"]) Hooks.on(name, (combat, changes) => { if (name === "updateCombat" && !("started" in (changes ?? {})) && !("round" in (changes ?? {}))) return; refreshEncounterBox(); if (awayCamp.worker) refreshAwayCamp(); });
// While a fight runs on the viewed scene the scene navigation hides, so it never sits over the combat tracker (0.99.19).
const markCombat = () => document.body?.classList.toggle("kgr-in-combat", !!game.combat?.started);
// Block body on purpose: classList.toggle returns false outside combat, and Foundry 14 fires canvasReady
// with Hooks.call, where a listener returning false stops every listener registered after it.
for (const name of ["canvasReady", "createCombat", "combatStart", "updateCombat", "deleteCombat"]) Hooks.on(name, () => { markCombat(); });
Hooks.once("ready", markCombat);
// The party pills show each party's portraits: a new member, name or picture redraws them.
Hooks.on("updateActor", (actor, changes) => { if (hud.el && sceneParties(hud.scene?.realScene ?? hud.scene).length > 1 && (actor.type === "group" ? "system" in changes || "name" in changes : "img" in changes || "name" in changes)) hud.render(); });
Hooks.once("ready", () => installWeatherFilter(regionOf));
Hooks.on("updateUser", (user, changes, _options, userId) => receiveCampMessage(user, changes, userId, (message, sender) => hud.camp.onMessage(message, sender)));
// Explicit journey sync requests are read-only requests; only the primary GM writes state.
// Each player's requests for a scene: answered at once, then at most once every 2 seconds (a
// follow-up answers any that came in between). Checked again when answered.
const answerSync = requestCoalescer((userId, sceneId) => {
  const user = game.users.get(userId), scene = game.scenes.get(sceneId);
  if (isPrimaryGM() && user?.active && scene && regionOf(scene)) syncJourney(scene, { force: true });
});
Hooks.once("ready", listenForShops);
Hooks.once("ready", () => game.socket.on(`module.${MODULE_ID}`, (m, userId) => {
  // The harvest under way: the GM sends it, each player rolls theirs and sends the total back.
  if (typeof m?.type === "string" && m.type.startsWith("harvest-")) {
    if (game.user.isGM) harvest.receive(m, userId); else harvestRun.receive(m, userId);
    return;
  }
  // A skill challenge: a player's roll or spell request, for the primary GM.
  if (challenges.receive(m, userId)) return;
  // A Peddler shop the GM opened from a pin, for the players on its scene.
  if (receivePeddler(m, userId)) return;
  if (m?.type === "request-sync") {
    const from = userId ?? m.user;
    if (isPrimaryGM() && typeof from === "string" && typeof m.scene === "string") answerSync(`${from}:${m.scene}`, from, m.scene);
    return;
  }
  // Camp changes arrive through authenticated User document updates.
}));
Hooks.once("ready", () => migrateWaterways().catch((err) => console.warn(`${MODULE_ID} | waterways migration:`, err)));
// A check the camp asked for, rolled (or raised by a Tenacity spend): the GM's panel follows its chat card.
Hooks.on("createChatMessage", (m) => hud.camp.onRoll(m));
Hooks.on("updateChatMessage", (m) => hud.camp.onRoll(m));
// Read-only, only when a check is made. Works on encounter scenes too, without routing or polling.
function* activeCampChecks() {
  for (const real of game.scenes) for(const scene of journeyScenes(real)) {
    if(scene.partyId&&focusedScene(real)!==scene)continue;
    const j = scene.getFlag(MODULE_ID, "journey"), p = j?.now;
    if (!j?.trip || !j.watch?.campId || !p || !(p.status === "resting" || p.camp) || !/^w\d+$/.test(j.watch.scene?.step ?? "")) continue;
    const probe = new TravelHud({ getScene: () => scene, headless: true });
    yield { camp: probe.camp, progress: p };
  }
}
Hooks.on("dnd5e.preRollAbilityCheckV2", (config) => { applyWatchFatigue(config, activeCampChecks()); });
Hooks.on("renderChatMessageHTML", (message, html) => {
  const root = html instanceof HTMLElement ? html : html?.[0];
  root?.querySelectorAll("[data-kgr-camp-roll]").forEach((button) => button.addEventListener("click", async () => {
    button.disabled = true;
    try { await rollCampRequest(JSON.parse(button.dataset.kgrCampRoll), { showDC: game.modules.get("tenacity")?.active || setting("showPerceptionDC") }); }
    catch (err) { console.warn("kg-realms | camp roll request:", err); }
    finally { if (button.isConnected) button.disabled = false; }
  }));
});
// Show Perception DC is always on while Tenacity is active: the box is ticked and locked, and says why.
Hooks.on("renderSettingsConfig", (app, html) => {
  const root = html instanceof HTMLElement ? html : html?.[0];
  groupRealmSettings(root);
  if (game.user.isGM) partyPicker(root?.querySelector(`[name="${MODULE_ID}.partyActor"]`));
  const gm = root?.querySelector(`[name="${MODULE_ID}.primaryGM"]`);
  if (gm) {
    const value = setting("primaryGM");
    gm.replaceChildren(...Object.entries(primaryGMChoices()).map(([id, name]) => new Option(name, id, false, id === value)));
  }
  if (!game.modules.get("tenacity")?.active) return;
  const input = root?.querySelector(`[name="${MODULE_ID}.showPerceptionDC"]`);
  if (!input || input.disabled) return;
  input.checked = true;
  input.disabled = true;
  const note = document.createElement("p");
  note.className = "hint";
  note.textContent = "Always on: Tenacity is active, so players can see what a spend needs.";
  input.closest(".form-group")?.append(note);
});
Hooks.on("renderSceneConfig", (app, html) => {
  if (!game.user.isGM) return;
  const scene = app.document ?? app.object, root = html instanceof HTMLElement ? html : html?.[0];
  scenePartyPicker(root, scene);
  siteParty.sceneConfig(root, scene);
  sceneMapPicture(root, scene);
  localMapPicture(root,scene);
});
// Once (0.56.0): a world that foraged at camp keeps foraging, now a task of Advanced watches.
Hooks.once("ready", async () => {
  if (!isPrimaryGM() || setting("advancedMigrated")) return;
  if (setting("forageAtCamp")) { await game.settings.set(MODULE_ID, "advancedWatches", true); await game.settings.set(MODULE_ID, "taskForage", true); }
  await game.settings.set(MODULE_ID, "advancedMigrated", true);
});
// A character's speed or load changed (an item picked up or dropped): the travel panel's speed and
// its encumbered warning follow.
// 0.97.5: hit points, resources and effects change all the time in play; only walking speed, load
// and favored terrain matter to travel, so journeys are worked out again only when those change.
let partyTravelKey = null;
const partyTravelSignature = () => JSON.stringify(Array.from(game.actors ?? []).filter((a) => a.type === "character" || a.type === "group").map((a) => {
  const s = a.system ?? {}, enc = s.attributes?.encumbrance;
  return [a.id, s.attributes?.movement, enc?.value, enc?.max, enc?.pct, a.type === "group" ? (s.members ?? []).map((m) => m.actor?.id ?? m.id ?? m) : null, a.statuses ? [...a.statuses].filter((x) => /encumber|exhaust|prone|grappled|restrained/.test(x)) : null];
}).concat([hud.scene ? hud.favoredTerrains() : null]));
const partyChanged = foundry.utils.debounce(() => {
  const key = partyTravelSignature();
  if (key === partyTravelKey) { hud.el && hud.render(); return; }
  partyTravelKey = key;
  syncViewedJourneys();
  if (!hud.el) return;
  // A speed other than the route was worked out with changes its days; else only the line.
  if (hud.routeFeet != null && (hud.speed().feet !== hud.routeFeet || JSON.stringify(hud.favoredTerrains()) !== hud.routeFavored)) hud.refresh(); else hud.render();
}, 200);
Hooks.on("updateUser", (_user, changes) => { if ("character" in changes) partyChanged(); });
const partyMoved = foundry.utils.debounce(() => { if(!current)return;if(hud.el&&!hud.state.trip)hud.refresh();else hud.syncBiome(); }, 120);
for (const h of ["updateActor", "createItem", "updateItem", "deleteItem", "createActiveEffect", "deleteActiveEffect"]) Hooks.on(h, (doc,changes) => { if(h==="updateActor"&&onlyBiomeFlagChanged(changes))return;const a = doc?.documentName === "Actor" ? doc : doc?.parent ?? doc?.actor; if (a?.type === "character" || a?.type === "group") partyChanged(); });
Hooks.once("ready", async () => {
  if (!game.user.isGM || setting("lookMigrated")) return;
  if (setting("look") === LOOKS.day) await game.settings.set(MODULE_ID, "look", LOOKS.auto);
  await game.settings.set(MODULE_ID, "lookMigrated", true);
});
Hooks.on("canvasTearDown", () => teardown());
Hooks.on("canvasPan", () => { layer.update(); editor.viewChanged(); });
Hooks.on("updateScene", (scene, changes) => {
  const own=changes.flags?.[MODULE_ID]??{};
  if('partyFocus' in own && (scene===canvas.scene||scene.id===hud.scene?.id)){hud.mount();syncJourney(scene,{force:true});return;}
  if('partyJourneys' in own){
    if((scene===canvas.scene||scene.id===hud.scene?.id)&&hud.el){const change=own.partyJourneys?.[hud.scene.partyId];if(change){if(needsRouteRefresh(change)||(!game.user.isGM&&'sharedPlan' in change))hud.refresh({sceneUpdate:true});else if(Object.keys(change).some(k=>k!=='now'))hud.refreshProgress();else hud.tick();}else hud.render();}
    if(isPrimaryGM()&&Object.values(own.partyJourneys??{}).some(v=>Object.keys(v??{}).some(k=>k!=='now')))syncJourney(scene);
    refreshEncounterBox();return;
  }
  // A journey's encounters, or where it waits, changed: the encounter box on another scene follows.
  if (scene !== canvas.scene && foundry.utils.hasProperty(changes, `flags.${MODULE_ID}.journey`)) {
    refreshEncounterBox();
    const j = changes.flags[MODULE_ID].journey ?? {};
    if (Object.keys(j).some((k) => k !== "now") && Array.from(game.users).some((u) => u.active && u.viewedScene === scene.id)) syncJourney(scene);
  }
  if ((scene === canvas.scene || scene.id===hud.scene?.id) && foundry.utils.hasProperty(changes, `flags.${MODULE_ID}.journey`)) {
    // The GM's progress note alone needs a redraw, not a new plan.
    const j = changes.flags[MODULE_ID].journey ?? {};
    // A player picks up the route the GM's client saved (0.96.3).
    if (needsRouteRefresh(j) || (!game.user.isGM && "sharedPlan" in j)) return hud.refresh({ sceneUpdate: true });
    return Object.keys(j).some((k) => ["encounters", "trip", "rest"].includes(k)) ? hud.refreshProgress() : hud.tick();
  }
  if (scene === canvas.scene && flagsNeedRedraw(own)) drawRegion();
});
Hooks.on("updateToken", (doc, changes, options) => {
  if (options?.kgRealmsTravel) travelBounce.start(doc, options.animation?.duration ?? 0);
  if (doc.parent !== canvas.scene || !("x" in changes || "y" in changes) || hud.state.trip) return;
  if (hud.partyTokens()[0]?.document?.id === doc.id) partyMoved();
});
Hooks.on("lightingRefresh", () => { if (setting("look") === LOOKS.auto && layer.options && layer.options.look !== currentLook()) layer.setLook(currentLook()); });
const seasonDay = dayGate();
Hooks.on("updateWorldTime", () => {
  if (setting("look") === LOOKS.auto) layer.setLook(currentLook());
  // The snow line moves with the date, and seasonal local maps with it (checked once a day: a
  // change in the weather has its own hook).
  snow.setDate();
  if (seasonDay(game.time.components)) localMaps.applySeasons();
  // The party travels with the clock.
  if (current && hud.el && (!isPrimaryGM()||!current.scene.getFlag(MODULE_ID,'partyJourneys'))) hud.clockTick();
  if (isPrimaryGM()) syncViewedJourneys();
  // The camp view on the camp's own scene follows the clock.
  if (awayCamp.worker) refreshAwayCamp();
  // Harvested meat spoils with the days, when the world's setting says so.
  checkSpoilage();
});

/* ---------------------------------------- */
/*  Scene controls and the Scenes sidebar    */
/* ---------------------------------------- */

Hooks.on("getSceneControlButtons", (controls) => {
  const scene = canvas.scene;
  const realm = !!regionOf(scene), local = !realm && !!scene?.getFlag(MODULE_ID, "localMap");
  sceneEditorTools(controls, {
    scene, isGM: game.user.isGM, map: realm || local, canTravel: realm || isPrimaryGM(),
    active: local ? localMaps.editor.active : editor.active,
    edit: on => local ? localMaps.editor.toggle(on) : setMapEditor(on),
    travel: () => {
      if (local) return localMaps.editor.active ? localMaps.editor.close() : cityTravel.open();
      if (editor.active) return setMapEditor(false);
      return planner.open();
    },
    search: () => search.toggle(),
    challenge: challenges.allowed(scene) ? () => challenges.openFrom(scene) : null
  });
});

Hooks.on("renderSceneDirectory", (app, html) => {
  const root = html instanceof HTMLElement ? html : html[0];
  renderGeneratorButton(root);
});
