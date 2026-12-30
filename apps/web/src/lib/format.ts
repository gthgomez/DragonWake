import type { BattleReport, QueueJob, Resources, UnitDef } from "./types";
import {
  unitName,
  buildingName,
  researchName,
  resourceLabel,
  wildInfo,
  postureLabel,
} from "./labels";

export function fmtEta(ms: number): string {
  if (ms <= 0) return "ready";
  const s = Math.ceil(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m}m ${r}s` : `${m}m`;
}

export function fmtTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString();
  } catch {
    return String(ts);
  }
}

/** Whole-number display with light thousands separators. */
export function fmtNum(n: number | undefined | null): string {
  const v = Math.floor(Number(n ?? 0));
  return v.toLocaleString("en-US");
}

export function canAfford(res: Resources, cost: Partial<Resources>): boolean {
  return (Object.keys(cost) as (keyof Resources)[]).every(
    (k) => (res[k] ?? 0) >= (cost[k] ?? 0),
  );
}

/** Resources that block an action, with what the player has and needs. */
export function resourceShortfall(
  res: Resources,
  cost: Partial<Resources>,
): Array<{ resource: keyof Resources; have: number; need: number }> {
  return (Object.keys(cost) as (keyof Resources)[])
    .filter((k) => (cost[k] ?? 0) > 0 && (res[k] ?? 0) < (cost[k] ?? 0))
    .map((k) => ({ resource: k, have: res[k] ?? 0, need: cost[k] ?? 0 }));
}

/** "food 300 / 500 · wood 0 / 40" for the resources blocking an action. */
export function shortfallText(
  res: Resources,
  cost: Partial<Resources>,
): string {
  return resourceShortfall(res, cost)
    .map(
      (s) =>
        `${resourceLabel(s.resource)} ${fmtNum(s.have)} / ${fmtNum(s.need)}`,
    )
    .join(" · ");
}

/** "500 food · 200 wood" for a full, always-visible cost line. */
export function costText(cost: Partial<Resources>): string {
  return (Object.keys(cost) as (keyof Resources)[])
    .filter((k) => (cost[k] ?? 0) > 0)
    .map((k) => `${fmtNum(cost[k] ?? 0)} ${resourceLabel(k)}`)
    .join(" · ");
}

/**
 * Forge-Heart upgrade cost for reaching `next`. This MUST mirror the server's
 * single Keep calculation (`keepUpgradeCost` in apps/server/src/world.ts):
 * every entry point shows and charges the same amount. Pinned by tests on
 * both sides (server keep-progression.test.ts, format.test.ts here).
 */
export const KEEP_MAX_LEVEL = 10;
export function keepUpgradeCost(next: number): Partial<Resources> {
  return { food: 500 * next, wood: 500 * next, stone: 300 * next, crownmark: 100 * next };
}
/** Base seconds to reach `next` (before dev-fast-time scaling). */
export function keepUpgradeSeconds(next: number): number {
  return 90 * next;
}

export function unitTrainCost(u: UnitDef, count: number): Partial<Resources> {
  return {
    food: (u.cost_food ?? 0) * count,
    wood: (u.cost_wood ?? 0) * count,
    stone: (u.cost_stone ?? 0) * count,
    ore: (u.cost_ore ?? 0) * count,
    crownmark: (u.cost_crownmark ?? 0) * count,
  };
}

export function jobLabel(job: QueueJob): string {
  if (job.kind === "build") {
    const to = Number(job.payload.upgradeTo ?? 0);
    const name = buildingName(String(job.payload.buildingType));
    return to > 1 ? `Raising ${name} to level ${to}` : `Building ${name}`;
  }
  if (job.kind === "research") {
    return `Studying ${researchName(String(job.payload.techId))}`;
  }
  if (job.kind === "train") {
    return `Training ${job.payload.count}× ${unitName(String(job.payload.unitId))}`;
  }
  return job.kind;
}

export function lossList(map?: Record<string, number>): string {
  if (!map) return "—";
  const parts = Object.entries(map)
    .filter(([, n]) => n > 0)
    .map(([k, v]) => `${fmtNum(v)} ${unitName(k)}`);
  return parts.length ? parts.join(", ") : "none";
}

export function lootList(loot?: Partial<Resources>): string {
  if (!loot) return "—";
  const parts = Object.entries(loot)
    .filter(([, n]) => (n ?? 0) > 0)
    .map(([k, v]) => `+${fmtNum(v)} ${k}`);
  return parts.length ? parts.join(", ") : "none";
}

export { postureLabel } from "./labels";

/** True when text still reads as a raw JSON payload rather than prose. */
function looksLikeJson(text: string): boolean {
  const t = text.trim();
  return t.startsWith("{") || t.startsWith("[");
}

export function formatIntel(intel: BattleReport["result"]["intel"]): string {
  if (!intel) return "";
  if (typeof intel === "string") return intel;
  const kind = String(intel.kind ?? "intel");
  if (kind === "camp") {
    return `Level ${intel.level} camp · threat ${intel.threatBand}${
      intel.exampleComp ? ` · mustering roughly ${intel.exampleComp}` : ""
    }`;
  }
  if (kind === "city") {
    // DW2.1 P5: the server's nested dragon read (Fen Wyrm at the ford /
    // away, signature dragon on Home Guard) must reach the player — it
    // was silently dropped here, so no session ever saw ford intelligence
    // in the browser. Append the server's own summary sentence.
    const dragon = (intel as { dragon?: { summary?: string } }).dragon;
    const dragonText =
      dragon?.summary && typeof dragon.summary === "string"
        ? ` · ${dragon.summary}`
        : "";
    return `${intel.cityName ?? "A settlement"} · held by ${intel.ownerName ?? "an unknown lord"} · ${postureLabel(
      String(intel.defensePosture ?? ""),
    )} · troops ${intel.troopCount ?? intel.troopBand ?? "unknown"}${
      intel.protected ? " · under protection" : ""
    }${dragonText}`;
  }
  if (kind === "wilderness") {
    const info = wildInfo(String(intel.resourceType ?? ""));
    return `${info.label} (level ${intel.level})${
      intel.ownerName ? ` · held by ${intel.ownerName}` : " · unclaimed"
    }`;
  }
  return "";
}

/**
 * Player-facing intel text. Uses the canonical `formatIntel` line when it is
 * real prose; if that is empty or still looks like JSON, falls back to the
 * server-authored `summary`. Raw JSON (object, array, or scalar payload) is
 * never rendered.
 */
export function formatIntelForPlayer(intel: unknown): string {
  if (typeof intel === "string") return looksLikeJson(intel) ? "" : intel;
  if (!intel || typeof intel !== "object") return "";
  const record = intel as Record<string, unknown>;
  const formatted = formatIntel(record);
  if (formatted.trim() && !looksLikeJson(formatted)) return formatted;
  const summary = record.summary;
  return typeof summary === "string" && summary.trim() ? summary : "";
}

export function reportHeadline(r: BattleReport, youId: string): string {
  const t = r.result?.type ?? "battle";
  if (t === "pvp_blocked") return "PvP blocked (protection)";
  if (t === "scout") return "Scout report";
  if (t === "haul")
    return r.result?.delivered ? "Haul delivered" : "Haul bounced";
  if (t === "pvp") {
    return r.result?.harborLoot ? "Withdraw raid" : "Full defense PvP";
  }
  if (t === "attack") return "Camp attack";
  if (t === "occupy") return "Occupy wilderness";
  const youAtk = r.attackerPlayerId === youId;
  return youAtk ? `${t} (you attacked)` : `${t} (incoming)`;
}

export function plotLabel(id: string | null): string {
  if (!id) return "empty";
  return id
    .split("_")
    .map((w) => w[0]!.toUpperCase() + w.slice(1))
    .join(" ");
}
