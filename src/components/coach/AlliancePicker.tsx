import { useMemo } from 'react';
import { ALLIANCES, allianceLabel } from '../../data/alliances';
import { orderPair } from '../../store/matchPick';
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
 * Picks one of the final alliances for the red side (left column) and one for the blue side
 * (right column) of the four team boxes, so two alliances can be compared. The better team of the
 * alliance goes on top. The boxes can still be changed by hand, and then the list shows as not
 * picked, because the boxes no longer match it.
 */
export function AlliancePicker() {
  const { data } = useCoachData();
  const teams = useTeamsState(s => s.teams);
  const picks = useCoachState(s => s.picks);
  const names = useMemo(
    () => new Map(teams.map(t => [t.number, t.name])),
    [teams],
  );

  // Which alliance, if any, the two boxes of a column hold right now (either way round).
  const current = (top: number, bottom: number): string => {
    const a = ALLIANCES.find(al => {
      const nums = al.teams.map(t => String(t.number));
      return (
        nums.includes(picks[top]) &&
        nums.includes(picks[bottom]) &&
        picks[top] !== picks[bottom]
      );
    });
    return a ? String(a.seed) : '';
  };

  const place = (side: 'red' | 'blue') => (value: string) => {
    const al = ALLIANCES.find(a => String(a.seed) === value);
    if (!al) return;
    const [first, second] = orderPair(
      [al.teams[0].number, al.teams[1].number],
      data,
      names,
    );
    const next = [...picks] as typeof picks;
    // Red is the left column (boxes 0 and 2), blue the right (1 and 3).
    const [top, bottom] = side === 'red' ? [0, 2] : [1, 3];
    next[top] = String(first);
    next[bottom] = String(second);
    useCoachState.setState({ picks: next });
  };

  const list = (side: 'red' | 'blue') => {
    const [top, bottom] = side === 'red' ? [0, 2] : [1, 3];
    return (
      <div className="flex min-w-0 flex-1 basis-72 flex-col gap-1">
        <label
          className={`text-sm font-semibold ${side === 'red' ? 'text-red-700' : 'text-blue-900'}`}
          htmlFor={`alliance-${side}`}
        >
          {side === 'red' ? 'Red alliance (left)' : 'Blue alliance (right)'}
        </label>
        <Select value={current(top, bottom)} onValueChange={place(side)}>
          <SelectTrigger
            id={`alliance-${side}`}
            className="h-8"
            aria-label={`${side} alliance`}
          >
            <SelectValue placeholder="Pick an alliance" />
          </SelectTrigger>
          <SelectContent>
            {ALLIANCES.map(a => (
              <SelectItem key={a.seed} value={String(a.seed)}>
                {allianceLabel(a)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  };

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-2 text-left">
      {list('red')}
      {list('blue')}
    </div>
  );
}
