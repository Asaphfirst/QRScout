import type { TeamStats } from './stats';

/**
 * The estimate behind the red against blue bar on the coach page.
 *
 * It is a rough guide, not a forecast. It uses each team's AVERAGES from the
 * scouting data. Where the numbers come from:
 * - LEAVE 3, PARK 5 in Auto and PARK 5 at the end: BIOBUZZ manual TU11,
 *   Table 10-2, page 91.
 * - A successful launch is worth 20 / 8 = 2.5 points. A HIVE TIP is worth 20
 *   points (Table 10-2) and Asaph said 8 successful launches tip a HIVE
 *   (2026-12-03). HIVE TIPs are not recorded separately, so this is how they
 *   are counted.
 *
 * Left out: FLOWER and GARDEN points, POLLEN and NECTAR left in the CELL,
 * defence, penalties, and how the two alliances affect each other.
 * To change the values, change them here and nowhere else.
 */
export const POINTS = {
  hiveTip: 20,
  launchesPerTip: 8,
  leave: 3,
  autoPark: 5,
  endPark: 5,
};

/** Points for one successful launch (Auto or Teleop). */
export const POINTS_PER_LAUNCH = POINTS.hiveTip / POINTS.launchesPerTip;

/** If the two totals are closer than this share of the combined total, it is too close to call. */
export const TOO_CLOSE_SHARE = 0.1;

/** Expected points per match for one team, or null if the team has no data. */
export function expectedPoints(team: TeamStats | undefined): number | null {
  if (!team || team.matches <= 0) return null;
  const n = team.matches;
  const launches =
    (team.numbers.autoSuccessful.sum + team.numbers.teleSuccessful.sum) / n;
  return (
    launches * POINTS_PER_LAUNCH +
    (team.ticks.autoLeave / n) * POINTS.leave +
    (team.ticks.autoPark / n) * POINTS.autoPark +
    (team.ticks.endPark / n) * POINTS.endPark
  );
}

export interface PickedTeam {
  /** Team number as text. Empty when nothing is picked in that quadrant. */
  team: string;
  stats: TeamStats | undefined;
}

export interface SideEstimate {
  points: number;
  /** Teams picked on this side. */
  picked: number;
  /** Teams that have data and were added up. */
  counted: number;
  /** Team numbers that are picked but have no data yet. */
  noData: string[];
  /** Team numbers that have only one match of data. */
  thin: string[];
}

export type Verdict = 'red' | 'blue' | 'close' | 'none';

export interface Prediction {
  red: SideEstimate;
  blue: SideEstimate;
  verdict: Verdict;
  /** Red's share of the combined total, 0 to 1. Only meaningful when the verdict is not 'none'. */
  redShare: number;
}

function sideEstimate(teams: PickedTeam[]): SideEstimate {
  const side: SideEstimate = {
    points: 0,
    picked: 0,
    counted: 0,
    noData: [],
    thin: [],
  };
  for (const t of teams) {
    if (!t.team) continue;
    side.picked++;
    const p = expectedPoints(t.stats);
    if (p === null) {
      side.noData.push(t.team);
      continue;
    }
    side.counted++;
    side.points += p;
    if (t.stats && t.stats.matches < 2) side.thin.push(t.team);
  }
  side.points = Math.round(side.points * 10) / 10;
  return side;
}

/** Red is the left column of the coach page and blue is the right column. */
export function predict(red: PickedTeam[], blue: PickedTeam[]): Prediction {
  const r = sideEstimate(red);
  const b = sideEstimate(blue);
  const total = r.points + b.points;
  // Both sides need at least one team with data, otherwise there is nothing to compare.
  if (r.counted === 0 || b.counted === 0 || total <= 0) {
    return { red: r, blue: b, verdict: 'none', redShare: 0.5 };
  }
  const redShare = r.points / total;
  const gap = Math.abs(r.points - b.points) / total;
  const verdict: Verdict =
    gap < TOO_CLOSE_SHARE ? 'close' : r.points > b.points ? 'red' : 'blue';
  return { red: r, blue: b, verdict, redShare };
}
