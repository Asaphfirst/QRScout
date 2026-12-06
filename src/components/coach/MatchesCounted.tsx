import { useCoachData } from '../../store/coachData';
import { useCoachState } from '../../store/stats';

/**
 * Which matches count in the numbers on the coach tabs: all of them, or only each team's last 3, 2
 * or 1 (by match number), optionally leaving out each team's best and/or worst match.
 */
export function MatchesCounted() {
  const last = useCoachState(s => s.window ?? 'all');
  const dropBest = useCoachState(s => !!s.dropBest);
  const dropWorst = useCoachState(s => !!s.dropWorst);
  const { filtered, needsScript } = useCoachData();

  return (
    <div className="flex flex-col gap-1 text-left">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <label className="flex items-center gap-2">
          <span className="font-semibold">Matches counted</span>
          <select
            value={last}
            onChange={e =>
              useCoachState.setState({
                window: e.target.value as 'all' | '3' | '2' | '1',
              })
            }
            className="h-8 rounded-md border border-input bg-background px-2"
            aria-label="Matches counted"
          >
            <option value="all">All matches</option>
            <option value="3">Last 3 matches</option>
            <option value="2">Last 2 matches</option>
            <option value="1">Last 1 match</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className="h-4 w-4"
            checked={dropBest}
            onChange={e => useCoachState.setState({ dropBest: e.target.checked })}
          />
          Ignore best match
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className="h-4 w-4"
            checked={dropWorst}
            onChange={e =>
              useCoachState.setState({ dropWorst: e.target.checked })
            }
          />
          Ignore worst match
        </label>
      </div>
      {filtered && (
        <p className="text-xs text-muted-foreground">
          {needsScript
            ? 'Needs the new script in the Sheet (paste the latest Code.gs and redeploy) before this can be worked out. Showing all matches for now.'
            : `${last === 'all' ? 'All scouted matches' : `Only the last ${last} scouted match${last === '1' ? '' : 'es'} of each team`} count${dropBest || dropWorst ? `, leaving out each team's ${[dropBest && 'best', dropWorst && 'worst'].filter(Boolean).join(' and ')} match (by points, never a team's only match)` : ''}, on every tab. Last means the highest match numbers (the order played in, not the order entered). Auto intake still covers all matches.`}
        </p>
      )}
    </div>
  );
}
