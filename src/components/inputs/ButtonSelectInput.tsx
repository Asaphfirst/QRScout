import { useEvent } from '@/hooks';
import { inputSelector, updateValue, useQRScoutState } from '@/store/store';
import { Check } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ButtonSelectInputData } from './BaseInputProps';
import { ConfigurableInputProps } from './ConfigurableInput';

/**
 * A row of big buttons, one of which is chosen (scouter, alliance, starting
 * position). The chosen button turns grey with a tick so it is easy to see.
 *
 * If the config gives `choicesByAlliance`, the buttons shown depend on the
 * value of the field with code `alliance`. When the alliance changes and the
 * chosen button is no longer on offer, the choice is cleared.
 */
export default function ButtonSelectInput(props: ConfigurableInputProps) {
  const data = useQRScoutState(
    inputSelector<ButtonSelectInputData>(props.section, props.code),
  );
  const alliance = useQRScoutState(
    state => state.fieldValues.find(f => f.code === 'alliance')?.value,
  ) as string | undefined;

  const [value, setValue] = useState<string>(data?.defaultValue ?? '');

  const choices: Record<string, string> | null = useMemo(() => {
    if (!data) return null;
    if (data.choicesByAlliance) {
      return alliance ? (data.choicesByAlliance[alliance] ?? null) : null;
    }
    return data.choices ?? null;
  }, [data, alliance]);

  useEffect(() => {
    updateValue(props.code, value);
  }, [value]);

  // The alliance changed: forget a choice that is no longer on offer.
  useEffect(() => {
    if (data?.choicesByAlliance && value && !(choices && value in choices)) {
      setValue('');
    }
  }, [choices]);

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

  if (!choices) {
    return (
      <div className="m-2 rounded-[10px] border-2 border-dashed border-border p-3 text-center text-sm text-muted-foreground">
        Pick the alliance colour first
      </div>
    );
  }

  return (
    <div
      className="grid gap-2 p-2"
      style={{ gridTemplateColumns: `repeat(${data.columns ?? 2}, 1fr)` }}
      role="group"
      aria-label={data.title}
    >
      {Object.keys(choices).map(key => {
        const on = value === key;
        const colour = data.choiceColours?.[key];
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            onClick={() => setValue(key)}
            style={
              on
                ? undefined
                : colour
                  ? { borderColor: colour, color: colour }
                  : undefined
            }
            className={`flex min-h-[52px] w-full items-center justify-center gap-1.5 rounded-[10px] border-2 px-1.5 py-1 text-[15px] font-medium ${
              on
                ? 'border-[#4A4A4A] bg-[#4A4A4A] text-white'
                : 'border-primary bg-card text-primary'
            }`}
          >
            {on && <Check className="size-[18px] stroke-[3.5]" aria-hidden />}
            {choices[key]}
          </button>
        );
      })}
    </div>
  );
}
