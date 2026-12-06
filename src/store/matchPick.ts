import { SCHEDULE } from '../data/schedule';
import type { ScheduledMatch } from '../data/schedule';
import { buildRows } from './ranking';
import type { StatsData } from './stats';

/** The teams whose matches can be picked, with the names shown in the list. */
export const OUR_TEAMS: { number: number; name: string }[] = [
  { number: 18359, name: 'Pymble Kids' },
  { number: 18360, name: 'Pymble Pride' },
  { number: 23636, name: 'Pymble Bees' },
  { number: 18363, name: 'Rice' },
];

export interface PickableMatch {
  match: ScheduledMatch;
  /** Which of our teams play in it, for the list label. */
  ours: string[];
}

/** The scheduled matches that have at least one of our teams, in match order. */
export function pickableMatches(): PickableMatch[] {
  return SCHEDULE.flatMap(m => {
    const all = [...m.red, ...m.blue];
    const ours = OUR_TEAMS.filter(t => all.includes(t.number)).map(t => t.name);
    return ours.length > 0 ? [{ match: m, ours }] : [];
  });
}

/**
 * Where the four teams of a match go on the coach page. Red is the left column and blue the right
 * (quadrants 0 and 2 are red, 1 and 3 are blue). In each alliance the better team goes on top, so
 * the top row is the best of each side. Better is the higher expected points per match (the
 * Overall points on the Ranking tab). A team with no scouted matches goes below one that has
 * some, and equal teams keep the schedule order. Without stats, the schedule order is used.
 */
export function picksForMatch(
  m: ScheduledMatch,
  data: StatsData | null,
  names: Map<number, string> = new Map(),
): [string, string, string, string] {
  const score = new Map<number, number>();
  if (data) {
    for (const r of buildRows(data, names)) {
      score.set(r.team, r.matches > 0 ? r.overall : -1);
    }
  }
  const order = (pair: [number, number]) =>
    [...pair].sort((a, b) => (score.get(b) ?? -1) - (score.get(a) ?? -1));
  const [r1, r2] = order(m.red);
  const [b1, b2] = order(m.blue);
  return [String(r1), String(b1), String(r2), String(b2)];
}

/**
 * Two teams of one alliance, the better one first (higher expected points per match, a team with
 * no scouted matches last, ties keep their order).
 */
export function orderPair(
  pair: [number, number],
  data: StatsData | null,
  names: Map<number, string> = new Map(),
): [number, number] {
  const score = new Map<number, number>();
  if (data) {
    for (const r of buildRows(data, names)) {
      score.set(r.team, r.matches > 0 ? r.overall : -1);
    }
  }
  const [a, b] = pair;
  return (score.get(b) ?? -1) > (score.get(a) ?? -1) ? [b, a] : [a, b];
}

/**
 * How many of the four robots of a match are scouted, or null when the Sheet's script is too old
 * to say (it sends no per-match list).
 */
export function scoutedCount(m: ScheduledMatch, data: StatsData | null): number | null {
  if (!data || !data.matchTeams || Object.keys(data.matchTeams).length === 0) return null;
  const done = data.matchTeams[String(m.match)] ?? [];
  return [...m.red, ...m.blue].filter(t => done.includes(t)).length;
}
