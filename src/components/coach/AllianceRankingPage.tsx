import { useMemo } from 'react';
import { allianceStrengths } from '../../store/allianceStrength';
import { useStatsState } from '../../store/stats';
import { useTeamsState } from '../../store/teams';

const one = (n: number) => (Math.round(n * 10) / 10).toString();

const PHASES = [
  { key: 'auto', label: 'Auto (best robot)', color: '#2563eb' },
  { key: 'tele', label: 'Teleop (both)', color: '#ea580c' },
  { key: 'end', label: 'End game (both)', color: '#15803d' },
] as const;

const CHART_HEIGHT = 200;

/** The Alliances tab: the 8 final alliances ranked by combined strength. */
export function AllianceRankingPage() {
  const data = useStatsState(s => s.data);
  const teams = useTeamsState(s => s.teams);
  const list = useMemo(
    () =>
      data
        ? allianceStrengths(data, new Map(teams.map(t => [t.number, t.name])))
        : [],
    [data, teams],
  );

  if (!data) {
    return (
      <p className="text-sm text-muted-foreground">
        The alliance ranking appears once the stats load.
      </p>
    );
  }

  const max = Math.max(1, ...list.map(a => a.strength));
  const missing = list.flatMap(a =>
    a.alliance.teams.filter((_, i) => a.matches[i] === 0).map(t => t.number),
  );

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        Strength is expected points per match. <strong>Auto</strong> uses only
        the better auto of the two robots (the other robot&apos;s auto is not
        counted). <strong>Teleop</strong> and <strong>End game</strong> add
        both robots together. Each robot&apos;s points are the same as the
        Overall pts on the Ranking tab, from all its scouted matches.
      </p>
      {missing.length > 0 && (
        <p className="text-xs text-red-700">
          No scouted matches yet for {missing.join(', ')}. They count as 0.
        </p>
      )}

      <section
        className="rounded-lg border border-border bg-card p-3"
        aria-label="Alliance strength"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-2 text-xs">
          <span className="font-semibold uppercase text-muted-foreground">
            Alliance strength
          </span>
          {PHASES.map(p => (
            <span key={p.key} className="flex items-center gap-1">
              <span
                className="inline-block h-3 w-3 rounded-sm"
                style={{ backgroundColor: p.color }}
              />
              {p.label}
            </span>
          ))}
        </div>
        <div className="overflow-x-auto">
          <div className="flex items-end gap-3 pt-5" role="list">
            {list.map(a => {
              const tip = `Alliance ${a.alliance.seed}: Auto ${one(a.auto)} (from ${a.autoFrom}), Teleop ${one(a.tele)}, End game ${one(a.end)}. Strength ${one(a.strength)}.`;
              return (
                <div
                  key={a.alliance.seed}
                  role="listitem"
                  title={tip}
                  aria-label={tip}
                  className="flex w-16 shrink-0 flex-col items-center"
                >
                  <span className="text-[11px] font-semibold tabular-nums">
                    {one(a.strength)}
                  </span>
                  <div
                    className="flex w-10 flex-col-reverse overflow-hidden rounded-t-sm"
                    style={{ height: CHART_HEIGHT, justifyContent: 'flex-start' }}
                  >
                    {PHASES.map(p => (
                      <div
                        key={p.key}
                        style={{
                          height: `${(a[p.key] / max) * 100}%`,
                          backgroundColor: p.color,
                        }}
                      />
                    ))}
                  </div>
                  <span className="pt-1 text-[11px] font-semibold">
                    Alliance {a.alliance.seed}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[760px] text-sm tabular-nums">
          <thead>
            <tr className="bg-[#475569] text-xs uppercase text-white">
              <th className="px-2 py-1 text-right font-semibold">#</th>
              <th className="px-2 py-1 text-left font-semibold">Alliance</th>
              <th className="px-2 py-1 text-left font-semibold">Teams</th>
              <th className="px-2 py-1 text-right font-semibold">Auto</th>
              <th className="px-2 py-1 text-right font-semibold">Teleop</th>
              <th className="px-2 py-1 text-right font-semibold">End game</th>
              <th className="px-2 py-1 text-right font-semibold">Strength</th>
              <th className="px-2 py-1 text-right font-semibold">
                Matches scouted
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((a, i) => (
              <tr
                key={a.alliance.seed}
                className="border-t border-border/60 odd:bg-muted/50"
              >
                <td className="px-2 py-1 text-right">{i + 1}</td>
                <th scope="row" className="px-2 py-1 text-left font-semibold">
                  Alliance {a.alliance.seed}
                </th>
                <td className="px-2 py-1 text-left">
                  {a.alliance.teams.map(t => (
                    <div key={t.number}>
                      {t.number} - {t.name}
                    </div>
                  ))}
                </td>
                <td className="px-2 py-1 text-right">
                  {one(a.auto)}
                  <div className="text-[10px] text-muted-foreground">
                    from {a.autoFrom}
                  </div>
                </td>
                <td className="px-2 py-1 text-right">{one(a.tele)}</td>
                <td className="px-2 py-1 text-right">{one(a.end)}</td>
                <td className="px-2 py-1 text-right font-bold">
                  {one(a.strength)}
                </td>
                <td className="px-2 py-1 text-right">
                  {a.matches[0]} and {a.matches[1]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
