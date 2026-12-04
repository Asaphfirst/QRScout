import type { NumberKey, TeamStats, TickKey } from './stats';

/**
 * Which alliance is ahead in each row of the coach tables.
 *
 * Each side's value is worked out from its teams' averages: counts are added
 * up (two teams that each average 2 launches make 4), rates are added up the
 * same way, and accuracy is pooled (all successful over all launches). The
 * side with the better value wins the row. Rows with no clear "better" (FLOWER
 * intake, played defence) are not compared. Equal values are a tie, shown in grey.
 */
export type Side = 'red' | 'blue';

type Metric = {
  /** Higher is better when true, lower is better when false. */
  higher: boolean;
  /** Value for one side, or null when it cannot be worked out. */
  value: (teams: TeamStats[]) => number | null;
};

const sumOf = (teams: TeamStats[], f: (t: TeamStats) => number) =>
  teams.reduce((a, t) => a + f(t), 0);

const perMatch = (k: NumberKey) => (teams: TeamStats[]) =>
  sumOf(teams, t => t.numbers[k].sum / t.matches);

const rate = (k: TickKey) => (teams: TeamStats[]) =>
  sumOf(teams, t => t.ticks[k] / t.matches);

const pooled =
  (good: NumberKey, bad: NumberKey[]) =>
  (teams: TeamStats[]): number | null => {
    const s = sumOf(teams, t => t.numbers[good].sum);
    const f = sumOf(teams, t => bad.reduce((a, k) => a + t.numbers[k].sum, 0));
    return s + f > 0 ? s / (s + f) : null;
  };

export const METRICS: Record<string, Metric> = {
  autoSuccessful: { higher: true, value: perMatch('autoSuccessful') },
  autoAccuracy: {
    higher: true,
    value: pooled('autoSuccessful', ['autoFailed']),
  },
  autoLeave: { higher: true, value: rate('autoLeave') },
  autoFailed: { higher: false, value: perMatch('autoFailed') },
  autoPark: { higher: true, value: rate('autoPark') },
  teleSuccessful: { higher: true, value: perMatch('teleSuccessful') },
  teleAccuracyOut: {
    higher: true,
    value: pooled('teleSuccessful', ['teleFailed']),
  },
  endPark: { higher: true, value: rate('endPark') },
  teleFailed: { higher: false, value: perMatch('teleFailed') },
  teleFailedDefence: { higher: false, value: perMatch('teleFailedDefence') },
  teleAccuracyIn: {
    higher: true,
    value: pooled('teleSuccessful', ['teleFailed', 'teleFailedDefence']),
  },
  foulsTotal: {
    higher: false,
    value: teams =>
      sumOf(
        teams,
        t =>
          (t.numbers.foulOverPossession.sum +
            t.numbers.foulPinning.sum +
            t.numbers.foulOther.sum) /
          t.matches,
      ),
  },
  foulOverPossession: { higher: false, value: perMatch('foulOverPossession') },
  foulPinning: { higher: false, value: perMatch('foulPinning') },
  foulOther: { higher: false, value: perMatch('foulOther') },
};

/** The winning side of a row, or null if there is none to show. */
export function rowWinner(
  id: string,
  red: TeamStats[],
  blue: TeamStats[],
): Side | 'tie' | null {
  const m = METRICS[id];
  if (!m || red.length === 0 || blue.length === 0) return null;
  const r = m.value(red);
  const b = m.value(blue);
  if (r === null || b === null) return null;
  if (Math.abs(r - b) < 1e-9) return 'tie';
  return r > b === m.higher ? 'red' : 'blue';
}
