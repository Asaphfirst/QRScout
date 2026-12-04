import { useEffect, useMemo, useState } from 'react';
import { loadDefence } from '../../store/defence';
import type { DefenceReport } from '../../store/defence';
import { useCoachState, useStatsState } from '../../store/stats';
import { useTeamsState } from '../../store/teams';
import { Button } from '../ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

const one = (n: number) => (Math.round(n * 10) / 10).toString();

/** A change from the opponent's usual score. Down is red, up is green. */
function Change({ now, avg }: { now: number; avg: number | null }) {
  if (avg === null) return <span className="text-muted-foreground">-</span>;
  const d = Math.round((now - avg) * 10) / 10;
  const color = d < 0 ? '#b91c1c' : d > 0 ? '#166534' : undefined;
  return (
    <span style={color ? { color, fontWeight: 600 } : undefined}>
      {d > 0 ? '+' : ''}
      {one(d)}
    </span>
  );
}

function signed(n: number | null): string {
  if (n === null) return 'not enough data';
  const r = Math.round(n * 10) / 10;
  return `${r > 0 ? '+' : ''}${one(r)}`;
}

/** The Defence tab: pick a team that played defence and see who it played against. */
export function DefencePage() {
  const team = useCoachState(s => s.defenceTeam);
  const includePractice = useCoachState(s => s.includePractice);
  const statsTeams = useStatsState(s => s.data?.teams);
  const teams = useTeamsState(s => s.teams);

  const [report, setReport] = useState<DefenceReport | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Only teams a scout ticked Played Defence for, from the stats already on the page.
  const options = useMemo(() => {
    return Object.entries(statsTeams ?? {})
      .filter(([, t]) => t.ticks.playedDefence > 0)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([k, t]) => {
        const name = teams.find(x => String(x.number) === k)?.name ?? '';
        const n = t.ticks.playedDefence;
        return {
          value: k,
          label: `${k}${name ? `  ${name}` : ''}  (${n} ${n === 1 ? 'match' : 'matches'})`,
        };
      });
  }, [statsTeams, teams]);

  const teamName = teams.find(t => String(t.number) === team)?.name ?? '';

  const load = () => {
    if (!team) return () => undefined;
    let cancelled = false;
    setLoading(true);
    setError('');
    loadDefence(team, includePractice)
      .then(r => {
        if (!cancelled) setReport(r);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  };

  useEffect(() => {
    setReport(null);
    return load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [team, includePractice]);

  const s = report?.summary;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full max-w-sm">
          <Select
            value={team}
            onValueChange={v => useCoachState.setState({ defenceTeam: v })}
          >
            <SelectTrigger aria-label="Team that played defence">
              <SelectValue placeholder="Choose a team that played defence" />
            </SelectTrigger>
            <SelectContent>
              {options.map(o => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {team && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={loading}
            onClick={() => load()}
          >
            {loading ? 'Loading...' : 'Reload'}
          </Button>
        )}
      </div>

      {options.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No team has been scouted playing defence yet.
        </p>
      )}
      {options.length > 0 && !team && (
        <p className="text-sm text-muted-foreground">
          {options.length} {options.length === 1 ? 'team has' : 'teams have'}{' '}
          been scouted playing defence. Choose one to see who it played
          against.
        </p>
      )}
      {error && (
        <p className="text-sm text-destructive">
          {error} If this keeps happening, the Sheet script may need the latest
          Code.gs deployed as a new version.
        </p>
      )}
      {team && loading && !report && !error && (
        <p className="text-sm text-muted-foreground">Loading...</p>
      )}

      {report && s && (
        <>
          <h2 className="text-xl font-semibold">
            Team {team}
            {teamName ? `  ${teamName}` : ''}
          </h2>
          <section className="rounded-lg border border-border bg-card p-3 text-sm">
            <p>
              Played defence in{' '}
              <strong>
                {report.matches.length}{' '}
                {report.matches.length === 1 ? 'match' : 'matches'}
              </strong>
              , against {s.opponents} robots.
            </p>
            <p className="pt-1">
              Average change in their successful launches compared with their
              other matches: auto <strong>{signed(s.avgAutoChange)}</strong>,
              teleop <strong>{signed(s.avgTeleChange)}</strong>
              {s.compared < s.opponents && s.compared > 0
                ? ` (${s.compared} of ${s.opponents} robots had other matches to compare with)`
                : ''}
              .
            </p>
            <p className="pt-1">
              Teleop launches lost to defence, per opponent:{' '}
              <strong>
                {s.avgFailedDefence === null ? '-' : one(s.avgFailedDefence)}
              </strong>
              .
            </p>
            <p className="pt-2 text-xs text-muted-foreground">
              The scouts only record that a robot played defence, not which
              opponent it targeted, so both opponents are listed. A drop in
              score is a pointer, not proof, because it may have been a bad match
              for them anyway.
            </p>
          </section>

          {report.matches.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No defence matches found for this team.
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {report.matches.map(m => (
              <section
                key={`${m.practice ? 'P' : 'Q'}${m.match}`}
                className="rounded-lg border border-border bg-card"
              >
                <h3 className="rounded-t-lg bg-[#475569] px-2 py-1 text-xs font-semibold uppercase text-white">
                  {m.practice ? 'Practice match' : 'Match'} {m.match}, team {team} on{' '}
                  {m.alliance || '?'}
                </h3>
                {m.opponents.length === 0 ? (
                  <p className="p-2 text-sm text-muted-foreground">
                    No opponents were scouted in this match.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm tabular-nums">
                      <thead>
                        <tr className="text-xs text-muted-foreground">
                          <th className="py-1 pl-2 text-left font-normal">
                            Opponent
                          </th>
                          <th className="px-1 text-right font-normal">
                            Usual auto
                          </th>
                          <th className="px-1 text-right font-normal">
                            Usual teleop
                          </th>
                          <th className="px-1 text-right font-normal">
                            This auto
                          </th>
                          <th className="px-1 text-right font-normal">
                            This teleop
                          </th>
                          <th className="px-1 text-right font-normal">
                            Teleop change
                          </th>
                          <th className="pl-1 pr-2 text-right font-normal">
                            Lost to defence
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {m.opponents.map(o => {
                          const name =
                            teams.find(t => t.number === o.team)?.name ?? '';
                          return (
                            <tr
                              key={o.team}
                              className="border-t border-border/60 odd:bg-muted/50"
                            >
                              <th
                                scope="row"
                                className="py-1 pl-2 text-left font-normal"
                              >
                                {o.team}
                                {name ? (
                                  <span className="block text-xs text-muted-foreground">
                                    {name}
                                  </span>
                                ) : null}
                              </th>
                              <td className="px-1 text-right">
                                {o.avgAuto === null ? '-' : one(o.avgAuto)}
                              </td>
                              <td className="px-1 text-right">
                                {o.avgTele === null ? '-' : one(o.avgTele)}
                              </td>
                              <td className="px-1 text-right">{o.auto}</td>
                              <td className="px-1 text-right">{o.tele}</td>
                              <td className="px-1 text-right">
                                <Change now={o.tele} avg={o.avgTele} />
                              </td>
                              <td className="pl-1 pr-2 text-right">
                                {o.failedDefence}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
