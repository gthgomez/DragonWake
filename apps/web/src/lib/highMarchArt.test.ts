import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

import {
  HIGHMARCH_BUILDINGS,
  HIGHMARCH_COMMANDERS,
  HIGHMARCH_DIMS,
  HIGHMARCH_UNITS,
  commanderArtSrc,
  dragonArtSrc,
  encounterIdentity,
  fieldArtForTile,
  highMarchBuildingArt,
  iconArtSrc,
  plotFoundationSrc,
  unitArtSrc,
} from "./highMarchArt";

describe("highMarchBuildingArt", () => {
  it("resolves all 13 buildings x 3 tiers to files on disk", () => {
    expect(Object.keys(HIGHMARCH_BUILDINGS)).toHaveLength(13);
    for (const [type, tiers] of Object.entries(HIGHMARCH_BUILDINGS)) {
      for (const level of [1, 3, 4, 6, 7, 10]) {
        const art = highMarchBuildingArt(type, level)!;
        expect(art, `${type} L${level}`).toBeDefined();
        const file = path.join(process.cwd(), "public", art.src.replace(/^\//, ""));
        expect(fs.existsSync(file), art.src).toBe(true);
        expect(art.aspect).toBeGreaterThan(0);
        expect(art.anchor).toEqual([0.5, 1]);
      }
      expect(tiers.stone).not.toBe(tiers.bronze);
      expect(tiers.bronze).not.toBe(tiers.gold);
    }
  });

  it("returns undefined for unknown types so callers fall back honestly", () => {
    expect(highMarchBuildingArt("unknown_building", 1)).toBeUndefined();
  });
});

describe("catalog completeness (129 files)", () => {
  it("every catalogued file exists on disk with catalogued dimensions", () => {
    const catalog = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "public/art/highmarch/catalog.json"), "utf8"),
    ) as { files: Record<string, { width: number; height: number }> };
    const names = Object.keys(catalog.files);
    expect(names).toHaveLength(129);
    for (const rel of names) {
      const file = path.join(process.cwd(), "public/art/highmarch", rel);
      expect(fs.existsSync(file), rel).toBe(true);
      expect(HIGHMARCH_DIMS[rel], rel).toEqual([catalog.files[rel]!.width, catalog.files[rel]!.height]);
    }
  });

  it("all 129 hashes are distinct (no silent duplicate variants)", () => {
    const catalog = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "public/art/highmarch/catalog.json"), "utf8"),
    ) as { files: Record<string, { sha256: string }> };
    const hashes = Object.values(catalog.files).map((f) => f.sha256);
    expect(new Set(hashes).size).toBe(hashes.length);
  });
});

describe("units, commanders, icons, field", () => {
  it("ships art for all 20 content units", () => {
    expect(Object.keys(HIGHMARCH_UNITS)).toHaveLength(20);
    for (const id of Object.keys(HIGHMARCH_UNITS)) expect(unitArtSrc(id)).toContain(`/art/${id === "heavy_crossbowman" || id === "halberdier" || id === "mounted_scout" || id === "sapper" || id === "forest_ranger" || id === "warhound" || id === "dragon_slayer" || id === "ballista" ? "elites" : "levies"}/`);
    expect(unitArtSrc("not_a_unit")).toBeUndefined();
  });

  it("ships portraits for all 16 named commanders, case-insensitive", () => {
    expect(Object.keys(HIGHMARCH_COMMANDERS)).toHaveLength(16);
    expect(commanderArtSrc("Aldric")).toBe("/art/highmarch/art/commanders/aldric.png");
    expect(commanderArtSrc("sigrid")).toContain("sigrid.png");
    expect(commanderArtSrc("Nobody")).toBeUndefined();
  });

  it("maps resources and the four clue ids to icons", () => {
    for (const id of ["food", "wood", "stone", "ore", "crownmark", "dracolith"]) expect(iconArtSrc(id)).toContain(id);
    for (const id of ["shed_scale", "burned_livestock", "claw_marks", "dragon_bone"]) expect(iconArtSrc(id)).toContain(id);
    expect(iconArtSrc("unobtanium")).toBeUndefined();
  });

  it("maps revealed tile kinds to field art and nothing for unknown kinds", () => {
    expect(fieldArtForTile({ kind: "camp" })).toContain("raiders.png");
    expect(fieldArtForTile({ kind: "city", cityKind: "brinehold" })).toContain("pier.png");
    expect(fieldArtForTile({ kind: "city", cityKind: "capital" })).toContain("fortress.png");
    expect(fieldArtForTile({ kind: "wilderness", resourceType: "forest" })).toContain("forest.png");
    expect(fieldArtForTile({ kind: "wilderness", resourceType: "fertile_land" })).toContain("farmland.png");
    expect(fieldArtForTile({ kind: "wilderness", resourceType: "mystery" })).toBeUndefined();
    expect(fieldArtForTile({ kind: "empty" })).toBeUndefined();
  });

  it("cycles foundation art by slot and never invents a fifth plot", () => {
    expect(plotFoundationSrc(0)).toContain("plot0.png");
    expect(plotFoundationSrc(5)).toContain("plot1.png");
    expect(plotFoundationSrc(-1)).toContain("plot3.png");
  });
});

describe("dragon poses", () => {
  it("keeps life stage and injury consistent across poses", () => {
    expect(dragonArtSrc({ lifeStage: "hatchling", pose: "roost" })).toContain("hatchling.png");
    expect(dragonArtSrc({ lifeStage: "hatchling", physicalState: "wounded" })).toContain("hatchling-injured.png");
    expect(dragonArtSrc({ lifeStage: "wyrmling", pose: "flight" })).toContain("wyrmling-flight.png");
    expect(dragonArtSrc({ lifeStage: "wyrmling", physicalState: "wounded", pose: "flight" })).toContain("wyrmling-flight.png");
    expect(dragonArtSrc({ lifeStage: "hatchling", pose: "rest" })).toContain("hatchling-rest.png");
  });

  it("DW23 P0: injury takes precedence over the guard pose", () => {
    expect(dragonArtSrc({ lifeStage: "hatchling", physicalState: "wounded", pose: "guard" })).toContain("hatchling-injured.png");
    expect(dragonArtSrc({ lifeStage: "wyrmling", physicalState: "wounded", pose: "guard" })).toContain("wyrmling-injured.png");
    expect(dragonArtSrc({ lifeStage: "wyrmling", pose: "guard" })).toContain("wyrmling-guard.png");
  });

  it("DW23 P0: the Scar adult is a distinct grown drake, never hatchling flight", () => {
    expect(dragonArtSrc({ archetype: "scar_adult", lifeStage: "adult", pose: "flight" })).toContain("vale_drake_master.png");
    expect(dragonArtSrc({ lifeStage: "adult" })).toContain("vale_drake_master.png");
  });

  it("DW23 P0: encounter identity is explicit; 'defender' never selects Fen art", () => {
    const camp = encounterIdentity({ type: "attack", battle: { winner: "defender", losses: { defender: { levy: 3 } } } });
    expect(camp.archetype).not.toBe("fen_wyrm");
    const scar = encounterIdentity({ type: "dragon_encounter", encounterId: "dragon_scar", archetypeId: "scar_adult", lifeStage: "adult" });
    expect(scar.archetype).toBe("scar_adult");
    // Historical reports without identity fields: authored behavior ids only.
    const historical = encounterIdentity({ type: "dragon_encounter", behaviors: [{ behavior: "wing_rush" }, { behavior: "vane_dive" }] });
    expect(historical.archetype).toBe("scar_adult");
    const fen = encounterIdentity({ archetypeId: "fen_wyrm" });
    expect(fen.archetype).toBe("fen_wyrm");
    expect(encounterIdentity(null).archetype).toBe("signature");
  });

  it("never gives the Fen Wyrm the signature hatchling's poses", () => {
    expect(dragonArtSrc({ archetype: "fen_wyrm", pose: "coil" })).toContain("fen-coil.png");
    expect(dragonArtSrc({ archetype: "fen_wyrm", pose: "guard" })).toContain("fen-guard.png");
    expect(dragonArtSrc({ archetype: "fen_wyrm", pose: "swim", lifeStage: "hatchling" })).toContain("fen-swim.png");
    expect(dragonArtSrc({ archetype: "fen_wyrm" })).not.toContain("hatchling");
  });
});
