import { ALLIANCES } from '../data/alliances';
import type { Alliance } from '../data/alliances';
import { buildRows } from './ranking';
import type { StatsData } from './stats';

/**
 * Alliance strength, in expected points per match.
 * Auto: only the BETTER auto of the two robots counts (the other robot's auto is not used at all),
 * because the two robots cannot both score the auto points.
 * Teleop and End game: both robots add up.
 * Strength is Auto + Teleop + End game. The points per robot are the same as the Overall pts on the
 * Ranking tab (every scouted match counts). A robot with no scouted matches counts as 0.
 */
export interface AllianceStrength {
  alliance: Alliance;
  /** The better auto of the two robots. */
  auto: number;
  /** The team number whose auto is used. */
  autoFrom: number;
  /** Teleop points of both robots added together. */
  tele: number;
  /** End game points of both robots added together. */
  end: number;
  strength: number;
  /** Matches scouted for each robot, in the order of the alliance. */
  matches: [number, number];
}

export function allianceStrengths(
  data: StatsData,
  names: Map<number, string>,
): AllianceStrength[] {
  const rows = new Map(buildRows(data, names).map(r => [r.team, r]));
  const part = (team: number) => {
    const r = rows.get(team);
    return {
      auto: r && r.matches > 0 ? r.autoPts : 0,
      tele: r && r.matches > 0 ? r.telePts : 0,
      end: r && r.matches > 0 ? r.endPts : 0,
      matches: r?.matches ?? 0,
    };
  };
  const list = ALLIANCES.map(alliance => {
    const [t1, t2] = alliance.teams;
    const a = part(t1.number);
    const b = part(t2.number);
    const useSecond = b.auto > a.auto;
    const auto = useSecond ? b.auto : a.auto;
    const tele = a.tele + b.tele;
    const end = a.end + b.end;
    return {
      alliance,
      auto,
      autoFrom: useSecond ? t2.number : t1.number,
      tele,
      end,
      strength: auto + tele + end,
      matches: [a.matches, b.matches] as [number, number],
    };
  });
  // Strongest first; equal alliances keep their seed order.
  return list.sort(
    (x, y) => y.strength - x.strength || x.alliance.seed - y.alliance.seed,
  );
}
