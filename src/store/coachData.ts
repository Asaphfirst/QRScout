import { useMemo } from 'react';
import { windowedStats } from './recent';
import type { MatchWindow } from './recent';
import { useCoachState, useStatsState } from './stats';
import type { StatsData } from './stats';

export interface CoachData {
  /** The stats the coach page shows: only the chosen matches, or everything. */
  data: StatsData | null;
  /** Every scouted match, as the Sheet sent it. */
  raw: StatsData | null;
  /** The choice, as used for the numbers. */
  window: MatchWindow;
  /** True when a choice other than "all matches" is on. */
  filtered: boolean;
  /** The Sheet's script is too old to work out the choice, so everything is shown instead. */
  needsScript: boolean;
}

/**
 * The stats for the coach page with the "Matches counted" choice applied (last 3, 2 or 1 matches
 * by match number, ignore best or worst). All the coach tabs read their numbers from here, so the
 * choice applies everywhere. AUTO intake is the one thing that cannot be narrowed (the Sheet sends
 * it as totals), so it still covers all matches.
 */
export function useCoachData(): CoachData {
  const raw = useStatsState(s => s.data);
  const last = useCoachState(s => s.window ?? 'all');
  const dropBest = useCoachState(s => !!s.dropBest);
  const dropWorst = useCoachState(s => !!s.dropWorst);
  return useMemo(() => {
    const window: MatchWindow = {
      last: last === 'all' ? Infinity : Number(last),
      dropBest,
      dropWorst,
    };
    const filtered = last !== 'all' || dropBest || dropWorst;
    if (!raw || !filtered) {
      return { data: raw, raw, window, filtered, needsScript: false };
    }
    const w = windowedStats(raw, window);
    return {
      data: w ?? raw,
      raw,
      window,
      filtered,
      needsScript: w === null,
    };
  }, [raw, last, dropBest, dropWorst]);
}
