import { useEffect, useMemo, useState } from 'react';
import { useStatsState } from '../../store/stats';
import { useTeamsState } from '../../store/teams';
import { loadDrivetrains, sortRows } from '../../store/drivetrain';
import type { DriveGroup, DriveRow } from '../../store/drivetrain';
import { Button } from '../ui/button';

/** The groups that are shown. Teams with another or no drivetrain stated are left out. */
const SHOWN: DriveGroup[] = ['Swerve', 'Tank', 'Mecanum'];

/**
 * The Drivetrains tab: every pit scouted team with a Swerve, Mecanum or Tank drivetrain.
 * Swerve is top left, Tank is bottom left and Mecanum has the whole right side (it has the
 * most teams). Inside a box the fastest drivetrain (the lowest ratio, 1:1 beats 19:1) is
 * first. Each box scrolls on its own, so all of them fit on a laptop screen. Read only: it
 * only asks the Sheet for the pit answers it already gives.
 */
export function DrivetrainPage() {
  const pitScouted = useStatsState(s => s.data?.pitScouted);
  const teams = useTeamsState(s => s.teams);

  const [rows, setRows] = useState<DriveRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [failed, setFailed] = useState(0);

  const names = useMemo(
    () => new Map(teams.map(t => [t.number, t.name])),
    [teams],
  );

  // Reload only when the set of pit scouted teams changes, not on every stats refresh.
  const key = (pitScouted ?? []).slice().sort((a, b) => a - b).join(',');

  const load = (force: boolean) => {
    const list = key === '' ? [] : key.split(',').map(Number);
    let cancelled = false;
    setLoading(true);
    setFailed(0);
    setProgress({ done: 0, total: list.length });
    loadDrivetrains(list, force, (done, total) => {
      if (!cancelled) setProgress({ done, total });
    })
      .then(r => {
        if (cancelled) return;
        setRows(r.rows);
        setFailed(r.failed);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  };

  useEffect(() => load(false), [key]);

  const groups = useMemo(() => {
    const out: Record<DriveGroup, DriveRow[]> = {
      Swerve: [],
      Mecanum: [],
      Tank: [],
      Other: [],
    };
    for (const r of rows) out[r.group].push(r);
    for (const g of SHOWN) out[g] = sortRows(out[g]);
    return out;
  }, [rows]);

  const hidden = groups.Other.length;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span>
          Fastest first: a lower ratio is faster (1:1 beats 19:1). Teams with no
          ratio go last.
        </span>
        {loading && (
          <span className="text-muted-foreground">
            Loading {progress.done} of {progress.total}...
          </span>
        )}
        {failed > 0 && (
          <span className="font-semibold text-destructive">
            {failed} team{failed === 1 ? '' : 's'} could not be read. Try Reload.
          </span>
        )}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="ml-auto"
          disabled={loading}
          onClick={() => load(true)}
        >
          Reload
        </Button>
      </div>

      {!pitScouted && (
        <p className="text-sm text-muted-foreground">
          Waiting for the stats to load, then the pit scouted teams appear here.
        </p>
      )}
      {pitScouted && pitScouted.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No team has been pit scouted yet.
        </p>
      )}
      {rows.some(r => r.converted) && (
        <p className="text-xs text-muted-foreground">
          * The Sheet turned this ratio into a time when it was saved, so it was
          rebuilt from that and may not be what was typed. Check it with the pit
          scout or in the Pit Scouting tab.
        </p>
      )}
      {hidden > 0 && (
        <p className="text-xs text-muted-foreground">
          {hidden} team{hidden === 1 ? ' has' : 's have'} another drivetrain or
          none stated and {hidden === 1 ? 'is' : 'are'} not shown.
        </p>
      )}

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        {SHOWN.map(g => (
          <section
            key={g}
            className={`flex min-h-[14rem] flex-col overflow-hidden rounded-xl border border-border bg-card ${
              g === 'Mecanum'
                ? 'h-[calc(100vh-16.5rem)] md:col-start-2 md:row-span-2 md:row-start-1'
                : 'h-[calc((100vh-16.5rem)/2)]'
            }`}
            aria-label={`${g} drivetrains`}
          >
            <h2 className="bg-[#475569] px-3 py-1 text-sm font-semibold uppercase tracking-wide text-white">
              {g}{' '}
              <span className="font-normal normal-case">
                ({groups[g].length} {groups[g].length === 1 ? 'team' : 'teams'})
              </span>
            </h2>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {groups[g].length === 0 ? (
                <p className="p-3 text-sm text-muted-foreground">
                  No teams in this group.
                </p>
              ) : (
                <table className="w-full border-collapse text-sm tabular-nums">
                  <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
                    <tr className="border-b border-border">
                      <th className="w-8 py-1 pl-2 text-left font-normal">#</th>
                      <th className="py-1 text-left font-normal">Team</th>
                      <th className="px-2 py-1 text-right font-normal">
                        Ratio
                      </th>
                      <th className="py-1 pl-2 pr-3 text-right font-normal">
                        Motors
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {groups[g].map((r, i) => (
                      <tr
                        key={r.team}
                        className="border-b border-border/60 last:border-0 odd:bg-muted/50"
                      >
                        <td className="py-1 pl-2 text-muted-foreground">
                          {i + 1}
                        </td>
                        <td className="py-1 pr-1 text-left">
                          <strong>{r.team}</strong>
                          {names.get(r.team) ? `  ${names.get(r.team)}` : ''}
                        </td>
                        <td className="px-2 py-1 text-right font-semibold">
                          {r.ratioText || '-'}
                          {r.converted ? ' *' : ''}
                        </td>
                        <td className="py-1 pl-2 pr-3 text-right">
                          {r.motors ?? '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
