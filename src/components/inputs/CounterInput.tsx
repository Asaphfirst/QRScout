import { Button } from '@/components/ui/button';
import { useEvent } from '@/hooks';
import { inputSelector, updateValue, useQRScoutState } from '@/store/store';
import { Minus, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CounterInputData } from './BaseInputProps';
import { ConfigurableInputProps } from './ConfigurableInput';

export default function CounterInput(props: ConfigurableInputProps) {
  const data = useQRScoutState(
    inputSelector<CounterInputData>(props.section, props.code),
  );

  if (!data) {
    return <div>Invalid input</div>;
  }

  const [value, setValue] = useState(data.defaultValue);

  const resetState = useCallback(
    ({ force }: { force: boolean }) => {
      if (force) {
        setValue(data.defaultValue);
        return;
      }
      switch (data.formResetBehavior) {
        case 'reset':
          setValue(data.defaultValue);
          return;
        case 'increment':
          setValue(prev => (typeof prev === 'number' ? prev + data.step : 1));
          return;
        case 'preserve':
          return;
        default:
          return;
      }
    },
    [value],
  );

  useEvent('resetFields', resetState);

  const handleChange = useCallback(
    (increment: number) => {
      const newVal = value + increment;
      if (data.max !== undefined && newVal > data.max) {
        // Don't fire the event if the new value would be greater than the max
        return;
      }
      if (data.min !== undefined && newVal < data.min) {
        // Don't fire the event if the new value would be less than the min
        return;
      }
      setValue(newVal);
    },
    [data.max, data.min, value],
  );

  useEffect(() => {
    updateValue(props.code, value);
  }, [value]);

  return (
    <div className="flex flex-row items-center justify-between gap-1 p-2">
      <Button
        type="button"
        variant="outline"
        aria-label="Less"
        className="h-14 w-16 flex-none border-2 border-primary text-primary"
        onClick={() => handleChange(-(data.step || 1))}
      >
        <Minus className="size-7" />
      </Button>
      <h2 className="min-w-11 text-center text-[28px] font-semibold tabular-nums">
        {value}
      </h2>
      <Button
        type="button"
        variant="outline"
        aria-label="More"
        className="h-14 w-16 flex-none border-2 border-primary text-primary"
        onClick={() => handleChange(data.step || 1)}
      >
        <Plus className="size-7" />
      </Button>
      {data.bigStep ? (
        <Button
          type="button"
          variant="outline"
          aria-label={`More, ${data.bigStep} at a time`}
          className="h-14 w-16 flex-none border-2 border-primary text-xl font-semibold text-primary"
          onClick={() => handleChange(data.bigStep as number)}
        >
          +{data.bigStep}
        </Button>
      ) : null}
    </div>
  );
}
