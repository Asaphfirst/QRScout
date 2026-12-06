import { POINTS, POINTS_PER_LAUNCH } from './prediction';
import { NUMBER_KEYS, TICK_KEYS } from './stats';
import type { PerMatch, StatsData, TeamStats } from './stats';

/**
 * Which of a team's matches count in the Ranking tab.
 * last: only the team's last N matches (Infinity = all of them). "Last" goes by MATCH NUMBER, the
 * order matches are played in, not the order records were entered or received, so a record scanned
 * late still sits in its right place.
 * dropBest / dropWorst: leave out the team's best and/or worst match among those, judged by the
 * points that match was worth (the same points as the Overall pts column). A team never loses its
 * only remaining match, so with 1 match nothing is dropped and with 2 matches only one can be.
 * Every record of a match goes together (two scouts on one robot are averaged to judge it).
 */
export interface MatchWindow {
  last: number;
  dropBest: boolean;
  dropWorst: boolean;
}

/** Points one record is worth, with the same values as the Overall pts column. */
export function recordPoints(p: PerMatch): number {
  return (
    (p.numbers.autoSuccessful + p.numbers.teleSuccessful) * POINTS_PER_LAUNCH +
    p.ticks.autoLeave * POINTS.leave +
    p.ticks.autoPark * POINTS.autoPark +
    p.ticks.endPark * POINTS.endPark
  );
}

/** The records that count for one team under the window. */
export function chooseRecords(all: PerMatch[], w: MatchWindow): PerMatch[] {
  const numbers = [...new Set(all.map(p => p.match))].sort((a, b) => b - a);
  const kept = new Set(numbers.slice(0, w.last));
  let matches = [...kept].sort((a, b) => a - b);
  const score = (m: number) => {
    const rs = all.filter(p => p.match === m);
    return rs.reduce((a, r) => a + recordPoints(r), 0) / rs.length;
  };
  // Best first, then worst of what is left; on a tie the earlier match is the one dropped.
  if (w.dropBest && matches.length >= 2) {
    const best = matches.reduce((b, m) => (score(m) > score(b) ? m : b));
    matches = matches.filter(m => m !== best);
  }
  if (w.dropWorst && matches.length >= 2) {
    const worst = matches.reduce((b, m) => (score(m) < score(b) ? m : b));
    matches = matches.filter(m => m !== worst);
  }
  const use = new Set(matches);
  return all.filter(p => use.has(p.match));
}

/**
 * Stats worked out from only the chosen matches. Returns null when the Sheet's script is too old
 * to send the per-match numbers.
 */
export function windowedStats(data: StatsData, w: MatchWindow): StatsData | null {
  const teams: Record<string, TeamStats> = {};
  for (const [team, t] of Object.entries(data.teams)) {
    if (!t.perMatch) return null;
    const rows = chooseRecords(t.perMatch, w);
    const numbers = {} as TeamStats['numbers'];
    for (const k of NUMBER_KEYS) {
      const v = rows.map(r => r.numbers[k]);
      numbers[k] = { sum: v.reduce((a, b) => a + b, 0), max: Math.max(0, ...v) };
    }
    const ticks = {} as TeamStats['ticks'];
    for (const k of TICK_KEYS) ticks[k] = rows.reduce((a, r) => a + r.ticks[k], 0);
    const kept = new Set(rows.map(r => r.match));
    teams[team] = {
      matches: rows.length,
      numbers,
      ticks,
      // The Sheet sends intake as totals, so it cannot be narrowed to these matches.
      intake: t.intake,
      perMatch: rows,
      comments: t.comments.filter(c => kept.has(c.match)),
    };
  }
  return { ...data, teams };
}

export interface MatchBar {
  match: number;
  autoPts: number;
  telePts: number;
  endPts: number;
  autoLaunches: number;
  teleLaunches: number;
  /** False when the current "Matches counted" choice leaves this match out. */
  counted: boolean;
}

/**
 * One bar per match of one team, in match number order, with the same points as the ranking
 * chart. A match with two records for the robot shows their average. `counted` says whether the
 * match is in the current window (last N, ignoring best or worst).
 */
export function matchBars(all: PerMatch[], w: MatchWindow): MatchBar[] {
  const counted = new Set(chooseRecords(all, w).map(p => p.match));
  const numbers = [...new Set(all.map(p => p.match))].sort((a, b) => a - b);
  return numbers.map(m => {
    const rs = all.filter(p => p.match === m);
    const avg = (f: (p: PerMatch) => number) =>
      rs.reduce((a, r) => a + f(r), 0) / rs.length;
    return {
      match: m,
      autoPts: avg(
        p =>
          p.numbers.autoSuccessful * POINTS_PER_LAUNCH +
          p.ticks.autoLeave * POINTS.leave +
          p.ticks.autoPark * POINTS.autoPark,
      ),
      telePts: avg(p => p.numbers.teleSuccessful * POINTS_PER_LAUNCH),
      endPts: avg(p => p.ticks.endPark * POINTS.endPark),
      autoLaunches: avg(p => p.numbers.autoSuccessful),
      teleLaunches: avg(p => p.numbers.teleSuccessful),
      counted: counted.has(m),
    };
  });
}

/** Kept for the simple case: only the last N matches. */
export function lastMatches(data: StatsData, n: number): StatsData | null {
  return windowedStats(data, { last: n, dropBest: false, dropWorst: false });
}
