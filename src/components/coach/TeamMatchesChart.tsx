import type { MatchBar } from '../../store/recent';

const PHASES = [
  { key: 'autoPts', label: 'Auto', color: '#2563eb' },
  { key: 'telePts', label: 'Teleop', color: '#ea580c' },
  { key: 'endPts', label: 'End game', color: '#15803d' },
] as const;

const CHART_HEIGHT = 220;
const one = (n: number) => (Math.round(n * 10) / 10).toString();

/**
 * One team, one bar per scouted match in match number order (the order played in), split into
 * Auto, Teleop and End game points. Matches that the current "Matches counted" choice leaves out
 * are faded.
 */
export function TeamMatchesChart({
  team,
  name,
  bars,
  needsScript,
  onBack,
}: {
  team: number;
  name: string;
  bars: MatchBar[];
  needsScript: boolean;
  onBack: () => void;
}) {
  const max = Math.max(1, ...bars.map(b => b.autoPts + b.telePts + b.endPts));
  const faded = bars.some(b => !b.counted);

  return (
    <section
      className="rounded-lg border border-border bg-card p-3"
      aria-label={`Points in each match for team ${team}`}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-2 text-xs">
        <button
          type="button"
          onClick={onBack}
          className="rounded-md border border-input bg-background px-2 py-1 font-semibold"
        >
          Back to all teams
        </button>
        <span className="font-semibold uppercase text-muted-foreground">
          Team {team}
          {name ? ` ${name}` : ''}: points in each match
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

      {needsScript ? (
        <p className="text-sm text-muted-foreground">
          Needs the new script in the Sheet (paste the latest Code.gs and
          redeploy) before each match can be shown.
        </p>
      ) : bars.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No scouted matches for this team yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <div className="flex items-end gap-2 pt-5" role="list">
            {bars.map(b => {
              const total = b.autoPts + b.telePts + b.endPts;
              const tip = `Match ${b.match}: ${PHASES.map(
                p => `${p.label} ${one(b[p.key])}`,
              ).join(', ')}. Total ${one(total)} points. Launches: auto ${one(
                b.autoLaunches,
              )}, teleop ${one(b.teleLaunches)}.${b.counted ? '' : ' Not counted in the current choice.'}`;
              return (
                <div
                  key={b.match}
                  role="listitem"
                  title={tip}
                  aria-label={tip}
                  className="flex w-10 shrink-0 flex-col items-center"
                  style={{ opacity: b.counted ? 1 : 0.35 }}
                >
                  <span className="text-[10px] tabular-nums text-muted-foreground">
                    {one(total)}
                  </span>
                  <div
                    className="flex w-8 flex-col-reverse overflow-hidden rounded-t-sm"
                    style={{ height: CHART_HEIGHT, justifyContent: 'flex-start' }}
                  >
                    {PHASES.map(p => (
                      <div
                        key={p.key}
                        style={{
                          height: `${(b[p.key] / max) * 100}%`,
                          backgroundColor: p.color,
                        }}
                      />
                    ))}
                  </div>
                  <span className="pt-1 text-[11px] font-semibold tabular-nums">
                    M{b.match}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <p className="pt-2 text-xs text-muted-foreground">
        Bars go in match number order. The number above a bar is its total
        points.
        {faded
          ? ' Faded bars are matches the current "Matches counted" choice leaves out.'
          : ''}{' '}
        Hover or tap a bar for the numbers.
      </p>
    </section>
  );
}
