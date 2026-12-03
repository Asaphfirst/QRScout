import { useEvent } from '@/hooks';
import { inputSelector, updateValue, useQRScoutState } from '@/store/store';
import { useTeamsState } from '@/store/teams';
import { useCallback, useEffect, useState } from 'react';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { TeamSelectInputData } from './BaseInputProps';
import { ConfigurableInputProps } from './ConfigurableInput';

/**
 * Team dropdown. The teams come from the master Sheet's "List of teams" tab
 * (see store/teams.ts). The value saved in the record is just the number.
 *
 * If this phone has never downloaded the list, a typed box is shown instead so
 * a scout is never stuck. When the list is there, only listed teams can be
 * picked, so a typing mistake cannot get in.
 */
export default function TeamSelectInput(props: ConfigurableInputProps) {
  const data = useQRScoutState(
    inputSelector<TeamSelectInputData>(props.section, props.code),
  );
  const teams = useTeamsState(state => state.teams);
  const loadMessage = useTeamsState(state => state.message);

  const [value, setValue] = useState<string>(
    typeof data?.defaultValue === 'string' ? data.defaultValue : '',
  );

  useEffect(() => {
    updateValue(props.code, value);
  }, [value]);

  const resetState = useCallback(
    ({ force }: { force: boolean }) => {
      if (force || data?.formResetBehavior !== 'preserve') {
        setValue(data?.defaultValue ?? '');
      }
    },
    [data?.defaultValue, data?.formResetBehavior],
  );

  useEvent('resetFields', resetState);

  if (!data) {
    return <div>Invalid input</div>;
  }

  if (teams.length === 0) {
    return (
      <div className="flex flex-col gap-1 p-1">
        <Input
          type="number"
          inputMode="numeric"
          min={1}
          max={99999}
          placeholder="Type the team number"
          value={value}
          id={data.title}
          onChange={e => setValue(e.currentTarget.value)}
        />
        <p className="text-xs text-muted-foreground">
          The list of teams has not loaded on this phone yet, so type the
          number.
          {loadMessage ? ` (${loadMessage})` : ''}
        </p>
      </div>
    );
  }

  return (
    <Select name={data.title} onValueChange={setValue} value={value}>
      <SelectTrigger>
        <SelectValue placeholder="Choose a team" />
      </SelectTrigger>
      <SelectContent>
        {teams.map(t => (
          <SelectItem key={t.number} value={String(t.number)}>
            {t.name ? `${t.number}  ${t.name}` : String(t.number)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
