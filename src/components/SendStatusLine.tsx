import { useRecordsState } from '../store/records';
import { useSenderState } from '../store/send';
import { PasscodeBox } from './PasscodeBox';

/**
 * One match's sending state, shown on the QR screen right after Commit:
 * Sent, Waiting (with the reason), or a problem. Also shows the passcode box
 * when the phone still needs the passcode.
 */
export function SendStatusLine({ recordId }: { recordId: string }) {
  const record = useRecordsState(state =>
    state.records.find(r => r.recordId === recordId),
  );
  const needPasscode = useSenderState(state => state.needPasscode);
  if (!record || !record.status) return null;

  if (record.status === 'sent') {
    return (
      <p className="w-full rounded-md bg-green-700 p-2 text-center font-bold text-white">
        Sent to the Sheet
      </p>
    );
  }
  if (record.status === 'ignored') {
    return (
      <p className="w-full rounded-md bg-secondary p-2 text-center font-bold text-secondary-foreground">
        The Sheet already has this match. Close this screen and use Replace in
        the list if you meant to correct it.
      </p>
    );
  }
  if (record.status === 'rejected') {
    return (
      <p className="w-full rounded-md bg-destructive p-2 text-center font-bold text-destructive-foreground">
        Not accepted by the Sheet: {record.message}
      </p>
    );
  }
  // Waiting
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="w-full rounded-md bg-amber-400 p-2 text-center font-bold text-black">
        Waiting to send to the Sheet
        {record.message && !needPasscode ? `: ${record.message}` : ''}
      </p>
      {needPasscode && <PasscodeBox />}
    </div>
  );
}
