import { QRModal } from '@/components/QR';
import { useMemo } from 'react';
import { useRecordsState } from '../../../store/records';
import { useQRScoutState } from '../../../store/store';
import { Section } from '../../core/Section';
import { ResetButton } from './ResetButton';

export function CommitAndResetSection() {
  const formData = useQRScoutState(state => state.formData);
  const fieldValues = useQRScoutState(state => state.fieldValues);
  const savedCount = useRecordsState(state => state.records.length);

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
      .some(f => f.value === undefined || f.value === '' || f.value === null);
  }, [formData, fieldValues]);

  return (
    <Section>
      <QRModal disabled={missingRequiredFields} />
      <ResetButton />
      <p className="w-full text-center text-sm text-muted-foreground">
        Matches saved on this phone: {savedCount}
      </p>
    </Section>
  );
}
