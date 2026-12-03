import { useMemo } from 'react';
import { useCoachState, useStatsState } from '../../store/stats';
import type { TeamStats } from '../../store/stats';
import { useTeamsState } from '../../store/teams';
import { Button } from '../ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

/** One decimal at most, so 3 stays 3 and 2.5 stays 2.5. */
function oneDecimal(n: number): string {
  return String(Math.round(n * 10) / 10);
}

function percent(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : '-';
}

function Heading({ children }: { children: string }) {
  return (
    <h3 className="mt-3 rounded bg-secondary px-2 py-1 text-xs font-semibold uppercase tracking-wide text-secondary-foreground first:mt-0">
      {children}
    </h3>
  );
}

/** A number with its average and its best (or most, for fouls) in one match. */
function NumberRow({
  label,
  stats,
  worst,
}: {
  label: string;
  stats: { sum: number; max: number };
  worst?: boolean;
}) {
  return (
    <div className="grid grid-cols-[1fr_4rem_4rem] items-baseline gap-2 border-b border-border/60 px-2 py-1 text-sm last:border-0">
      <span>{label}</span>
      <span className="text-right tabular-nums">
        <span className="text-xs text-muted-foreground">avg </span>
        <strong>{oneDecimal(stats.sum)}</strong>
      </span>
      <span className="text-right tabular-nums">
        <span className="text-xs text-muted-foreground">
          {worst ? 'most ' : 'best '}
        </span>
        <strong>{stats.max}</strong>
      </span>
    </div>
  );
}

function ValueRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 border-b border-border/60 px-2 py-1 text-sm last:border-0">
      <span>{label}</span>
      <strong className="tabular-nums">{value}</strong>
    </div>
  );
}

function Rows({
  view,
  team,
}: {
  view: 'all' | 'auto' | 'teleop' | 'fouls';
  team: TeamStats;
}) {
  const n = team.matches;
  // Averages use the matches scouted, so each row needs the total divided by n.
  const avg = (k: keyof TeamStats['numbers']) => ({
    sum: team.numbers[k].sum / n,
    max: team.numbers[k].max,
  });
  const t = team.numbers;
  const autoS = t.autoSuccessful.sum;
  const autoF = t.autoFailed.sum;
  const teleS = t.teleSuccessful.sum;
  const teleF = t.teleFailed.sum;
  const teleD = t.teleFailedDefence.sum;
  const outOf = (count: number) => `${count} of ${n}`;

  const auto = (
    <>
      <Heading>Auto</Heading>
      <NumberRow label="Successful launches" stats={avg('autoSuccessful')} />
      <NumberRow label="Failed launches" stats={avg('autoFailed')} />
      <ValueRow label="Accuracy" value={percent(autoS, autoS + autoF)} />
      <ValueRow label="Left the wall" value={outOf(team.ticks.autoLeave)} />
      <ValueRow label="Parked" value={outOf(team.ticks.autoPark)} />
      <ValueRow
        label="Intake from FLOWER: Left"
        value={outOf(team.ticks.autoIntakeLeft)}
      />
      <ValueRow
        label="Intake from FLOWER: Top"
        value={outOf(team.ticks.autoIntakeTop)}
      />
      <ValueRow
        label="Intake from FLOWER: Bottom"
        value={outOf(team.ticks.autoIntakeBottom)}
      />
      <ValueRow
        label="Intake from FLOWER: Right"
        value={outOf(team.ticks.autoIntakeRight)}
      />
    </>
  );
  const teleop = (
    <>
      <Heading>Teleop and End game</Heading>
      <NumberRow label="Successful launches" stats={avg('teleSuccessful')} />
      <NumberRow label="Failed launches" stats={avg('teleFailed')} />
      <NumberRow
        label="Failed because of defence"
        stats={avg('teleFailedDefence')}
      />
      <ValueRow
        label="Accuracy (defence failures left out)"
        value={percent(teleS, teleS + teleF)}
      />
      <ValueRow
        label="Accuracy (defence failures counted)"
        value={percent(teleS, teleS + teleF + teleD)}
      />
      <ValueRow
        label="Played defence"
        value={outOf(team.ticks.playedDefence)}
      />
      <ValueRow label="Parked at the end" value={outOf(team.ticks.endPark)} />
    </>
  );
  const fouls = (
    <>
      <Heading>Fouls</Heading>
      <NumberRow
        label="Over-possession"
        stats={avg('foulOverPossession')}
        worst
      />
      <NumberRow label="Pinning" stats={avg('foulPinning')} worst />
      <NumberRow label="Other major" stats={avg('foulOther')} worst />
      <ValueRow
        label="Fouls in total"
        value={String(
          t.foulOverPossession.sum + t.foulPinning.sum + t.foulOther.sum,
        )}
      />
    </>
  );
  const comments = (
    <>
      <Heading>Latest comments</Heading>
      {team.comments.length === 0 ? (
        <p className="px-2 py-1 text-sm text-muted-foreground">No comments.</p>
      ) : (
        team.comments.map((c, i) => (
          <p
            key={`${c.match}-${i}`}
            className="border-b border-border/60 px-2 py-1 text-sm last:border-0"
          >
            <span className="font-semibold">M{c.match}:</span> {c.text}
          </p>
        ))
      )}
    </>
  );

  if (view === 'auto') return auto;
  if (view === 'teleop') return teleop;
  if (view === 'fouls') return fouls;
  return (
    <>
      {auto}
      {teleop}
      {fouls}
      {comments}
    </>
  );
}

/**
 * One quarter of the coach page. Before a team is picked, the team list sits in
 * the middle. After that it moves to the top and the numbers fill the rest.
 */
export function TeamQuadrant({ index }: { index: number }) {
  const picks = useCoachState(s => s.picks);
  const view = useCoachState(s => s.view);
  const team = picks[index];
  const teams = useTeamsState(s => s.teams);
  const data = useStatsState(s => s.data);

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

  const picker = (
    <Select value={team} onValueChange={choose}>
      <SelectTrigger aria-label={`Team for quadrant ${index + 1}`}>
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
        className="flex min-h-[18rem] items-center justify-center rounded-xl border-2 border-dashed border-border p-4"
        aria-label={`Quadrant ${index + 1}, no team chosen`}
      >
        <div className="w-full max-w-xs">{picker}</div>
      </section>
    );
  }

  const stats = data?.teams[team];
  const label = options.find(o => o.value === team)?.label ?? team;

  return (
    <section
      className="flex min-h-[18rem] flex-col gap-2 rounded-xl border border-border bg-card p-3"
      aria-label={`Quadrant ${index + 1}, team ${team}`}
    >
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">{picker}</div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => choose('')}
        >
          Clear
        </Button>
      </div>
      <h2 className="text-lg font-semibold">{label}</h2>
      {!data ? (
        <p className="text-sm text-muted-foreground">
          The stats have not loaded yet.
        </p>
      ) : !stats || stats.matches === 0 ? (
        <p className="text-sm text-muted-foreground">
          No matches scouted for this team yet.
        </p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Matches scouted: <strong>{stats.matches}</strong>
          </p>
          <div>
            <Rows view={view} team={stats} />
          </div>
        </>
      )}
    </section>
  );
}
