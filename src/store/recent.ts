import { NUMBER_KEYS, TICK_KEYS } from './stats';
import type { StatsData, TeamStats } from './stats';

/**
 * Stats for each team's most recent matches only. "Most recent" goes by MATCH NUMBER (the order the
 * matches are played in), not by the order the records were entered or received, so a record that
 * was scanned late still sits in its right place. A team's last N matches are its N highest
 * match numbers. Every record of those matches counts (two scouts on the same robot add two
 * records, as in the all-matches totals).
 *
 * Returns null when the Sheet's script is too old to send the per-match numbers.
 */
export function lastMatches(data: StatsData, n: number): StatsData | null {
  const teams: Record<string, TeamStats> = {};
  for (const [team, t] of Object.entries(data.teams)) {
    if (!t.perMatch) return null;
    const keep = new Set(
      [...new Set(t.perMatch.map(p => p.match))]
        .sort((a, b) => b - a)
        .slice(0, n),
    );
    const rows = t.perMatch.filter(p => keep.has(p.match));
    const numbers = {} as TeamStats['numbers'];
    for (const k of NUMBER_KEYS) {
      const v = rows.map(r => r.numbers[k]);
      numbers[k] = { sum: v.reduce((a, b) => a + b, 0), max: Math.max(0, ...v) };
    }
    const ticks = {} as TeamStats['ticks'];
    for (const k of TICK_KEYS) ticks[k] = rows.reduce((a, r) => a + r.ticks[k], 0);
    teams[team] = {
      matches: rows.length,
      numbers,
      ticks,
      perMatch: rows,
      comments: t.comments.filter(c => keep.has(c.match)),
    };
  }
  return { ...data, teams };
}
