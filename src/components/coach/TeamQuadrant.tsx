import { createContext, useContext, useMemo } from 'react';
import { rowWinner } from '../../store/compare';
import type { Side } from '../../store/compare';
import { useCoachData } from '../../store/coachData';
import { INTAKE_SPOTS, useCoachState } from '../../store/stats';
import type { CoachView, Expandable, TeamStats } from '../../store/stats';
import { useTeamsState } from '../../store/teams';
import { Button } from '../ui/button';
import { PitAuto } from './PitAuto';
import { PitShooting } from './PitShooting';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { BLUE, RED } from './PredictionBar';

/** One decimal at most, so 3 stays 3 and 2.5 stays 2.5. */
function oneDecimal(n: number): string {
  return String(Math.round(n * 10) / 10);
}

function percent(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : '-';
}

/** Neutral colour for the period title bars. Red and blue are kept for the alliances. */
const SLATE = '#475569';

/** True in the All view, where three small tables sit side by side and everything is tighter. */
const CompactContext = createContext(false);

type Totals = { sum: number; max: number };

/** Which side (if any) is ahead in each row, and which side this quadrant is on. */
const WinnerContext = createContext<{
  mine: Side;
  winner: (id: string) => Side | 'tie' | null;
}>({ mine: 'red', winner: () => null });

/** A number cell. The side that is ahead in the row gets a light green tint and bold dark green text (the same green on both sides). */
function Cell({
  id,
  colSpan,
  className,
  children,
}: {
  id: string;
  colSpan?: number;
  className: string;
  children: React.ReactNode;
}) {
  const { mine, winner } = useContext(WinnerContext);
  const result = winner(id);
  const ahead = result === mine;
  const tied = result === 'tie';
  return (
    <td
      colSpan={colSpan}
      className={className + (ahead ? ' font-bold' : '')}
      style={
        ahead
          ? {
              backgroundColor: 'rgba(22, 163, 74, 0.18)',
              color: '#166534',
            }
          : tied
            ? { backgroundColor: 'rgba(100, 116, 139, 0.22)', color: '#334155' }
            : undefined
      }
    >
      {children}
    </td>
  );
}

/** A table row with an average and a best (or most, for fouls) in one match. */
function NumberRow({
  id,
  label,
  short,
  total,
  matches,
}: {
  id: string;
  label: string;
  /** Shorter wording for the All view. */
  short?: string;
  total: Totals;
  matches: number;
}) {
  const compact = useContext(CompactContext);
  const py = compact ? 'py-0.5 text-xs' : 'py-1 text-sm';
  return (
    <tr className="border-b border-border/60 last:border-0 odd:bg-muted/50">
      <th scope="row" className={`${py} pl-2 pr-1 text-left font-normal`}>
        {compact && short ? short : label}
      </th>
      <Cell id={id} className={`px-1 text-right tabular-nums ${py}`}>
        <strong>{oneDecimal(total.sum / matches)}</strong>
      </Cell>
      <Cell id={id} className={`pl-1 pr-2 text-right tabular-nums ${py}`}>
        <strong>{total.max}</strong>
      </Cell>
    </tr>
  );
}

/** A table row with a single value, such as an accuracy or "2 of 3". */
function ValueRow({
  id,
  label,
  short,
  value,
}: {
  id?: string;
  label: string;
  short?: string;
  value: string;
}) {
  const compact = useContext(CompactContext);
  const py = compact ? 'py-0.5 text-xs' : 'py-1 text-sm';
  return (
    <tr className="border-b border-border/60 last:border-0 odd:bg-muted/50">
      <th scope="row" className={`${py} pl-2 pr-1 text-left font-normal`}>
        {compact && short ? short : label}
      </th>
      <Cell
        id={id ?? ''}
        colSpan={2}
        className={`pl-1 pr-2 text-right tabular-nums ${py}`}
      >
        <strong>{value}</strong>
      </Cell>
    </tr>
  );
}

/** One category: a table with the key rows, and the rest under Show more. */
function Category({
  id,
  title,
  shortTitle,
  worst,
  key_,
  more,
}: {
  id: Expandable;
  title: string;
  /** Shorter title for the All view. */
  shortTitle?: string;
  /** Label the second number column "Most" (fouls) instead of "Best". */
  worst?: boolean;
  key_: React.ReactNode;
  more: React.ReactNode;
}) {
  const open = useCoachState(s => s.expanded[id]);
  const compact = useContext(CompactContext);
  return (
    <table
      className={`w-full border-collapse ${compact ? '' : 'mt-3 first:mt-0'}`}
    >
      <thead>
        <tr style={{ backgroundColor: SLATE }} className="text-white">
          <th
            scope="col"
            className="rounded-tl px-2 py-1 text-left text-xs font-semibold uppercase tracking-wide"
          >
            {compact && shortTitle ? shortTitle : title}
          </th>
          <th scope="col" className="px-1 text-right text-xs font-semibold">
            Avg
          </th>
          <th
            scope="col"
            className="rounded-tr py-1 pl-1 pr-2 text-right text-xs font-semibold"
          >
            {worst ? 'Most' : 'Best'}
          </th>
        </tr>
      </thead>
      <tbody>
        {key_}
        {open && more}
      </tbody>
      <tfoot>
        <tr>
          <td colSpan={3} className="pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={`w-full text-xs ${compact ? 'h-6' : 'h-7'}`}
              aria-expanded={open}
              onClick={() =>
                useCoachState.setState(s => ({
                  expanded: { ...s.expanded, [id]: !s.expanded[id] },
                }))
              }
            >
              {open ? 'Show less' : 'Show more'}
            </Button>
          </td>
        </tr>
      </tfoot>
    </table>
  );
}

/**
 * AUTO intake rows. Only spots the robot tried (the Tried tick, or a count above 0) are listed, and
 * the "of N" is the matches where that spot was recorded at all. Matches scouted before the intake
 * counts existed have no intake data, so they are left out instead of counting as "did not try".
 */
function IntakeRows({ team }: { team: TeamStats }) {
  const intake = team.intake;
  if (!intake) {
    return (
      <ValueRow label="Intake" short="Intake" value="Needs the new script" />
    );
  }
  const seenMost = Math.max(0, ...INTAKE_SPOTS.map(s => intake[s.key].seen));
  const tried = INTAKE_SPOTS.filter(s => intake[s.key].tried > 0);
  if (tried.length === 0) {
    return (
      <ValueRow
        label="Intake"
        short="Intake"
        value={seenMost === 0 ? 'No intake data yet' : 'None tried'}
      />
    );
  }
  return (
    <>
      {tried.map(s => (
        <ValueRow
          key={s.key}
          label={`Intake: ${s.label}`}
          short={s.label}
          value={`tried ${intake[s.key].tried} of ${intake[s.key].seen}, took ${intake[s.key].count}`}
        />
      ))}
    </>
  );
}

function Tables({
  view,
  team,
  hideFouls = false,
}: {
  view: CoachView;
  team: TeamStats;
  /** In the All tab only: leave the Fouls table out. */
  hideFouls?: boolean;
}) {
  const n = team.matches;
  const t = team.numbers;
  const autoS = t.autoSuccessful.sum;
  const autoF = t.autoFailed.sum;
  const teleS = t.teleSuccessful.sum;
  const teleF = t.teleFailed.sum;
  const teleD = t.teleFailedDefence.sum;
  const outOf = (count: number) => `${count} of ${n}`;

  const auto = (
    <Category
      id="auto"
      title="Auto"
      key_={
        <>
          <NumberRow
            id="autoSuccessful"
            label="Successful launches"
            short="Launches"
            total={t.autoSuccessful}
            matches={n}
          />
          <ValueRow
            id="autoAccuracy"
            label="Accuracy"
            short="Accuracy"
            value={percent(autoS, autoS + autoF)}
          />
          <ValueRow
            id="autoLeave"
            label="Left the wall"
            short="Left wall"
            value={outOf(team.ticks.autoLeave)}
          />
        </>
      }
      more={
        <>
          <NumberRow
            id="autoFailed"
            label="Failed launches"
            short="Missed"
            total={t.autoFailed}
            matches={n}
          />
          <ValueRow
            id="autoPark"
            label="Parked"
            short="Parked"
            value={outOf(team.ticks.autoPark)}
          />
          <IntakeRows team={team} />
        </>
      }
    />
  );

  const teleop = (
    <Category
      id="teleop"
      title="Teleop and End game"
      shortTitle="Teleop and End"
      key_={
        <>
          <NumberRow
            id="teleSuccessful"
            label="Successful launches"
            short="Launches"
            total={t.teleSuccessful}
            matches={n}
          />
          <ValueRow
            id="teleAccuracyOut"
            label="Accuracy (defence failures left out)"
            short="Accuracy (no def.)"
            value={percent(teleS, teleS + teleF)}
          />
          <ValueRow
            id="endPark"
            label="Parked at the end"
            short="End park"
            value={outOf(team.ticks.endPark)}
          />
        </>
      }
      more={
        <>
          <NumberRow
            id="teleFailed"
            label="Failed launches"
            short="Missed"
            total={t.teleFailed}
            matches={n}
          />
          <NumberRow
            id="teleFailedDefence"
            label="Failed because of defence"
            short="Missed (def.)"
            total={t.teleFailedDefence}
            matches={n}
          />
          <ValueRow
            id="teleAccuracyIn"
            label="Accuracy (defence failures counted)"
            short="Accuracy (all)"
            value={percent(teleS, teleS + teleF + teleD)}
          />
          <ValueRow
            label="Played defence"
            short="Played def."
            value={outOf(team.ticks.playedDefence)}
          />
        </>
      }
    />
  );

  const fouls = (
    <Category
      id="fouls"
      title="Fouls"
      worst
      key_={
        <ValueRow
          id="foulsTotal"
          label="Fouls in total (all matches)"
          short="Total fouls"
          value={String(
            t.foulOverPossession.sum + t.foulPinning.sum + t.foulOther.sum,
          )}
        />
      }
      more={
        <>
          <NumberRow
            id="foulOverPossession"
            label="Over-possession"
            short="Over-poss."
            total={t.foulOverPossession}
            matches={n}
          />
          <NumberRow
            id="foulPinning"
            label="Pinning"
            total={t.foulPinning}
            matches={n}
          />
          <NumberRow
            id="foulOther"
            label="Other major"
            short="Other"
            total={t.foulOther}
            matches={n}
          />
        </>
      }
    />
  );

  const commentsOpen = useCoachState(s => s.expanded.comments);
  const comments = (
    <div className="mt-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-6 w-full text-xs"
        aria-expanded={commentsOpen}
        onClick={() =>
          useCoachState.setState(s => ({
            expanded: { ...s.expanded, comments: !s.expanded.comments },
          }))
        }
      >
        {commentsOpen ? 'Hide comments' : 'Show latest comments'}
      </Button>
      {commentsOpen &&
        (team.comments.length === 0 ? (
          <p className="px-2 py-1 text-sm text-muted-foreground">
            No comments.
          </p>
        ) : (
          team.comments.map((c, i) => (
            <p
              key={`${c.match}-${i}`}
              className="border-b border-border/60 px-2 py-1 text-left text-sm last:border-0"
            >
              <span className="font-semibold">M{c.match}:</span> {c.text}
            </p>
          ))
        ))}
    </div>
  );

  if (view === 'auto') return auto;
  if (view === 'teleop') return teleop;
  if (view === 'fouls') return fouls;
  return (
    <CompactContext.Provider value={true}>
      <div
        className={`grid items-start gap-2 ${hideFouls ? 'grid-cols-2' : 'grid-cols-3'}`}
      >
        {auto}
        {teleop}
        {!hideFouls && fouls}
      </div>
      {comments}
    </CompactContext.Provider>
  );
}

/** The Comments tab: what the scouts wrote about this team, one line per comment, by match. */
function CommentList({
  comments,
  loaded,
}: {
  comments: { match: number; text: string }[];
  loaded: boolean;
}) {
  if (!loaded) {
    return (
      <p className="text-sm text-muted-foreground">
        The stats have not loaded yet.
      </p>
    );
  }
  if (comments.length === 0) {
    return (
      <p className="p-2 text-sm text-muted-foreground">No comments made</p>
    );
  }
  const sorted = [...comments].sort((a, b) => a.match - b.match);
  return (
    <div className="max-h-[calc((100vh-14rem)/2)] min-h-[8rem] overflow-y-auto rounded-lg border border-border bg-card">
      {sorted.map((c, i) => (
        <p
          key={`${c.match}-${i}`}
          className="border-b border-border/60 px-2 py-1.5 text-left text-sm last:border-0 odd:bg-muted/50"
        >
          <span className="font-semibold">Match {c.match}:</span> {c.text}
        </p>
      ))}
    </div>
  );
}

/**
 * One quarter of the coach page. The left column (quadrants 0 and 2) is the
 * red alliance and the right column (1 and 3) is blue. Before a team is picked,
 * the team list sits in the middle. After that it moves to the top.
 */
export function TeamQuadrant({ index }: { index: number }) {
  const picks = useCoachState(s => s.picks);
  const view = useCoachState(s => s.view);
  const hideFouls = useCoachState(s => !!s.hideFouls);
  const team = picks[index];
  const teams = useTeamsState(s => s.teams);
  const { data } = useCoachData();

  const red = index % 2 === 0;
  const colour = red ? RED : BLUE;
  const sideName = red ? 'Red alliance' : 'Blue alliance';

  // The Sheet's team list. If it has not loaded, fall back to teams with data.
  const options = useMemo(() => {
    if (teams.length > 0) {
      return teams.map(t => ({
        value: String(t.number),
        label: t.name ? `${t.number}  ${t.name}` : String(t.number),
      }));
    }
    return Object.keys(data?.teams ?? {})
      .sort((a, b) => Number(a) - Number(b))
      .map(k => ({ value: k, label: k }));
  }, [teams, data]);

  const choose = (value: string) => {
    const next = [...picks] as typeof picks;
    next[index] = value;
    useCoachState.setState({ picks: next });
  };

  // The Comments tab only shows the teams picked in All. They are chosen and cleared there.
  const readOnly = view === 'comments';
  const pickedLabel = options.find(o => o.value === team)?.label ?? team;

  const picker = readOnly ? (
    <p className="flex h-8 items-center px-1 text-sm font-semibold">
      {pickedLabel}
    </p>
  ) : (
    <Select value={team} onValueChange={choose}>
      <SelectTrigger
        className="h-8"
        aria-label={`Team for quadrant ${index + 1}`}
      >
        <SelectValue placeholder="Choose a team" />
      </SelectTrigger>
      <SelectContent>
        {options.map(o => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  if (!team) {
    return (
      <section
        className="flex min-h-[18rem] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-4"
        style={{ borderColor: colour }}
        aria-label={`Quadrant ${index + 1}, ${sideName}, no team chosen`}
      >
        <p className="text-sm font-semibold" style={{ color: colour }}>
          {sideName}
        </p>
        {readOnly ? (
          <p className="text-sm text-muted-foreground">
            No team chosen. Choose teams in the All tab.
          </p>
        ) : (
          <div className="w-full max-w-xs">{picker}</div>
        )}
      </section>
    );
  }

  const stats = data?.teams[team];
  // Each alliance is the picked teams in its column that have data.
  const withData = (i: number) => {
    const t = picks[i] ? data?.teams[picks[i]] : undefined;
    return t && t.matches > 0 ? [t] : [];
  };
  const redTeams = [...withData(0), ...withData(2)];
  const blueTeams = [...withData(1), ...withData(3)];
  const winner = (id: string) => rowWinner(id, redTeams, blueTeams);

  return (
    <section
      className="flex flex-col gap-2 rounded-xl border border-border border-t-4 bg-card p-2"
      style={{ borderTopColor: colour }}
      aria-label={`Quadrant ${index + 1}, ${sideName}, team ${team}`}
    >
      <p className="text-xs font-semibold uppercase" style={{ color: colour }}>
        {sideName}
        {stats && stats.matches > 0 && (
          <span className="ml-3 font-normal normal-case text-muted-foreground">
            Matches scouted: <strong>{stats.matches}</strong>
          </span>
        )}
      </p>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">{picker}</div>
        {!readOnly && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => choose('')}
          >
            Clear
          </Button>
        )}
      </div>
      {view === 'shooting' ? (
        <PitShooting team={team} />
      ) : view === 'comments' ? (
        <CommentList comments={stats?.comments ?? []} loaded={!!data} />
      ) : !data ? (
        <p className="text-sm text-muted-foreground">
          The stats have not loaded yet.
        </p>
      ) : !stats || stats.matches === 0 ? (
        <p className="text-sm text-muted-foreground">
          No matches scouted for this team yet.
        </p>
      ) : (
        <>
          <div>
            <WinnerContext.Provider
              value={{ mine: red ? 'red' : 'blue', winner }}
            >
              <Tables view={view} team={stats} hideFouls={hideFouls} />
            </WinnerContext.Provider>
          </div>
        </>
      )}
      {view === 'auto' && <PitAuto team={team} />}
    </section>
  );
}
