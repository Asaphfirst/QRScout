import { useEffect, useMemo, useState } from 'react';
import { loadPitPicture, loadPitView } from '../../store/pit';
import type { PitAnswer, PitView } from '../../store/pit';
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

/** The pit questions in groups, by the heading the Sheet uses for each. */
const GROUPS: { title: string; labels: string[] }[] = [
  {
    title: 'Drivetrain',
    labels: [
      'Drivetrain',
      'Other Drivetrain Description',
      'Drive Motors',
      'Drive Ratio',
    ],
  },
  {
    title: 'Launcher',
    labels: [
      'Launcher Type',
      'Other Launcher Description',
      'Shooter Motors',
      'Hooded Shooter',
      'Adjustable Hood',
      'Shoots While Moving',
      'Auto Aim Or Vision',
    ],
  },
  { title: 'Intake', labels: ['Can Intake From Flower'] },
  { title: 'Possession', labels: ['Holds Elements', 'Can Over-possess'] },
  {
    title: 'Auto',
    labels: ['Auto Leave', 'Auto Park', 'Auto Launches Claimed'],
  },
  {
    title: 'Teleop',
    labels: ['Teleop Launches Claimed', 'Can Play Defence'],
  },
];

/** Description rows only matter when they are filled in. */
const HIDE_WHEN_EMPTY = [
  'Other Drivetrain Description',
  'Other Launcher Description',
];

function AnswerRow({ answer }: { answer: PitAnswer }) {
  const yes = answer.value === 'yes';
  return (
    <tr className="border-b border-border/60 last:border-0 odd:bg-muted/50">
      <th scope="row" className="py-1 pl-2 pr-2 text-left text-sm font-normal">
        {answer.label}
      </th>
      <td
        className={`py-1 pl-1 pr-2 text-right text-sm tabular-nums ${yes ? 'font-bold' : ''}`}
        style={yes ? { color: '#166534' } : undefined}
      >
        {answer.value === '' ? '-' : answer.value}
      </td>
    </tr>
  );
}

/** A picture that starts folded away. It is only fetched when the coach opens it. */
function FoldedPicture({
  team,
  version,
  which,
  n,
  title,
  startOpen = false,
  onToggle,
}: {
  team: string;
  version: string;
  which: 'photo' | 'path' | 'tiles';
  n: number;
  title: string;
  /** Open from the start. Used by the Show all button. */
  startOpen?: boolean;
  /** When given, a click asks the parent to open or close the whole group. */
  onToggle?: (nextOpen: boolean) => void;
}) {
  const [open, setOpen] = useState(startOpen);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || url) return;
    let cancelled = false;
    setError('');
    loadPitPicture(team, version, which, n)
      .then(u => {
        if (!cancelled) setUrl(u);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [open, url, team, version, which, n]);

  return (
    <div className="rounded-md border border-border">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-semibold"
        aria-expanded={open}
        onClick={() => (onToggle ? onToggle(!open) : setOpen(o => !o))}
      >
        <span>{title}</span>
        <span className="text-xs font-normal text-muted-foreground">
          {open ? 'Click to minimise' : 'Click to expand'}
        </span>
      </button>
      {open && (
        <div className="border-t border-border p-2">
          {error && <p className="text-sm text-destructive">{error}</p>}
          {!url && !error && (
            <p className="text-sm text-muted-foreground">
              Loading the picture...
            </p>
          )}
          {url && (
            <img
              src={url}
              alt={title}
              className="mx-auto max-h-[80vh] w-full max-w-2xl rounded-md border border-border object-contain"
            />
          )}
        </div>
      )}
    </div>
  );
}

/** The Pit scouting tab: pick one team and see everything the pit scout collected. */
export function PitPage() {
  const team = useCoachState(s => s.pitTeam);
  const teams = useTeamsState(s => s.teams);
  const statsTeams = useStatsState(s => s.data?.teams);

  const [view, setView] = useState<PitView | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The Show all and Minimise all buttons for the paths. A new epoch remakes the folds.
  const [pathsAll, setPathsAll] = useState({ epoch: 0, open: false });

  const scoutedList = useStatsState(s => s.data?.pitScouted);

  const options = useMemo(() => {
    const done = new Set((scoutedList ?? []).map(String));
    if (teams.length > 0) {
      return teams.map(t => ({
        value: String(t.number),
        label: t.name ? `${t.number}  ${t.name}` : String(t.number),
        scouted: done.has(String(t.number)),
      }));
    }
    return Object.keys(statsTeams ?? {})
      .sort((a, b) => Number(a) - Number(b))
      .map(k => ({ value: k, label: k, scouted: done.has(k) }));
  }, [teams, statsTeams, scoutedList]);
  const scoutedCount = options.filter(o => o.scouted).length;

  const teamName = teams.find(t => String(t.number) === team)?.name ?? '';

  const load = (force: boolean) => {
    if (!team) return () => undefined;
    let cancelled = false;
    setLoading(true);
    setError('');
    loadPitView(team, force)
      .then(v => {
        if (!cancelled) setView(v);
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
    setView(null);
    return load(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [team]);

  const byLabel = (label: string) => view?.answers.find(a => a.label === label);
  const grouped = new Set(GROUPS.flatMap(g => g.labels));
  const rest = (view?.answers ?? []).filter(a => !grouped.has(a.label));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full max-w-sm">
          <Select
            value={team}
            onValueChange={v => useCoachState.setState({ pitTeam: v })}
          >
            <SelectTrigger aria-label="Team for pit scouting">
              <SelectValue placeholder="Choose a team" />
            </SelectTrigger>
            <SelectContent>
              {options.map(o => (
                <SelectItem
                  key={o.value}
                  value={o.value}
                  data-scouted={o.scouted ? 'yes' : undefined}
                  style={
                    o.scouted
                      ? { backgroundColor: 'rgba(22,163,74,0.18)', color: '#166534' }
                      : undefined
                  }
                >
                  {o.label}
                  {o.scouted ? '  (scouted)' : ''}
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
            onClick={() => load(true)}
          >
            {loading ? 'Loading...' : 'Reload'}
          </Button>
        )}
      </div>

      {options.length > 0 && (
        <p className="text-xs text-muted-foreground">
          <span style={{ color: '#166534' }}>Green</span> teams are already pit
          scouted ({scoutedCount} of {options.length}).
        </p>
      )}
      {!team && (
        <p className="text-sm text-muted-foreground">
          Choose a team to see everything the pit scout collected.
        </p>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {team && loading && !view && !error && (
        <p className="text-sm text-muted-foreground">
          Loading the pit scouting...
        </p>
      )}
      {view && !view.found && (
        <p className="text-sm text-muted-foreground">
          No pit record for team {team} yet.
        </p>
      )}

      {view?.found && (
        <>
          <h2 className="text-xl font-semibold">
            Team {team}
            {teamName ? `  ${teamName}` : ''}
          </h2>
          {view.updatedAt && (
            <p className="-mt-2 text-xs text-muted-foreground">
              Pit record received {view.updatedAt}. The scout's name is not
              shown.
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {GROUPS.map(g => {
              const rows = g.labels
                .map(byLabel)
                .filter(
                  (a): a is PitAnswer =>
                    !!a && !(HIDE_WHEN_EMPTY.includes(a.label) && !a.value),
                );
              if (rows.length === 0) return null;
              return (
                <section
                  key={g.title}
                  className="rounded-lg border border-border bg-card"
                >
                  <h3 className="rounded-t-lg bg-[#475569] px-2 py-1 text-xs font-semibold uppercase text-white">
                    {g.title}
                  </h3>
                  <table className="w-full">
                    <tbody>
                      {rows.map(a => (
                        <AnswerRow key={a.label} answer={a} />
                      ))}
                    </tbody>
                  </table>
                </section>
              );
            })}
            {rest.length > 0 && (
              <section className="rounded-lg border border-border bg-card">
                <h3 className="rounded-t-lg bg-[#475569] px-2 py-1 text-xs font-semibold uppercase text-white">
                  Other
                </h3>
                <table className="w-full">
                  <tbody>
                    {rest.map(a => (
                      <AnswerRow key={a.label} answer={a} />
                    ))}
                  </tbody>
                </table>
              </section>
            )}
          </div>

          <section className="rounded-lg border border-border bg-card p-3">
            <h3 className="text-xs font-semibold uppercase text-muted-foreground">
              Comment
            </h3>
            <p className="pt-1 text-sm">{view.comment || 'No comment.'}</p>
          </section>

          <section className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase text-muted-foreground">
                Auto paths ({view.paths.length})
              </h3>
              {view.paths.length > 1 && (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setPathsAll(s => ({ epoch: s.epoch + 1, open: true }))
                    }
                  >
                    Show all paths
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setPathsAll(s => ({ epoch: s.epoch + 1, open: false }))
                    }
                  >
                    Minimise all
                  </Button>
                </div>
              )}
            </div>
            {view.paths.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No auto paths drawn for this team.
              </p>
            )}
            {/* Side by side: two across, three across on a wide screen. */}
            <div
              className={`grid grid-cols-1 items-start gap-3 ${
                view.paths.length > 1 ? 'md:grid-cols-2' : ''
              } ${view.paths.length > 2 ? 'xl:grid-cols-3' : ''}`}
            >
              {view.paths.map((p, i) => (
                <FoldedPicture
                  key={`${team}-path-${i}-${pathsAll.epoch}`}
                  team={team}
                  version={view.updatedAt}
                  which="path"
                  n={i + 1}
                  title={`Path ${i + 1}${p.label ? `: ${p.label}` : ''}`}
                  startOpen={pathsAll.open}
                  onToggle={next =>
                    setPathsAll(s => ({ epoch: s.epoch + 1, open: next }))
                  }
                />
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold uppercase text-muted-foreground">
              Shooting tiles ({view.tiles.length})
            </h3>
            {view.tiles.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No shooting tiles chosen for this team.
              </p>
            ) : (
              <p className="text-sm">
                Shoots from: <strong>{view.tiles.join(", ")}</strong>
                {view.preferredTile ? (
                  <>
                    {". "}Prefers:{" "}
                    <strong style={{ color: "#c2410c" }}>
                      {view.preferredTile}
                    </strong>{" "}
                    (orange)
                  </>
                ) : null}
              </p>
            )}
            {view.tilesPicture && (
              <FoldedPicture
                key={`${team}-tiles`}
                team={team}
                version={view.updatedAt}
                which="tiles"
                n={1}
                title="Shooting tiles on the field"
              />
            )}
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold uppercase text-muted-foreground">
              Robot photos ({view.photos})
            </h3>
            {view.photos === 0 && (
              <p className="text-sm text-muted-foreground">
                No robot photos for this team.
              </p>
            )}
            {Array.from({ length: view.photos }, (_, i) => (
              <FoldedPicture
                key={`${team}-photo-${i}`}
                team={team}
                version={view.updatedAt}
                which="photo"
                n={i + 1}
                title={`Robot photo ${i + 1}`}
              />
            ))}
          </section>
        </>
      )}
    </div>
  );
}
