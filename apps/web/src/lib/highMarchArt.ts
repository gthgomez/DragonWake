/**
 * High March painted art kit (DW22) — runtime resolver.
 *
 * Source: owner-provided DW-Muse.zip (SHA-256 ade2d1e8…951b5f, verified
 * against catalog.json; all 129 file hashes match). This module is the
 * production promotion path for that candidate kit: the painted terrain,
 * building tiers, units, commanders, icons, field sites, village plots
 * and wyrm poses resolve here from authoritative game state (building
 * type+level, unit id, commander name, dragon lifeStage/physicalState),
 * never from CSS substitution or a preview harness. Set
 * VITE_HIGHMARCH_ART=0 at build time to roll back to the legacy atlas/SVG
 * terrain; the legacy files remain shipped for exactly that purpose.
 */
export type HighMarchTier = "stone" | "bronze" | "gold";

const BASE = "/art/highmarch";

/** Build-time rollback switch: default ON (painted), "0" = legacy art. */
export function highMarchEnabled(): boolean {
  return import.meta.env.VITE_HIGHMARCH_ART !== "0";
}

export function highMarchTierOf(level: number): HighMarchTier {
  if (level >= 7) return "gold";
  if (level >= 4) return "bronze";
  return "stone";
}

// GENERATED from catalog.json at integration time (DW22 High March). Do not hand-edit hashes.
export const HIGHMARCH_DIMS: Record<string, [number, number]> = {
  "art/bronze/archive_spire.png": [274, 349],
  "art/bronze/barracks.png": [351, 273],
  "art/bronze/command_gallery.png": [353, 336],
  "art/bronze/forge_heart.png": [350, 342],
  "art/bronze/gearfoundry.png": [362, 329],
  "art/bronze/habitation.png": [335, 280],
  "art/bronze/lookout.png": [242, 349],
  "art/bronze/rally_quay.png": [348, 309],
  "art/bronze/saltvault.png": [356, 297],
  "art/bronze/seawall.png": [354, 293],
  "art/bronze/skyreost.png": [325, 338],
  "art/bronze/training_camp.png": [352, 293],
  "art/commanders/aldric.png": [305, 305],
  "art/commanders/berengar.png": [304, 306],
  "art/commanders/cedric.png": [305, 307],
  "art/commanders/dunstan.png": [304, 306],
  "art/commanders/edmund.png": [305, 308],
  "art/commanders/godfrey.png": [306, 308],
  "art/commanders/hamond.png": [307, 308],
  "art/commanders/ivar.png": [308, 310],
  "art/commanders/jorund.png": [307, 311],
  "art/commanders/leofric.png": [305, 310],
  "art/commanders/matilda.png": [307, 312],
  "art/commanders/oswin.png": [306, 312],
  "art/commanders/ranulf.png": [305, 310],
  "art/commanders/sigrid.png": [305, 310],
  "art/commanders/thurstan.png": [306, 309],
  "art/commanders/wulfric.png": [308, 310],
  "art/elites/ballista.png": [365, 249],
  "art/elites/dragon_slayer.png": [400, 325],
  "art/elites/fishing_boat.png": [363, 289],
  "art/elites/forest_ranger.png": [316, 318],
  "art/elites/halberdier.png": [239, 342],
  "art/elites/harvester.png": [250, 339],
  "art/elites/heavy_crossbowman.png": [306, 309],
  "art/elites/mounted_scout.png": [323, 323],
  "art/elites/pack_mule.png": [363, 301],
  "art/elites/sapper.png": [214, 336],
  "art/elites/smith.png": [227, 349],
  "art/elites/warhound.png": [332, 222],
  "art/field/farmland.png": [360, 326],
  "art/field/ford.png": [345, 263],
  "art/field/forest.png": [341, 317],
  "art/field/fortress.png": [363, 308],
  "art/field/mountains.png": [360, 299],
  "art/field/pier.png": [345, 274],
  "art/field/raiders.png": [343, 268],
  "art/field/rivetworks-bronze.png": [348, 291],
  "art/field/rivetworks-gold.png": [350, 298],
  "art/field/rivetworks-stone.png": [333, 246],
  "art/field/scaffold.png": [341, 291],
  "art/field/stockade.png": [348, 303],
  "art/gold/archive_spire.png": [301, 354],
  "art/gold/barracks.png": [364, 274],
  "art/gold/command_gallery.png": [397, 330],
  "art/gold/forge_heart.png": [355, 351],
  "art/gold/gearfoundry.png": [351, 327],
  "art/gold/habitation.png": [345, 280],
  "art/gold/lookout.png": [230, 337],
  "art/gold/rally_quay.png": [349, 272],
  "art/gold/saltvault.png": [351, 285],
  "art/gold/seawall.png": [363, 274],
  "art/gold/skyreost.png": [319, 339],
  "art/gold/training_camp.png": [360, 271],
  "art/icons/burned_livestock.png": [347, 346],
  "art/icons/claw_marks.png": [335, 319],
  "art/icons/crownmark.png": [318, 310],
  "art/icons/dracolith.png": [295, 311],
  "art/icons/dragon_bone.png": [331, 325],
  "art/icons/food.png": [319, 326],
  "art/icons/hammer.png": [325, 328],
  "art/icons/ore.png": [336, 286],
  "art/icons/scroll.png": [351, 287],
  "art/icons/shed_scale.png": [306, 320],
  "art/icons/stone.png": [329, 287],
  "art/icons/wood.png": [346, 287],
  "art/levies/bowman.png": [202, 316],
  "art/levies/crossbowman.png": [174, 314],
  "art/levies/knight.png": [269, 343],
  "art/levies/levy.png": [160, 341],
  "art/levies/light_cavalry.png": [251, 336],
  "art/levies/longbowman.png": [175, 333],
  "art/levies/man_at_arms.png": [231, 320],
  "art/levies/pikeman.png": [156, 348],
  "art/levies/porter.png": [194, 317],
  "art/levies/scout.png": [191, 318],
  "art/levies/shieldman.png": [193, 326],
  "art/levies/supply_wagon.png": [338, 284],
  "art/model/dragon-watch.png": [340, 480],
  "art/model/homes.png": [480, 377],
  "art/model/keep.png": [347, 480],
  "art/stone/archive_spire.png": [277, 348],
  "art/stone/barracks.png": [354, 246],
  "art/stone/command_gallery.png": [347, 298],
  "art/stone/forge_heart.png": [338, 349],
  "art/stone/gearfoundry.png": [345, 320],
  "art/stone/habitation.png": [325, 305],
  "art/stone/lookout.png": [242, 338],
  "art/stone/rally_quay.png": [345, 257],
  "art/stone/saltvault.png": [351, 255],
  "art/stone/seawall.png": [354, 273],
  "art/stone/skyreost.png": [296, 335],
  "art/stone/training_camp.png": [353, 248],
  "art/terrain/brinehold.webp": [1672, 941],
  "art/terrain/capital.webp": [1672, 941],
  "art/village/beacon.png": [276, 315],
  "art/village/cart.png": [316, 229],
  "art/village/cypress.png": [245, 314],
  "art/village/firs.png": [324, 308],
  "art/village/market.png": [305, 266],
  "art/village/plot0.png": [298, 190],
  "art/village/plot1.png": [296, 189],
  "art/village/plot2.png": [304, 178],
  "art/village/plot3.png": [305, 182],
  "art/village/sailboat.png": [297, 331],
  "art/village/shrine.png": [276, 323],
  "art/village/well.png": [251, 296],
  "art/wyrm/fen-alert.png": [318, 277],
  "art/wyrm/fen-coil.png": [329, 304],
  "art/wyrm/fen-guard.png": [314, 329],
  "art/wyrm/fen-swim.png": [360, 180],
  "art/wyrm/hatchling-flight.png": [320, 317],
  "art/wyrm/hatchling-injured.png": [277, 191],
  "art/wyrm/hatchling-rest.png": [281, 158],
  "art/wyrm/hatchling.png": [247, 238],
  "art/wyrm/wyrmling-flight.png": [348, 293],
  "art/wyrm/wyrmling-guard.png": [343, 324],
  "art/wyrm/wyrmling-injured.png": [322, 267],
  "art/wyrm/wyrmling.png": [279, 318],
};

export type HighMarchBuildingArt = {
  src: string;
  tier: HighMarchTier;
  /** width/height of source pixels. */
  aspect: number;
  /** Ground-contact anchor in image space; kit crops are bottom-centre. */
  anchor: [number, number];
};

/** catalog.buildings — includes rivetworks, which the legacy atlas never had. */
export const HIGHMARCH_BUILDINGS: Record<string, Record<HighMarchTier, string>> = {
  forge_heart: { stone: "art/stone/forge_heart.png", bronze: "art/bronze/forge_heart.png", gold: "art/gold/forge_heart.png" },
  habitation: { stone: "art/stone/habitation.png", bronze: "art/bronze/habitation.png", gold: "art/gold/habitation.png" },
  barracks: { stone: "art/stone/barracks.png", bronze: "art/bronze/barracks.png", gold: "art/gold/barracks.png" },
  archive_spire: { stone: "art/stone/archive_spire.png", bronze: "art/bronze/archive_spire.png", gold: "art/gold/archive_spire.png" },
  rally_quay: { stone: "art/stone/rally_quay.png", bronze: "art/bronze/rally_quay.png", gold: "art/gold/rally_quay.png" },
  command_gallery: { stone: "art/stone/command_gallery.png", bronze: "art/bronze/command_gallery.png", gold: "art/gold/command_gallery.png" },
  lookout: { stone: "art/stone/lookout.png", bronze: "art/bronze/lookout.png", gold: "art/gold/lookout.png" },
  skyreost: { stone: "art/stone/skyreost.png", bronze: "art/bronze/skyreost.png", gold: "art/gold/skyreost.png" },
  rivetworks: { stone: "art/field/rivetworks-stone.png", bronze: "art/field/rivetworks-bronze.png", gold: "art/field/rivetworks-gold.png" },
  gearfoundry: { stone: "art/stone/gearfoundry.png", bronze: "art/bronze/gearfoundry.png", gold: "art/gold/gearfoundry.png" },
  saltvault: { stone: "art/stone/saltvault.png", bronze: "art/bronze/saltvault.png", gold: "art/gold/saltvault.png" },
  seawall: { stone: "art/stone/seawall.png", bronze: "art/bronze/seawall.png", gold: "art/gold/seawall.png" },
  training_camp: { stone: "art/stone/training_camp.png", bronze: "art/bronze/training_camp.png", gold: "art/gold/training_camp.png" },
};

function aspectOf(rel: string): number {
  const d = HIGHMARCH_DIMS[rel];
  return d ? d[0] / d[1] : 1;
}

/**
 * Resolve building art by authoritative level band. Missing tiers degrade
 * gold -> bronze -> stone (all 13x3 ship, so this is a safety net, and the
 * unit tests pin a wrong-tier request to the degraded result).
 */
export function highMarchBuildingArt(type: string, level = 1): HighMarchBuildingArt | undefined {
  if (!highMarchEnabled()) return undefined;
  const byTier = HIGHMARCH_BUILDINGS[type];
  if (!byTier) return undefined;
  let tier = highMarchTierOf(level);
  let rel = byTier[tier];
  if (!HIGHMARCH_DIMS[rel] && tier === "gold") { tier = "bronze"; rel = byTier[tier]; }
  if (!HIGHMARCH_DIMS[rel]) { tier = "stone"; rel = byTier[tier]; }
  if (!HIGHMARCH_DIMS[rel]) return undefined;
  return { src: `${BASE}/${rel}`, tier, aspect: aspectOf(rel), anchor: [0.5, 1] };
}

/** The 20 catalog units, keyed by content id. */
export const HIGHMARCH_UNITS: Record<string, string> = {
  levy: "art/levies/levy.png", porter: "art/levies/porter.png", scout: "art/levies/scout.png",
  bowman: "art/levies/bowman.png", pikeman: "art/levies/pikeman.png", man_at_arms: "art/levies/man_at_arms.png",
  longbowman: "art/levies/longbowman.png", crossbowman: "art/levies/crossbowman.png",
  light_cavalry: "art/levies/light_cavalry.png", shieldman: "art/levies/shieldman.png",
  supply_wagon: "art/levies/supply_wagon.png", knight: "art/levies/knight.png",
  heavy_crossbowman: "art/elites/heavy_crossbowman.png", halberdier: "art/elites/halberdier.png",
  mounted_scout: "art/elites/mounted_scout.png", sapper: "art/elites/sapper.png",
  forest_ranger: "art/elites/forest_ranger.png", warhound: "art/elites/warhound.png",
  dragon_slayer: "art/elites/dragon_slayer.png", ballista: "art/elites/ballista.png",
};

export function unitArtSrc(unitId: string): string | undefined {
  if (!highMarchEnabled()) return undefined;
  const rel = HIGHMARCH_UNITS[unitId];
  return rel ? `${BASE}/${rel}` : undefined;
}

/** The 16 catalog commanders, keyed by lowercase display name. */
export const HIGHMARCH_COMMANDERS: Record<string, string> = Object.fromEntries(
  ["aldric","berengar","cedric","dunstan","edmund","godfrey","hamond","ivar","jorund","leofric","matilda","oswin","ranulf","sigrid","thurstan","wulfric"]
    .map((n) => [n, `art/commanders/${n}.png`]),
);

export function commanderArtSrc(nameOrId: string): string | undefined {
  if (!highMarchEnabled()) return undefined;
  const key = nameOrId.trim().toLowerCase().replace(/[^a-z]/g, "");
  const rel = HIGHMARCH_COMMANDERS[key];
  return rel ? `${BASE}/${rel}` : undefined;
}

/** Resource + clue icons (HUD ledger, loot chips, clue plates, dispatches). */
export const HIGHMARCH_ICONS: Record<string, string> = {
  food: "art/icons/food.png", wood: "art/icons/wood.png", stone: "art/icons/stone.png",
  ore: "art/icons/ore.png", crownmark: "art/icons/crownmark.png", dracolith: "art/icons/dracolith.png",
  shed_scale: "art/icons/shed_scale.png", burned_livestock: "art/icons/burned_livestock.png",
  claw_marks: "art/icons/claw_marks.png", dragon_bone: "art/icons/dragon_bone.png",
  scroll: "art/icons/scroll.png", hammer: "art/icons/hammer.png",
};

export function iconArtSrc(key: string): string | undefined {
  if (!highMarchEnabled()) return undefined;
  const rel = HIGHMARCH_ICONS[key];
  return rel ? `${BASE}/${rel}` : undefined;
}

/** Field-site art, chosen only from server-known tile kinds (fog preserved:
 * callers must pass the site kind the server revealed to this player). */
export const HIGHMARCH_FIELD: Record<string, string> = {
  farmland: "art/field/farmland.png", ford: "art/field/ford.png", forest: "art/field/forest.png",
  fortress: "art/field/fortress.png", mountains: "art/field/mountains.png", pier: "art/field/pier.png",
  raiders: "art/field/raiders.png", stockade: "art/field/stockade.png", scaffold: "art/field/scaffold.png",
  rivetworks_stone: "art/field/rivetworks-stone.png", rivetworks_bronze: "art/field/rivetworks-bronze.png",
  rivetworks_gold: "art/field/rivetworks-gold.png",
};

export function fieldArtSrc(key: string): string | undefined {
  if (!highMarchEnabled()) return undefined;
  const rel = HIGHMARCH_FIELD[key];
  return rel ? `${BASE}/${rel}` : undefined;
}

/** Map server tile kinds to field art. Unknown kinds return undefined —
 * the panel keeps its text-only truthful state (no invented scenery). */
export function fieldArtForTile(tile: { kind?: string; resourceType?: string; cityKind?: string; level?: number }): string | undefined {
  switch (tile.kind) {
    case "camp": return fieldArtSrc((tile.level ?? 1) >= 8 ? "stockade" : "raiders");
    case "city": return fieldArtSrc(tile.cityKind === "brinehold" ? "pier" : "fortress");
    case "wilderness":
      switch (tile.resourceType) {
        case "forest": return fieldArtSrc("forest");
        case "fertile_land": return fieldArtSrc("farmland");
        case "crossroads": return fieldArtSrc("ford");
        case "quarry": case "iron_hills": case "watch_hill": return fieldArtSrc("mountains");
        default: return undefined;
      }
    case "crossing": return fieldArtSrc("ford");
    default: return undefined;
  }
}

/** Available-plot foundation art cycles by slot (kit proposal: plot0-3). */
export function plotFoundationSrc(slot: number): string | undefined {
  if (!highMarchEnabled()) return undefined;
  const n = ((slot % 4) + 4) % 4;
  return `${BASE}/art/village/plot${n}.png`;
}

export function scaffoldArtSrc(): string | undefined {
  return highMarchEnabled() ? `${BASE}/art/field/scaffold.png` : undefined;
}

export function terrainArtSrc(variant: "capital" | "brinehold"): string {
  return `${BASE}/art/terrain/${variant}.webp`;
}

export type DragonPose = "rest" | "flight" | "guard" | "alert" | "coil" | "swim" | "roost" | "portrait";
export type DragonArchetype = "signature" | "fen_wyrm" | "scar_adult";

/** DW23 P0: the Scar adult is a distinct, grown drake — never the player's
 * hatchling poses. Art is the repo's original Vale Drake master. */
export const SCAR_ADULT_ART = "/art/dragons/vale_drake/vale_drake_master.png";

/**
 * One dragon identity across scene, card and reports. Pose is chosen from
 * authoritative state only: lifeStage picks hatchling vs wyrmling, wounded
 * adds the -injured suffix where the kit authors one, and the Fen Wyrm
 * uses its own encounter poses (never the signature hatchling poses).
 */
export function dragonArtSrc(opts: {
  archetype?: DragonArchetype | string;
  lifeStage?: string | null;
  physicalState?: string | null;
  pose?: DragonPose;
}): string | undefined {
  if (!highMarchEnabled()) return undefined;
  const wounded = opts.physicalState === "wounded";
  const pose = opts.pose ?? "roost";
  if (opts.archetype === "scar_adult" || opts.lifeStage === "adult") {
    return SCAR_ADULT_ART;
  }
  if (opts.archetype === "fen_wyrm") {
    const rel = pose === "guard" ? "art/wyrm/fen-guard.png"
      : pose === "swim" ? "art/wyrm/fen-swim.png"
      : pose === "alert" ? "art/wyrm/fen-alert.png"
      : pose === "flight" ? "art/wyrm/fen-guard.png"
      : "art/wyrm/fen-coil.png";
    return `${BASE}/${rel}`;
  }
  const stage = opts.lifeStage === "hatchling" ? "hatchling" : "wyrmling";
  // DW23 P0: injury takes precedence over the guard pose everywhere the
  // dragon is at rest/read (scene, roost card, portrait, study). Flight is
  // motion, not rest — a wounded dragon departing still reads as flying.
  if (wounded && (pose === "roost" || pose === "rest" || pose === "portrait" || pose === "guard")) {
    return `${BASE}/art/wyrm/${stage}-injured.png`;
  }
  switch (pose) {
    case "flight": return `${BASE}/art/wyrm/${stage}-flight.png`;
    case "guard": return `${BASE}/art/wyrm/${stage === "wyrmling" ? "wyrmling-guard" : "hatchling"}.png`;
    case "rest": return `${BASE}/art/wyrm/${stage === "hatchling" ? "hatchling-rest" : "wyrmling"}.png`;
    case "portrait": return `${BASE}/art/wyrm/${stage}.png`;
    default: return `${BASE}/art/wyrm/${stage}.png`;
  }
}

/**
 * DW23 P0: explicit encounter identity from server fields only. Ordinary
 * words must never select art by substring — "defender" contains "fen",
 * so scanning the serialized report for /fen/i picked Fen art for camps
 * the player defended. Historical Scar reports (pre-identity fields) are
 * recognised by their authored behavior ids, nothing else.
 */
export function encounterIdentity(result: Record<string, unknown> | null | undefined): {
  archetype: DragonArchetype;
  lifeStage: string;
  encounterId: string | null;
} {
  const encounterId = typeof result?.encounterId === "string" ? result.encounterId : null;
  const archetypeId = typeof result?.archetypeId === "string" ? result.archetypeId : null;
  const behaviors = Array.isArray(result?.behaviors) ? result.behaviors : [];
  const behaviorIds = behaviors.map((b) => String((b as { behavior?: unknown })?.behavior ?? ""));
  const isScarBehaviors = behaviorIds.some((id) =>
    ["wing_rush", "vane_dive", "breaking_pressure"].includes(id),
  );
  if (archetypeId === "fen_wyrm" || encounterId === "fen_wyrm") {
    return { archetype: "fen_wyrm", lifeStage: "adult", encounterId };
  }
  if (archetypeId === "scar_adult" || encounterId === "dragon_scar" || isScarBehaviors) {
    return { archetype: "scar_adult", lifeStage: "adult", encounterId: encounterId ?? "dragon_scar" };
  }
  return { archetype: "signature", lifeStage: "wyrmling", encounterId };
}

/**
 * DW23 P0/P3: civilian job sprites (kit elites folder). These are townsfolk
 * and working animals, not roster units — they must never enter
 * HIGHMARCH_UNITS or the muster. Consumers: SceneAmbient visible jobs.
 */
export function civilianArtSrc(key: string): string | undefined {
  if (!highMarchEnabled()) return undefined;
  const rel = `art/elites/${key}.png`;
  return HIGHMARCH_DIMS[rel] ? `${BASE}/${rel}` : undefined;
}

/** Village scenery used by the ambient layer (cart, sailboat, beacon…). */
export function villageArtSrc(key: string): string | undefined {
  if (!highMarchEnabled()) return undefined;
  const rel = `art/village/${key}.png`;
  return HIGHMARCH_DIMS[rel] ? `${BASE}/${rel}` : undefined;
}
