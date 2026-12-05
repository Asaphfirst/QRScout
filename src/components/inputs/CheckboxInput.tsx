import { useEvent } from '@/hooks';
import { inputSelector, updateValue, useQRScoutState } from '@/store/store';
import { Check } from 'lucide-react';
import React, { useEffect } from 'react';
import { BooleanInputData } from './BaseInputProps';
import { ConfigurableInputProps } from './ConfigurableInput';

/**
 * A big tick button. Off: outlined box. On: grey with a white tick, so the
 * scout can see the choice was recorded.
 */
export default function CheckboxInput(props: ConfigurableInputProps) {
  const data = useQRScoutState(
    inputSelector<BooleanInputData>(props.section, props.code),
  );

  if (!data) {
    return <div>Invalid input</div>;
  }

  const [checked, setChecked] = React.useState(data.defaultValue);

  const resetState = React.useCallback(
    ({ force }: { force: boolean }) => {
      if (force) {
        setChecked(data.defaultValue);
        return;
      }
      if (data.formResetBehavior === 'preserve') {
        return;
      }
      setChecked(data.defaultValue);
    },
    [data.defaultValue],
  );

  useEvent('resetFields', resetState);

  useEffect(() => {
    updateValue(props.code, checked);
  }, [checked]);

  // Beside a counter: a short button with the same off and on look.
  if (props.compact) {
    return (
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={data.title}
        onClick={() => setChecked(!checked)}
        className={`flex h-14 flex-none items-center gap-2 rounded-[10px] border-2 px-2.5 text-[15px] font-medium ${
          checked
            ? 'border-[#4A4A4A] bg-[#4A4A4A] text-white'
            : 'border-primary bg-card text-primary'
        }`}
      >
        <span className="flex size-[22px] flex-none items-center justify-center rounded-[5px] border-2 border-current">
          {checked && <Check className="size-[18px] stroke-[3.5]" aria-hidden />}
        </span>
        Tried
      </button>
    );
  }

  return (
    <div className="p-2">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        id={data.title}
        onClick={() => setChecked(!checked)}
        className={`flex min-h-[56px] w-full items-center gap-3 rounded-[10px] border-2 px-3 text-left text-[15px] font-medium ${
          checked
            ? 'border-[#4A4A4A] bg-[#4A4A4A] text-white'
            : 'border-primary bg-card text-primary'
        }`}
      >
        <span className="flex size-[22px] flex-none items-center justify-center rounded-[5px] border-2 border-current">
          {checked && <Check className="size-[18px] stroke-[3.5]" aria-hidden />}
        </span>
        {checked ? 'Yes' : 'No'}
      </button>
    </div>
  );
}
