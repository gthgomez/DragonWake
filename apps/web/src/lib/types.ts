/*
 * DTO/entity shapes. Several duplicate types already defined in
 * @dragonwake/shared — pending dedup (re-export from shared once the web app
 * gains a dependency on that package).
 */

export type Resources = {
  food: number;
  wood: number;
  stone: number;
  ore: number;
  crownmark: number;
};

export type City = {
  id: string;
  name: string;
  kind: string;
  mapX: number;
  mapY: number;
  resources: Resources;
  defensePosture: string;
  buildings: { slotIndex: number; buildingType: string; level: number }[];
  plots: { slotIndex: number; plotType: string | null; level: number }[];
  stacks: Record<string, number>;
  research: Record<string, number>;
  productionPerHour?: Resources;
  foodUpkeepPerHour?: number;
  starving?: boolean;
  ownedWilderness?: number;
  wildernessCapacity?: number;
  activeOperations?: number;
  operationCapacity?: number;
  troopsPerMarchCapacity?: number;
  keepLevel?: number;
  population?: number;
  maxPopulation?: number;
  usedManpower?: number;
  availableManpower?: number;
};

export type Player = {
  id: string;
  displayName: string;
  faction: string;
  dracolith: number;
  protectionUntil: string | null;
};

export type QueueJob = {
  id: string;
  cityId: string;
  kind: "build" | "research" | "train";
  payload: Record<string, unknown>;
  startedAt: number;
  finishesAt: number;
  status: string;
};

export type March = {
  id: string;
  fromCityId: string;
  intent: string;
  targetType: string;
  targetId: string | null;
  targetX: number;
  targetY: number;
  composition: Record<string, number>;
  departAt: number;
  arriveAt: number;
  returnAt: number | null;
  status: string;
  battleReportId: string | null;
  reinforcement?: {
    targetCityId: string;
    stationedAt: number;
    composition: Record<string, number>;
  } | null;
};

export type BattleReport = {
  id: string;
  attackerPlayerId: string | null;
  defenderPlayerId: string | null;
  createdAt: number;
  result: {
    type?: string;
    reason?: string;
    note?: string;
    /** Authored dragon territory encounter (Vision Council Round 4). */
    outcome?: string;
    /** DW23 P0: explicit encounter identity — never substring-scan. */
    encounterId?: string;
    archetypeId?: string;
    lifeStage?: string;
    kind?: string;
    committed?: Record<string, number>;
    remaining?: Record<string, number>;
    behaviors?: Array<{
      behavior: string;
      summary: string;
      losses?: Record<string, number>;
    }>;
    intel?: string | Record<string, unknown>;
    harborLoot?: boolean;
    delivered?: boolean;
    loot?: Partial<Resources>;
    battle?: {
      winner?: string;
      rounds?: number;
      note?: string;
      losses?: {
        attacker?: Record<string, number>;
        defender?: Record<string, number>;
      };
      remaining?: {
        attacker?: Record<string, number>;
        defender?: Record<string, number>;
      };
    };
    /** DW2.1 P3: dragon evidence recovered by this victory (server-sent). */
    clueDrop?: { id: string; name: string; rarity?: string } | null;
    target?: { type?: string; x?: number; y?: number; id?: string | null };
  };
};

export type WorldEventDto = {
  seq: number;
  type: string;
  message: string;
  at: number;
  data?: Record<string, unknown>;
};

export type UnitDef = {
  id: string;
  name: string;
  cost_food?: number;
  cost_wood?: number;
  cost_stone?: number;
  cost_ore?: number;
  cost_crownmark?: number;
  train_sec_L1?: number;
  unlock?: string;
  role?: string;
  tier?: number;
  pop?: number;
  power?: number;
  carry?: number;
};

export type Commander = {
  id: string;
  name: string;
  stars: number;
  leadership: number;
  attack: number;
  defense: number;
  life: number;
  xp: number;
  state: "available" | "busy" | "wounded";
  woundedUntil: string | null;
  busyMarchId: string | null;
};

export type MapData = {
  mapW?: number;
  mapH?: number;
  camps: { id: string; x: number; y: number; level: number; band?: string; scoutedAt?: number | null }[];
  wilderness: {
    id: string;
    x: number;
    y: number;
    level: number;
    resourceType: string;
    benefit?: { kind: string; label: string; description: string; amount: number };
    ownerPlayerId: string | null;
    scoutedAt?: number | null;
  }[];
  /** The owning player's own map features (e.g. the Fen Crossing). */
  crossings?: {
    id: string;
    kind: string;
    x: number;
    y: number;
    state: string;
    /** DW2.1 P5: the owner's Fen Wyrm is stationed at this ford (blockade on). */
    stationed?: boolean;
  }[];
  cities: {
    id: string;
    x: number;
    y: number;
    name: string;
    kind: string;
    playerId?: string;
  }[];
};

export type MapFocus = { x0: number; y0: number; x1: number; y1: number };

export type TutorialState = {
  step: number;
  completed: boolean;
  totalSteps: number;
  currentLabel: string;
  progress?: { current: number; target: number } | null;
};

export type DailyQuest = {
  id: string;
  title: string;
  rewardDracolith: number;
  done: boolean;
  claimed: boolean;
};

/** A purchasable entry in the Steward's Wares shop (GET /shop/catalog). */
export type ShopItem = {
  id: string;
  name: string;
  dracolith: number;
  effect: { type: string; seconds: number };
};

export type ResearchDef = {
  id: string;
  name: string;
  group?: string;
  per_level?: number;
  max_level?: number;
  cost?: Partial<Resources>;
};

export type ResearchUnlock = {
  research_id: string;
  research_level: number;
  unlocks: string[];
  kind: "unit" | "building" | "capability";
};

export type BestiaryEntryDef = {
  id: string;
  subject: string;
  category: string;
  known_traits?: string[];
  unknown_traits?: string[];
  habitat?: string | null;
  known_attacks?: string[];
  suspected_weakness?: string | null;
  confirmed_weakness?: string | null;
  lore_notes?: string;
};

export type AllianceInfo = {
  id: string;
  name: string;
  tag: string;
  members?: Array<{ playerId: string; rank: "leader" | "officer" | "member"; displayName?: string }>;
};

export type ChatMessage = {
  id?: string;
  body: string;
  fromPlayerId: string;
  fromPlayerName?: string;
  createdAt?: number;
};

export type BuildingDef = {
  id: string;
  name: string;
  category: string;
  max_level: number;
  buildable?: boolean;
  purpose?: string;
  build_cost?: Partial<Resources>;
  build_sec_L1?: number;
};

export type AllianceSummary = {
  id: string;
  name: string;
  tag: string;
  memberCount: number;
};
