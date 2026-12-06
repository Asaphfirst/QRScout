import { useMemo, useState } from 'react';
import { buildRows, rankRows } from '../../store/ranking';
import type { RankFilters, RankRow, SortKey } from '../../store/ranking';
import { matchBars, windowedStats } from '../../store/recent';
import { TeamMatchesChart } from './TeamMatchesChart';
import { useStatsState } from '../../store/stats';
import { useTeamsState } from '../../store/teams';
import { Input } from '../ui/input';
import { RankingChart } from './RankingChart';

const one = (n: number) => (Math.round(n * 10) / 10).toString();
const pct = (n: number) => `${Math.round(n * 100)}%`;

/** One column: its heading, what it means, how it is shown and which way sorts first. */
const COLUMNS: {
  key: SortKey;
  label: string;
  help: string;
  show: (r: RankRow) => string;
  /** Highest first when the heading is clicked the first time. */
  high: boolean;
}[] = [
  {
    key: 'overall',
    label: 'Overall pts',
    help: 'Total expected points per match: auto, teleop and end game together. The ranking and the chart use this.',
    show: r => one(r.overall),
    high: true,
  },
  {
    key: 'auto',
    label: 'Auto launches',
    help: 'Successful auto launches per match (a count, not points)',
    show: r => one(r.auto),
    high: true,
  },
  {
    key: 'tele',
    label: 'Teleop launches',
    help: 'Successful teleop launches per match (a count, not points)',
    show: r => one(r.tele),
    high: true,
  },
  {
    key: 'bestTele',
    label: 'Best teleop launches',
    help: 'Most successful teleop launches in one match',
    show: r => String(r.bestTele),
    high: true,
  },
  {
    key: 'fouls',
    label: 'Fouls',
    help: 'Fouls per match (over-possession, pinning and other major). Red at 1 or more.',
    show: r => one(r.fouls),
    high: true,
  },
  {
    key: 'foulOver',
    label: 'Over-poss.',
    help: 'Over-possession fouls per match',
    show: r => one(r.foulOver),
    high: true,
  },
  {
    key: 'foulPin',
    label: 'Pinning',
    help: 'Pinning fouls per match',
    show: r => one(r.foulPin),
    high: true,
  },
  {
    key: 'foulOther',
    label: 'Other fouls',
    help: 'Other major fouls per match',
    show: r => one(r.foulOther),
    high: true,
  },
  {
    key: 'defence',
    label: 'Defence',
    help: 'Share of matches where a scout ticked Played Defence',
    show: r => pct(r.defence),
    high: true,
  },
  {
    key: 'lostToDefence',
    label: 'Lost to defence',
    help: 'Teleop launches lost because of defence, per match',
    show: r => one(r.lostToDefence),
    high: true,
  },
  {
    key: 'leave',
    label: 'Leave',
    help: 'Share of matches where the robot left in auto',
    show: r => pct(r.leave),
    high: true,
  },
  {
    key: 'endPark',
    label: 'End park',
    help: 'Share of matches parked at the end',
    show: r => pct(r.endPark),
    high: true,
  },
  {
    key: 'accuracy',
    label: 'Accuracy',
    help: 'Successful launches as a share of all launches. Shown for information only.',
    show: r => (r.accuracy === null ? '-' : pct(r.accuracy)),
    high: true,
  },
  {
    key: 'pitScouted',
    label: 'Pit',
    help: 'Already pit scouted',
    show: r => (r.pitScouted ? 'yes' : '-'),
    high: true,
  },
];

/** The Ranking tab: every team in one table that can be sorted and filtered. */
export function RankingPage() {
  const data = useStatsState(s => s.data);
  const teams = useTeamsState(s => s.teams);

  const [sort, setSort] = useState<SortKey>('overall');
  const [descending, setDescending] = useState(true);
  // 'all' counts every match, or only each team's last 3, 2 or 1 matches (by match number).
  const [window, setWindow] = useState<'all' | '3' | '2' | '1'>('all');
  const [dropBest, setDropBest] = useState(false);
  const [dropWorst, setDropWorst] = useState(false);
  // The team whose matches are shown one by one in the chart, or null for the all-teams chart.
  const [selected, setSelected] = useState<number | null>(null);
  const [filters, setFilters] = useState<RankFilters>({
    search: '',
    minMatches: 2,
    defenceOnly: false,
    pit: 'all',
  });

  const filtered = window !== 'all' || dropBest || dropWorst;
  const counted = useMemo(
    () =>
      data && filtered
        ? windowedStats(data, {
            last: window === 'all' ? Infinity : Number(window),
            dropBest,
            dropWorst,
          })
        : data,
    [data, filtered, window, dropBest, dropWorst],
  );
  const needsScript = filtered && !!data && counted === null;
  const rows = useMemo(
    () =>
      counted
        ? buildRows(counted, new Map(teams.map(t => [t.number, t.name])))
        : [],
    [counted, teams],
  );
  const list = useMemo(
    () => rankRows(rows, filters, sort, descending),
    [rows, filters, sort, descending],
  );

  const click = (key: SortKey, high: boolean) => {
    if (key === sort) setDescending(d => !d);
    else {
      setSort(key);
      setDescending(high);
    }
  };

  const set = (patch: Partial<RankFilters>) =>
    setFilters(f => ({ ...f, ...patch }));

  if (!data) {
    return (
      <p className="text-sm text-muted-foreground">
        The ranking appears once the stats load.
      </p>
    );
  }

  let rank = 0;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Matches counted</span>
          <select
            value={window}
            onChange={e => setWindow(e.target.value as 'all' | '3' | '2' | '1')}
            className="h-10 rounded-md border border-input bg-background px-2"
            aria-label="Matches counted"
          >
            <option value="all">All matches</option>
            <option value="3">Last 3 matches</option>
            <option value="2">Last 2 matches</option>
            <option value="1">Last 1 match</option>
          </select>
        </label>
        <label className="flex h-10 items-center gap-2">
          <input
            type="checkbox"
            checked={dropBest}
            onChange={e => setDropBest(e.target.checked)}
          />
          Ignore best match
        </label>
        <label className="flex h-10 items-center gap-2">
          <input
            type="checkbox"
            checked={dropWorst}
            onChange={e => setDropWorst(e.target.checked)}
          />
          Ignore worst match
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Search</span>
          <Input
            value={filters.search}
            onChange={e => set({ search: e.target.value })}
            placeholder="Team number or name"
            className="w-52"
            aria-label="Search teams"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">
            Minimum matches to rank
          </span>
          <Input
            type="number"
            min={0}
            value={filters.minMatches}
            onChange={e =>
              set({ minMatches: Math.max(0, Number(e.target.value) || 0) })
            }
            className="w-24"
            aria-label="Minimum matches to rank"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Pit scouted</span>
          <select
            value={filters.pit}
            onChange={e => set({ pit: e.target.value as RankFilters['pit'] })}
            className="h-10 rounded-md border border-input bg-background px-2"
            aria-label="Pit scouted filter"
          >
            <option value="all">All teams</option>
            <option value="yes">Pit scouted</option>
            <option value="no">Not pit scouted yet</option>
          </select>
        </label>
        <label className="flex h-10 items-center gap-2">
          <input
            type="checkbox"
            checked={filters.defenceOnly}
            onChange={e => set({ defenceOnly: e.target.checked })}
          />
          Played defence only
        </label>
      </div>

      {filtered && (
        <p className="text-xs text-muted-foreground">
          {needsScript
            ? 'Needs the new script in the Sheet (paste the latest Code.gs and redeploy) before this can be worked out.'
            : `${window === 'all' ? 'All scouted matches' : `Only the last ${window} scouted match${window === '1' ? '' : 'es'} of each team`} count${dropBest || dropWorst ? `, leaving out each team's ${[dropBest && 'best', dropWorst && 'worst'].filter(Boolean).join(' and ')} match (by points, never a team's only match)` : ''}. Last means the highest match numbers (the order played in, not the order entered). The Matches column shows how many each team has left.`}
        </p>
      )}

      <p className="text-xs text-muted-foreground">
        {list.length} of {rows.length} teams. Click a heading to sort, click
        again to reverse. Averages are per match. Greyed teams have fewer than{' '}
        {filters.minMatches} matches scouted, so they are not ranked.
      </p>

      {selected !== null ? (
        <TeamMatchesChart
          team={selected}
          name={teams.find(t => t.number === selected)?.name ?? ''}
          bars={matchBars(data.teams[String(selected)]?.perMatch ?? [], {
            last: window === 'all' ? Infinity : Number(window),
            dropBest,
            dropWorst,
          })}
          needsScript={!data.teams[String(selected)]?.perMatch}
          onBack={() => setSelected(null)}
        />
      ) : (
        <RankingChart
          rows={list.filter(x => x.ranked).map(x => x.row)}
          onSelect={setSelected}
        />
      )}

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[900px] text-sm tabular-nums">
          <thead>
            <tr className="bg-[#475569] text-xs uppercase text-white">
              <th className="px-2 py-1 text-right font-semibold">#</th>
              <th className="px-2 py-1 text-left font-semibold">Team</th>
              <th className="px-2 py-1 text-right font-semibold">
                <button
                  type="button"
                  className="uppercase"
                  title="Matches scouted"
                  onClick={() => click('matches', true)}
                >
                  Matches
                  {sort === 'matches' ? (descending ? ' ▼' : ' ▲') : ''}
                </button>
              </th>
              {COLUMNS.map(c => (
                <th key={c.key} className="px-2 py-1 text-right font-semibold">
                  <button
                    type="button"
                    className="uppercase"
                    title={c.help}
                    onClick={() => click(c.key, c.high)}
                  >
                    {c.label}
                    {sort === c.key ? (descending ? ' ▼' : ' ▲') : ''}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map(({ row, ranked }) => {
              if (ranked) rank++;
              return (
                <tr
                  key={row.team}
                  className={`border-t border-border/60 odd:bg-muted/50 ${ranked ? '' : 'text-muted-foreground opacity-60'}`}
                >
                  <td className="px-2 py-1 text-right">
                    {ranked ? rank : '-'}
                  </td>
                  <th scope="row" className="px-2 py-1 text-left font-normal">
                    <button
                      type="button"
                      className="font-semibold underline decoration-dotted underline-offset-2"
                      title={`Show each match of team ${row.team} in the chart`}
                      onClick={() => setSelected(row.team)}
                    >
                      {row.team}
                    </button>
                    {row.name ? (
                      <span className="ml-1 text-xs text-muted-foreground">
                        {row.name}
                      </span>
                    ) : null}
                  </th>
                  <td className="px-2 py-1 text-right">{row.matches}</td>
                  {COLUMNS.map(c => {
                    const redFoul = c.key === 'fouls' && row.fouls >= 1;
                    const greenPit = c.key === 'pitScouted' && row.pitScouted;
                    return (
                      <td
                        key={c.key}
                        className="px-2 py-1 text-right"
                        style={
                          redFoul
                            ? { color: '#b91c1c', fontWeight: 700 }
                            : greenPit
                              ? { color: '#166534', fontWeight: 600 }
                              : undefined
                        }
                      >
                        {c.show(row)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {list.length === 0 && (
              <tr>
                <td
                  colSpan={COLUMNS.length + 3}
                  className="px-2 py-3 text-center text-muted-foreground"
                >
                  No teams match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
