import { QRModal } from '@/components/QR';
import { useMemo } from 'react';
import { SavedMatches } from '../../SavedMatches';
import { useQRScoutState } from '../../../store/store';
import { Section } from '../../core/Section';
import { ResetButton } from './ResetButton';

/**
 * Checks that must pass before Commit works (Asaph's rule, defaults confirmed
 * 2026-12-03, Teleop rule corrected by Asaph the same day): in Auto, Missed
 * cannot be more than Launched. In Teleop, Missed plus Missed because of
 * defence cannot be more than Launched.
 */
function numberFor(
  fieldValues: { code: string; value: unknown }[],
  code: string,
): number {
  const v = fieldValues.find(f => f.code === code)?.value;
  return typeof v === 'number' ? v : Number(v) || 0;
}

function countProblems(
  fieldValues: { code: string; value: unknown }[],
): string[] {
  const n = (code: string) => numberFor(fieldValues, code);
  const problems: string[] = [];
  if (n('autoMissed') > n('autoLaunched')) {
    problems.push(
      'In Auto, Missed is more than Launched. Launched counts every launch.',
    );
  }
  // In Teleop the two missed counts are separate (Missed is for any reason
  // other than defence), so together they can reach Launched but not pass it.
  if (n('teleMissed') + n('teleMissedDefence') > n('teleLaunched')) {
    problems.push(
      'In Teleop, Missed plus Missed because of defence is more than Launched. Launched counts every launch.',
    );
  }
  return problems;
}

export function CommitAndResetSection() {
  const formData = useQRScoutState(state => state.formData);
  const fieldValues = useQRScoutState(state => state.fieldValues);

  const requiredFields = useMemo(() => {
    return formData.sections
      .map(s => s.fields)
      .flat()
      .filter(f => f.required)
      .map(f => f.code);
  }, [formData]);

  const missingRequiredFields = useMemo(() => {
    return fieldValues
      .filter(f => requiredFields.includes(f.code))
      .some(
        f =>
          f.value === undefined ||
          f.value === '' ||
          f.value === null ||
          (typeof f.value === 'string' && f.value.trim() === ''),
      );
  }, [formData, fieldValues]);

  const problems = useMemo(() => countProblems(fieldValues), [fieldValues]);

  return (
    <Section>
      {problems.length > 0 && (
        <div
          role="alert"
          className="rounded-md border-2 border-destructive p-2 text-left text-sm text-destructive"
        >
          {problems.map(p => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )}
      <QRModal disabled={missingRequiredFields || problems.length > 0} />
      <ResetButton />
      <SavedMatches />
    </Section>
  );
}
