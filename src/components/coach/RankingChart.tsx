import type { RankRow } from '../../store/ranking';

/** Colours that stay apart for colour-blind viewers: blue, orange, green. */
const PHASES = [
  { key: 'autoPts', label: 'Auto', color: '#2563eb' },
  { key: 'telePts', label: 'Teleop', color: '#ea580c' },
  { key: 'endPts', label: 'End game', color: '#15803d' },
] as const;

const CHART_HEIGHT = 220;
const one = (n: number) => (Math.round(n * 10) / 10).toString();

/**
 * One vertical bar per team, split into Auto, Teleop and End game, in expected points per
 * match. Bars come in the same order as the table below.
 */
export function RankingChart({
  rows,
  onSelect,
}: {
  rows: RankRow[];
  onSelect?: (team: number) => void;
}) {
  const max = Math.max(1, ...rows.map(r => r.autoPts + r.telePts + r.endPts));

  return (
    <section
      className="rounded-lg border border-border bg-card p-3"
      aria-label="Expected points per match by phase"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-2 text-xs">
        <span className="font-semibold uppercase text-muted-foreground">
          Expected points per match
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

      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No ranked teams to chart.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <div className="flex items-end gap-2 pt-5" role="list">
            {rows.map(r => {
              const total = r.autoPts + r.telePts + r.endPts;
              const tip = `Team ${r.team}${r.name ? ` ${r.name}` : ''}: ${PHASES.map(
                p => `${p.label} ${one(r[p.key])}`,
              ).join(', ')}. Total ${one(total)} points per match.`;
              return (
                <div
                  key={r.team}
                  role="listitem"
                  title={tip}
                  aria-label={tip}
                  className="flex w-9 shrink-0 flex-col items-center"
                >
                  <span className="text-[10px] tabular-nums text-muted-foreground">
                    {one(total)}
                  </span>
                  <div
                    className="flex w-7 flex-col-reverse overflow-hidden rounded-t-sm"
                    style={{
                      height: CHART_HEIGHT,
                      justifyContent: 'flex-start',
                    }}
                  >
                    {/* Auto sits at the bottom, then Teleop, then End game on top. */}
                    {PHASES.map(p => (
                      <div
                        key={p.key}
                        style={{
                          height: `${(r[p.key] / max) * 100}%`,
                          backgroundColor: p.color,
                        }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelect?.(r.team)}
                    title={`Show each match of team ${r.team}`}
                    className="pt-1 text-[11px] font-semibold tabular-nums underline decoration-dotted underline-offset-2"
                  >
                    {r.team}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <p className="pt-2 text-xs text-muted-foreground">
        Points use the same values as the red against blue estimate. Auto is
        launches plus leave and auto park. Teleop is launches. End game is the
        end park. Hover or tap a bar for the numbers. Click a team number to see
        each of its matches.
      </p>
    </section>
  );
}
