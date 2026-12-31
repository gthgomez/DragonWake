/**
 * CastleHUD — static settlement chrome (DW2.0 P0/P1 layout).
 *
 * This used to be an absolute overlay painted on top of the settlement
 * canvas (and duplicated by a second, painted interface in the backdrop
 * art): it covered plot hit regions, duplicated the Shell tabs, and put a
 * second dock over the terrain. Navigation, status and world input are now
 * separated: this component renders two static strips ABOVE the canvas —
 * a compact resource/status strip and an action row — and never covers a
 * plot. The Shell above owns the main tabs and the objective banner.
 *
 * Every button here is functional and truthful: the Forge-Heart button
 * carries the same blocked reason as the inspector/ledger, and Build leads
 * CityGrid to the first free plot.
 */
import { memo } from "react";
import { fmtNum } from "../../../lib/format";
import type { Tab } from "../../../lib/gameConfig";
import type { City, Player } from "../../../lib/types";
import { Icon } from "../../../ui/icons";
import { iconArtSrc } from "../../../lib/highMarchArt";

type FoodStatus = {
  foodPerHour: number;
  upkeepPerHour: number;
  netPerHour: number;
  starving: boolean;
};

type CastleHUDProps = {
  city: City;
  cities?: City[];
  player: Player;
  setCityId?: (id: string) => void;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  activeDrawer: string | null;
  onToggleDrawer: (drawer: string) => void;
  unreadReports: number;
  food: FoodStatus | null;
  dragonWatchLevel: number;
  upgradeKeep: () => Promise<void>;
  /** P0: why the dedicated Keep action is currently blocked, or null. */
  keepBlockedReason?: string | null;
  keepNextLevel?: number;
};

const DOCK = [
  { id: "build", label: "Build", img: "/art/alpha/castle/ui/dock_btn_build.png" },
  { id: "muster", label: "Muster", img: "/art/alpha/castle/ui/dock_btn_muster.png" },
  { id: "forge", label: "Forge", img: "/art/alpha/castle/ui/dock_btn_forge.png" },
  { id: "roost", label: "Roost", img: "/art/alpha/castle/ui/dock_btn_roost.png" },
] as const;

export const CastleHUD = memo(function CastleHUD({
  city,
  player,
  onTabChange,
  activeDrawer,
  onToggleDrawer,
  unreadReports,
  food,
  dragonWatchLevel,
  upgradeKeep,
  keepBlockedReason = null,
  keepNextLevel,
}: CastleHUDProps) {
  const keepLevel = city.keepLevel ?? 1;
  const next = keepNextLevel ?? keepLevel + 1;

  return (
    <div className="hud2" aria-label="Settlement status and actions">
      {/* ── Compact resource / status strip ─────────────────────────────── */}
      <div className="hud2-top">
        <div className="hud2-brand">
          <img
            src="/art/alpha/castle/ui/crest_dragon.png"
            alt=""
            className="hud2-crest"
            draggable={false}
          />
          <span className="hud2-title">DragonWake</span>
          <span className="hud2-realm-chip" title="Forge-Heart level">
            Realm Lv. {keepLevel}
          </span>
        </div>

        <div className="hud2-resources" aria-label="Kingdom Resources">
          <span className="hud2-res" title="Crownmarks (Realm resource)">
            <img src={iconArtSrc("crownmark") ?? "/art/alpha/castle/ui/res_gold.png"} alt="" className="hud2-res-icon" draggable={false} />
            <span className="hud2-res-name">Crownmarks</span>
            <span className="hud2-res-val">{fmtNum(city.resources?.crownmark ?? 0)}</span>
          </span>
          <span className="hud2-res" title="Wood">
            <img src={iconArtSrc("wood") ?? "/art/alpha/castle/ui/res_wood.png"} alt="" className="hud2-res-icon" draggable={false} />
            <span className="hud2-res-name">Wood</span>
            <span className="hud2-res-val">{fmtNum(city.resources?.wood ?? 0)}</span>
          </span>
          <span className="hud2-res" title="Stone">
            <img src={iconArtSrc("stone") ?? "/art/alpha/castle/ui/res_stone.png"} alt="" className="hud2-res-icon" draggable={false} />
            <span className="hud2-res-name">Stone</span>
            <span className="hud2-res-val">{fmtNum(city.resources?.stone ?? 0)}</span>
          </span>
          <span className="hud2-res" title="Ore">
            <img src={iconArtSrc("ore") ?? "/art/alpha/castle/ui/res_ore.png"} alt="" className="hud2-res-icon" draggable={false} />
            <span className="hud2-res-name">Ore</span>
            <span className="hud2-res-val">{fmtNum(city.resources?.ore ?? 0)}</span>
          </span>
          <span className="hud2-res" data-testid="res-dracolith" title="Dracoliths (Earned premium via Daily Deeds)">
            <img src={iconArtSrc("dracolith") ?? "/art/alpha/castle/ui/res_crystal.png"} alt="" className="hud2-res-icon" draggable={false} />
            <span className="hud2-res-name">Dracoliths</span>
            <span className="hud2-res-val">{fmtNum(player.dracolith ?? 0)}</span>
          </span>
          <button
            type="button"
            className="hud2-icon-btn"
            title="Steward's Wares (Shop)"
            aria-label="Open Steward's Wares shop"
            onClick={() => onToggleDrawer("shop")}
          >
            +
          </button>
        </div>

        <div className="hud2-controls" aria-label="Game Controls">
          <button
            type="button"
            className="hud2-icon-btn"
            title={`Commander: ${player.displayName} — settings`}
            aria-label="Commander Profile"
            onClick={() => onTabChange("settings")}
          >
            <img src="/art/alpha/castle/ui/btn_helmet.png" alt="" draggable={false} />
          </button>
          <button
            type="button"
            className="hud2-icon-btn"
            title="Alliance"
            aria-label="Alliance Roster"
            onClick={() => onTabChange("alliance")}
          >
            <img src="/art/alpha/castle/ui/btn_alliance.png" alt="" draggable={false} />
          </button>
          <button
            type="button"
            className="hud2-icon-btn"
            title="War Reports"
            aria-label="Combat Reports"
            onClick={() => onTabChange("war")}
          >
            <img src="/art/alpha/castle/ui/btn_mail.png" alt="" draggable={false} />
            {unreadReports > 0 && <span className="badge">{unreadReports}</span>}
          </button>
          <button
            type="button"
            className="hud2-icon-btn"
            title="Settings"
            aria-label="Game Menu"
            onClick={() => onTabChange("settings")}
          >
            <img src="/art/alpha/castle/ui/btn_menu.png" alt="" draggable={false} />
          </button>
        </div>
      </div>

      {food ? (
        <p
          className={`hud2-upkeep ${food.netPerHour < 0 ? "hud2-upkeep-negative" : ""} ${food.starving ? "hud2-upkeep-starving" : ""}`}
          data-testid="upkeep-indicator"
        >
          <span className="hud2-upkeep-item">
            {iconArtSrc("food") ? <img src={iconArtSrc("food")} alt="" className="hud2-res-icon" draggable={false} width={13} height={13} /> : <Icon name="food" size={13} />} Food +{fmtNum(food.foodPerHour)}/h
          </span>
          <span aria-hidden="true">·</span>
          <span className="hud2-upkeep-item">Upkeep −{fmtNum(food.upkeepPerHour)}/h</span>
          <span aria-hidden="true">·</span>
          <span className="hud2-upkeep-item">
            Net {food.netPerHour >= 0 ? "+" : "−"}
            {fmtNum(Math.abs(food.netPerHour))}/h
          </span>
          {food.starving ? (
            <span className="hud2-upkeep-warning" data-testid="upkeep-warning">
              The stores run dry — the host goes hungry
            </span>
          ) : food.netPerHour < 0 ? (
            <span className="hud-upkeep-warning-soft hud2-upkeep-warning-soft">
              The host eats more than the fields yield
            </span>
          ) : null}
        </p>
      ) : null}

      {/* ── Action row (static, below the resource strip, above canvas) ── */}
      <div className="hud2-actions" role="toolbar" aria-label="Settlement actions">
        {DOCK.map((d) => (
          <button
            key={d.id}
            type="button"
            className="hud2-action-btn"
            title={`${d.label} — jump to the ${d.label.toLowerCase()} panel`}
            aria-label={d.label}
            aria-pressed={activeDrawer === d.id}
            onClick={() => onToggleDrawer(d.id)}
          >
            <img src={d.img} alt="" draggable={false} />
            <span>{d.label}</span>
          </button>
        ))}
        <button
          type="button"
          className="hud2-action-btn"
          title="Realm Map"
          aria-label="Map"
          onClick={() => onTabChange("realm")}
        >
          <img src="/art/alpha/castle/ui/dock_btn_map.png" alt="" draggable={false} />
          <span>Map</span>
        </button>
        <button
          type="button"
          className="hud2-action-btn"
          aria-label="Daily Deeds"
          aria-pressed={activeDrawer === "deeds"}
          onClick={() => onToggleDrawer("deeds")}
        >
          <img src="/art/alpha/castle/ui/rail_btn_mail.png" alt="" draggable={false} />
          <span>Deeds</span>
        </button>
        <button
          type="button"
          className="hud2-action-btn"
          aria-label="Objectives"
          aria-pressed={activeDrawer === "objectives"}
          onClick={() => onToggleDrawer("objectives")}
        >
          <img src="/art/alpha/castle/ui/rail_btn_trophy.png" alt="" draggable={false} />
          <span>Objectives</span>
        </button>

        <button
          type="button"
          className="hud2-watch"
          data-testid="dragon-watch-panel"
          aria-label="Dragon Watch — open dragon knowledge"
          title="Open the Bestiary and dragon evidence in Knowledge"
          onClick={() => onTabChange("knowledge")}
        >
          <Icon name="dragon" size={18} />
          <span>
            <strong>Dragon Watch</strong>{" "}
            {dragonWatchLevel > 0
              ? `L${dragonWatchLevel} · records sign evidence`
              : "not raised — build it to record evidence"}
          </span>
        </button>

        <button
          type="button"
          className="hud2-keep-btn"
          disabled={Boolean(keepBlockedReason)}
          title={keepBlockedReason ?? "Upgrade the Forge-Heart (costs shown in its inspector)"}
          onClick={() => void upgradeKeep()}
        >
          {keepLevel >= 10 ? "Forge-Heart L10 · mastered" : `Upgrade Forge-Heart to L${next}`}
        </button>
      </div>
      {keepBlockedReason && (
        <p className="hud2-keep-reason action-hint">{keepBlockedReason}</p>
      )}
    </div>
  );
});
