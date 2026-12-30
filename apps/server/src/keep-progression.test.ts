import { describe, expect, it } from "vitest";
import {
  World,
  keepLevel,
  keepUpgradeCost,
  keepUpgradeSeconds,
  tutorialProgress,
  tutorialStepMet,
} from "./world.js";

describe("Keep progression spine", () => {
  it("persists Forge-Heart upgrades and raises frontier capacity", () => {
    const world = new World({ devFastTime: true, skipTutorial: true });
    const { player, city } = world.createGuest("KeepScale", "northern_kingdom");
    expect(keepLevel(city)).toBe(1);
    expect(world.wildernessCapacity(player.id)).toBe(2);
    const job = world.startKeepUpgrade(city.id, player.id);
    job.finishesAt = world.now() - 1;
    world.processQueues(world.now());
    expect(keepLevel(world.getCity(city.id)!)).toBe(2);
    expect(world.wildernessCapacity(player.id)).toBe(3);
    expect(world.troopsPerMarchCapacity(player.id)).toBe(750);
  });

  it("blocks an over-tier building before resources or a job are changed", () => {
    const world = new World({ devFastTime: true, skipTutorial: true });
    const { player, city } = world.createGuest("KeepGate", "northern_kingdom");
    world.adminGrant(player.id, { resources: { food: 10000, wood: 10000, stone: 10000, ore: 10000 } });
    for (const level of [1, 2, 3]) {
      const job = world.startBuild(city.id, player.id, 2, "barracks");
      job.finishesAt = world.now() - 1;
      world.processQueues(world.now());
      expect(world.getCity(city.id)!.buildings.find((b) => b.slotIndex === 2)?.level).toBe(level);
    }
    const beforeResources = { ...world.getCity(city.id)!.resources };
    expect(() => world.startBuild(city.id, player.id, 2, "barracks")).toThrow(/Forge-Heart L2/);
    expect(world.getCity(city.id)!.resources).toEqual(beforeResources);
  });
});

/**
 * P0 regression (DW2.0 audit): the Forge-Heart inspector once offered a
 * 200 food / 200 wood upgrade through the generic build endpoint, which the
 * server then rejected ("That structure cannot be raised here"). Every entry
 * point must now agree on benefit, cost, duration and eligibility.
 */
describe("Forge-Heart single cost model (P0)", () => {
  it("pins the Keep cost/duration formula for reaching L2", () => {
    expect(keepUpgradeCost(2)).toEqual({ food: 1000, wood: 1000, stone: 600, crownmark: 200 });
    expect(keepUpgradeSeconds(2)).toBe(180);
  });

  it("routes the generic build endpoint to the dedicated Keep action at the true cost", () => {
    const world = new World({ devFastTime: true, skipTutorial: true });
    const { player, city } = world.createGuest("KeepGeneric", "northern_kingdom");
    world.adminGrant(player.id, { resources: { food: 5000, wood: 5000, stone: 5000, crownmark: 1000 } });
    const before = { ...world.getCity(city.id)!.resources };
    const job = world.startBuild(city.id, player.id, 0, "forge_heart");
    expect(job.payload.keepUpgrade).toBe(true);
    expect(job.payload.upgradeTo).toBe(2);
    const after = world.getCity(city.id)!.resources;
    expect(before.food - after.food).toBe(1000);
    expect(before.wood - after.wood).toBe(1000);
    expect(before.stone - after.stone).toBe(600);
    expect(before.crownmark - after.crownmark).toBe(200);
    // Exactly one queue entry.
    const running = [...world.jobs.values()].filter((j) => j.status === "running" && j.kind === "build");
    expect(running).toHaveLength(1);
  });

  it("rejects the Forge-Heart on any other plot without charging or queueing", () => {
    const world = new World({ devFastTime: true, skipTutorial: true });
    const { player, city } = world.createGuest("KeepWrongPlot", "northern_kingdom");
    world.adminGrant(player.id, { resources: { food: 5000, wood: 5000, stone: 5000, crownmark: 1000 } });
    const before = { ...world.getCity(city.id)!.resources };
    expect(() => world.startBuild(city.id, player.id, 2, "forge_heart")).toThrow(/keep gate/);
    expect(world.getCity(city.id)!.resources).toEqual(before);
    expect([...world.jobs.values()].filter((j) => j.status === "running")).toHaveLength(0);
  });

  it("refuses a second concurrent Keep upgrade (busy) with no double charge", () => {
    const world = new World({ devFastTime: true, skipTutorial: true });
    const { player, city } = world.createGuest("KeepBusy", "northern_kingdom");
    world.adminGrant(player.id, { resources: { food: 9000, wood: 9000, stone: 9000, crownmark: 900 } });
    world.startKeepUpgrade(city.id, player.id);
    const mid = { ...world.getCity(city.id)!.resources };
    expect(() => world.startKeepUpgrade(city.id, player.id)).toThrow(/already in progress/);
    expect(() => world.startBuild(city.id, player.id, 0, "forge_heart")).toThrow(/already in progress/);
    expect(world.getCity(city.id)!.resources).toEqual(mid);
  });

  it("refuses an unaffordable Keep upgrade with no charge or job", () => {
    const world = new World({ devFastTime: true, skipTutorial: true });
    const { player, city } = world.createGuest("KeepBroke", "northern_kingdom");
    const c = world.getCity(city.id)!;
    c.resources = { food: 10, wood: 10, stone: 0, ore: 0, crownmark: 0 };
    expect(() => world.startBuild(city.id, player.id, 0, "forge_heart")).toThrow(/cannot afford Forge-Heart L2/);
    expect(world.getCity(city.id)!.resources).toEqual({ food: 10, wood: 10, stone: 0, ore: 0, crownmark: 0 });
    expect([...world.jobs.values()].filter((j) => j.status === "running")).toHaveLength(0);
  });

  it("reports max level through both entry points", () => {
    const world = new World({ devFastTime: true, skipTutorial: true });
    const { player, city } = world.createGuest("KeepMax", "northern_kingdom");
    world.getCity(city.id)!.buildings.find((b) => b.buildingType === "forge_heart")!.level = 10;
    expect(() => world.startKeepUpgrade(city.id, player.id)).toThrow(/max level/);
    expect(() => world.startBuild(city.id, player.id, 0, "forge_heart")).toThrow(/max level/);
  });
});

describe("Tutorial routes and Watch milestone (P0)", () => {
  it("counts the archer route toward the doctrine objective without granting it", () => {
    const world = new World({ devFastTime: true, skipTutorial: false });
    const { player, city } = world.createGuest("ArcherRoute", "northern_kingdom");
    expect(tutorialProgress(world, player.id, 3)).toEqual({ current: 0, target: 2 });
    expect(tutorialStepMet(world, player.id, 3)).toBe(false);
    const c = world.getCity(city.id)!;
    c.research.archery = 1;
    // Study alone is half the lesson — mustering still required.
    expect(tutorialProgress(world, player.id, 3)!.current).toBe(1);
    c.stacks.bowman = 10;
    expect(tutorialProgress(world, player.id, 3)).toEqual({ current: 2, target: 2 });
    expect(tutorialStepMet(world, player.id, 3)).toBe(true);
    // Per-step evaluation does not depend on the stored ladder position.
    expect(world.tutorials.get(player.id)?.step ?? 0).toBeLessThan(3);
  });

  it("counts the infantry route toward the doctrine objective", () => {
    const world = new World({ devFastTime: true, skipTutorial: false });
    const { player, city } = world.createGuest("InfantryRoute", "northern_kingdom");
    const c = world.getCity(city.id)!;
    c.research.infantry_doctrine = 1;
    c.stacks.levy = 80;
    expect(tutorialStepMet(world, player.id, 3)).toBe(true);
  });

  it("points a built Watch at missing evidence, not at building the Watch", () => {
    const world = new World({ devFastTime: true, skipTutorial: true });
    const { player, city } = world.createGuest("WatchBuilt", "northern_kingdom");
    world.getCity(city.id)!.buildings.push({ slotIndex: 7, buildingType: "skyreost", level: 2 });
    const presence = world.dragonPresence(player.id);
    expect(presence.nextMilestone).not.toMatch(/Build the Dragon Watch/);
    expect(presence.nextMilestone).toMatch(/scout/i);
  });
});
