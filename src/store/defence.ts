import { ask } from './pit';

/**
 * The coach page's Defence tab (read only).
 *
 * For one team, the Sheet script lists every match where a scout ticked Played Defence, the
 * robots on the other alliance in that match, what each scored there and what each scores on
 * average in its other matches (action 'defenceView'). The form does not say which opponent was
 * defended, so every opponent is listed. Scouter names are never sent.
 */

export interface DefenceOpponent {
  team: number;
  /** Successful launches in the match this robot played defence. */
  auto: number;
  tele: number;
  /** Teleop launches the scout marked as failed because of defence. */
  failedDefence: number;
  /** How many other matches the average comes from. */
  otherMatches: number;
  /** Null when this is the only match scouted for that opponent. */
  avgAuto: number | null;
  avgTele: number | null;
}

export interface DefenceMatch {
  match: number;
  /** True for a practice match (its number is separate from the real match with that number). */
  practice: boolean;
  alliance: string;
  opponents: DefenceOpponent[];
}

export interface DefenceReport {
  team: number;
  matches: DefenceMatch[];
  summary: {
    opponents: number;
    compared: number;
    avgAutoChange: number | null;
    avgTeleChange: number | null;
    avgFailedDefence: number | null;
  };
}

const maybe = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;
const num = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : 0;

export async function loadDefence(
  team: string,
  includePractice = false,
): Promise<DefenceReport> {
  const r = await ask({
    action: 'defenceView',
    team: Number(team),
    includePractice,
  });
  const matches: DefenceMatch[] = Array.isArray(r.matches)
    ? (r.matches as Record<string, unknown>[]).map(m => ({
        match: num(m.match),
        practice: m.practice === true,
        alliance: typeof m.alliance === 'string' ? m.alliance : '',
        opponents: Array.isArray(m.opponents)
          ? (m.opponents as Record<string, unknown>[]).map(o => ({
              team: num(o.team),
              auto: num(o.auto),
              tele: num(o.tele),
              failedDefence: num(o.failedDefence),
              otherMatches: num(o.otherMatches),
              avgAuto: maybe(o.avgAuto),
              avgTele: maybe(o.avgTele),
            }))
          : [],
      }))
    : [];
  const s = (r.summary ?? {}) as Record<string, unknown>;
  return {
    team: Number(team),
    matches,
    summary: {
      opponents: num(s.opponents),
      compared: num(s.compared),
      avgAutoChange: maybe(s.avgAutoChange),
      avgTeleChange: maybe(s.avgTeleChange),
      avgFailedDefence: maybe(s.avgFailedDefence),
    },
  };
}
