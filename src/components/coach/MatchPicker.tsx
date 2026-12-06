import { useEffect, useMemo, useState } from 'react';
import { SCHEDULE, SCHEDULE_NOTE } from '../../data/schedule';
import { pickableMatches, picksForMatch, scoutedCount } from '../../store/matchPick';
import { useCoachData } from '../../store/coachData';
import { useCoachState } from '../../store/stats';
import { useTeamsState } from '../../store/teams';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

/**
 * Picks one of our teams' matches from the official schedule and fills the four team boxes:
 * red on the left, blue on the right, the better team of each alliance on top. The four boxes can
 * still be changed by hand afterwards. If they are, the match shows as not picked, because the
 * boxes no longer match it.
 */
export function MatchPicker() {
  const { data } = useCoachData();
  const teams = useTeamsState(s => s.teams);
  const picks = useCoachState(s => s.picks);
  const hideFouls = useCoachState(s => !!s.hideFouls);
  const [match, setMatch] = useState('');
  const [applied, setApplied] = useState<string[] | null>(null);

  const names = useMemo(
    () => new Map(teams.map(t => [t.number, t.name])),
    [teams],
  );
  const options = useMemo(() => pickableMatches(), []);

  const place = (value: string) => {
    const m = SCHEDULE.find(s => String(s.match) === value);
    if (!m) return;
    const next = picksForMatch(m, data, names);
    setMatch(value);
    setApplied(next);
    useCoachState.setState({ picks: next });
  };

  // Stats that arrive (or change) after a match was picked can change who is better. Re-order,
  // but only while the boxes are still the ones the match filled in.
  useEffect(() => {
    const m = SCHEDULE.find(s => String(s.match) === match);
    if (!m || !applied) return;
    if (picks.join(',') !== applied.join(',')) return;
    const next = picksForMatch(m, data, names);
    if (next.join(',') !== applied.join(',')) {
      setApplied(next);
      useCoachState.setState({ picks: next });
    }
  }, [data]);

  const stillPicked = applied !== null && picks.join(',') === applied.join(',');

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-left">
      <label className="text-sm font-semibold" htmlFor="match-picker">
        Pick a match
      </label>
      <div className="w-full max-w-sm">
        <Select value={stillPicked ? match : ''} onValueChange={place}>
          <SelectTrigger
            id="match-picker"
            className="h-8"
            aria-label="Pick a match"
          >
            <SelectValue placeholder="Kids, Pride, Bees or Rice matches" />
          </SelectTrigger>
          <SelectContent>
            {options.map(o => {
              const n = scoutedCount(o.match, data);
              const full = n === 4;
              return (
                <SelectItem
                  key={o.match.match}
                  value={String(o.match.match)}
                  className={
                    full ? 'bg-green-100 font-medium text-green-900' : undefined
                  }
                >
                  {`Match ${o.match.match} (${o.match.time}): ${o.ours.join(', ')}`}
                  {n !== null && n > 0 && !full ? ` (${n} of 4 scouted)` : ''}
                  {full ? ' (scouted)' : ''}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>
      <span className="text-xs text-muted-foreground">
        Red on the left, blue on the right, the better team of each alliance on
        top (expected points per match). Green means all four robots are
        scouted. You can still change any team by hand.{' '}
        {SCHEDULE_NOTE}.
      </span>
      <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          className="h-4 w-4"
          checked={!hideFouls}
          onChange={e =>
            useCoachState.setState({ hideFouls: !e.target.checked })
          }
        />
        Show fouls
      </label>
    </div>
  );
}
