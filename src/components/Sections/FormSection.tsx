import { useEffect, useMemo } from 'react';
import { getFieldValue, updateValue, useQRScoutState } from '../../store/store';
import { Section } from '../core/Section';
import { InputBase } from '../inputs/BaseInputProps';
import ConfigurableInput from '../inputs/ConfigurableInput';
import InputCard from '../inputs/InputCard';

interface SectionProps {
  name: string;
}

export default function FormSection(props: SectionProps) {
  const formData = useQRScoutState(state => state.formData);
  const section = useMemo(
    () => formData.sections.find(s => s.name === props.name),
    [formData, props.name],
  );
  const alliance = useQRScoutState(
    state => state.fieldValues.find(f => f.code === 'alliance')?.value,
  ) as string | undefined;
  // Inputs that only apply to one alliance are hidden until that alliance is chosen.
  const inputs = useMemo(
    () =>
      section?.fields.filter(
        f => !f.showWhenAlliance || f.showWhenAlliance === alliance,
      ),
    [section, alliance],
  );
  const hidden = useMemo(
    () =>
      section?.fields.filter(
        f => f.showWhenAlliance && f.showWhenAlliance !== alliance,
      ) ?? [],
    [section, alliance],
  );

  // A hidden input must not keep an old value (a tick left on for the other alliance).
  useEffect(() => {
    hidden.forEach(f => {
      if (getFieldValue(f.code) !== f.defaultValue) {
        updateValue(f.code, f.defaultValue);
      }
    });
  }, [hidden]);

  return (
    <Section title={props.name}>
      {inputs?.map((input: InputBase) => (
        <InputCard
          title={input.title}
          required={input.required}
          hasValue={
            getFieldValue(input.code) !== null &&
            getFieldValue(input.code) !== undefined &&
            getFieldValue(input.code) !== ''
          }
          description={input.description}
          image={input.image}
          key={`${props.name}_${input.title}`}
        >
          <ConfigurableInput
            section={props.name}
            code={input.code}
            type={input.type}
          />
        </InputCard>
      ))}
    </Section>
  );
}
