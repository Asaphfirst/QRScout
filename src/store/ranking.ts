import { POINTS, POINTS_PER_LAUNCH } from './prediction';
import type { StatsData } from './stats';

/**
 * Ranking tab calculations. Everything is worked out from the stats the coach page already has
 * (totals per team), so nothing extra is asked of the Sheet.
 */

export interface RankRow {
  team: number;
  name: string;
  matches: number;
  auto: number;
  tele: number;
  /** Total expected points per match: Auto, Teleop and End game points added together. */
  overall: number;
  bestTele: number;
  /** Successful launches as a share of all launches, 0 to 1. Null if no launches. */
  accuracy: number | null;
  leave: number;
  endPark: number;
  defence: number;
  fouls: number;
  foulOver: number;
  foulPin: number;
  foulOther: number;
  lostToDefence: number;
  pitScouted: boolean;
  /**
   * Expected points per match by phase, using the same values as the red against blue bar:
   * Auto is launches plus LEAVE and auto PARK, Teleop is launches, End game is the end PARK.
   */
  autoPts: number;
  telePts: number;
  endPts: number;
}

export type SortKey = Exclude<keyof RankRow, 'name'>;

/** Builds one row per team. Averages are per match, shares are 0 to 1. */
export function buildRows(
  data: StatsData,
  names: Map<number, string>,
): RankRow[] {
  const done = new Set(data.pitScouted);
  return Object.entries(data.teams).map(([k, t]) => {
    const n = Math.max(t.matches, 1);
    const num = t.numbers;
    const autoOk = num.autoSuccessful.sum;
    const teleOk = num.teleSuccessful.sum;
    const attempts =
      autoOk + num.autoFailed.sum + teleOk + num.teleFailed.sum;
    const foulOver = num.foulOverPossession.sum;
    const foulPin = num.foulPinning.sum;
    const foulOther = num.foulOther.sum;
    const team = Number(k);
    const autoPts =
      (autoOk / n) * POINTS_PER_LAUNCH +
      (t.ticks.autoLeave / n) * POINTS.leave +
      (t.ticks.autoPark / n) * POINTS.autoPark;
    const telePts = (teleOk / n) * POINTS_PER_LAUNCH;
    const endPts = (t.ticks.endPark / n) * POINTS.endPark;
    return {
      team,
      name: names.get(team) ?? '',
      matches: t.matches,
      auto: autoOk / n,
      tele: teleOk / n,
      overall: autoPts + telePts + endPts,
      bestTele: num.teleSuccessful.max,
      accuracy: attempts > 0 ? (autoOk + teleOk) / attempts : null,
      leave: t.ticks.autoLeave / n,
      endPark: t.ticks.endPark / n,
      defence: t.ticks.playedDefence / n,
      fouls: (foulOver + foulPin + foulOther) / n,
      foulOver: foulOver / n,
      foulPin: foulPin / n,
      foulOther: foulOther / n,
      lostToDefence: num.teleFailedDefence.sum / n,
      pitScouted: done.has(team),
      autoPts,
      telePts,
      endPts,
    };
  });
}

export interface RankFilters {
  search: string;
  minMatches: number;
  defenceOnly: boolean;
  pit: 'all' | 'yes' | 'no';
}

/**
 * Applies the filters, then sorts. Teams with fewer matches than the minimum stay in the list
 * (greyed) but always sort below the ranked teams.
 */
export function rankRows(
  rows: RankRow[],
  filters: RankFilters,
  sort: SortKey,
  descending: boolean,
): { row: RankRow; ranked: boolean }[] {
  const q = filters.search.trim().toLowerCase();
  const kept = rows.filter(r => {
    if (q && !`${r.team} ${r.name}`.toLowerCase().includes(q)) return false;
    if (filters.defenceOnly && r.defence <= 0) return false;
    if (filters.pit === 'yes' && !r.pitScouted) return false;
    if (filters.pit === 'no' && r.pitScouted) return false;
    return true;
  });
  const value = (r: RankRow): number => {
    const v = r[sort];
    if (typeof v === 'boolean') return v ? 1 : 0;
    return v === null ? -1 : v;
  };
  const tagged = kept.map(row => ({
    row,
    ranked: row.matches >= filters.minMatches,
  }));
  tagged.sort((a, b) => {
    if (a.ranked !== b.ranked) return a.ranked ? -1 : 1;
    const d = value(a.row) - value(b.row);
    if (d !== 0) return descending ? -d : d;
    return a.row.team - b.row.team;
  });
  return tagged;
}
