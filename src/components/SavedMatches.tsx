import { Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  recordCaption,
  recordFileName,
  SavedRecord,
  useRecordsState,
} from '../store/records';
import {
  replaceInSheet,
  runQueue,
  savePasscode,
  startSender,
  useSenderState,
} from '../store/send';
import { QrPicture } from './QR/QRModal';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogFooter, DialogTitle } from './ui/dialog';

const STATUS_LABEL: Record<string, string> = {
  waiting: 'Waiting',
  sent: 'Sent',
  rejected: 'Not accepted',
  ignored: 'Already in the Sheet',
  none: 'Saved before sending existed',
};

const STATUS_STYLE: Record<string, string> = {
  waiting: 'bg-amber-400 text-black',
  sent: 'bg-green-700 text-white',
  rejected: 'bg-destructive text-destructive-foreground',
  ignored: 'bg-secondary text-secondary-foreground',
  none: 'bg-muted text-muted-foreground',
};

function PasscodeBox() {
  const [value, setValue] = useState('');
  const message = useSenderState(state => state.passcodeMessage);
  // Not a <form>: this box sits inside the app's own form, and a form inside
  // a form is not allowed. A native submit reloaded the page.
  const submit = () => {
    if (value.trim()) {
      savePasscode(value);
      setValue('');
    }
  };
  return (
    <div className="flex flex-col gap-2 rounded-md border border-input bg-secondary p-2">
      <p className="text-sm">
        {message ||
          'Enter the scouting passcode so matches can be sent. You only need to do this once on this phone.'}
      </p>
      <input
        type="password"
        autoComplete="off"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        }}
        className="w-full rounded-md border border-input bg-background px-3 py-2"
        aria-label="Scouting passcode"
      />
      <Button type="button" disabled={!value.trim()} onClick={submit}>
        Save passcode
      </Button>
    </div>
  );
}

function Row({
  record,
  onOpen,
}: {
  record: SavedRecord;
  onOpen: () => void;
}) {
  const key = record.status ?? 'none';
  const [replaced, setReplaced] = useState(false);
  return (
    <li className="rounded-md border border-border bg-card">
      <button
        type="button"
        className="flex w-full flex-col gap-1 p-2 text-left"
        onClick={onOpen}
      >
        <span className="font-semibold">
          Match {record.values.matchNumber}, team {record.values.teamNumber},{' '}
          {record.values.scouter}
          {record.correction ? ' (correction)' : ''}
        </span>
        <span className="flex flex-wrap items-center gap-2 text-sm">
          <span className={`rounded px-2 py-0.5 font-bold ${STATUS_STYLE[key]}`}>
            {STATUS_LABEL[key]}
          </span>
          {record.message && (
            <span className="break-words text-muted-foreground">
              {record.message}
            </span>
          )}
        </span>
      </button>
      {record.status === 'ignored' && !replaced && (
        <div className="p-2 pt-0">
          <Button
            variant="secondary"
            className="h-auto w-full whitespace-normal py-2"
            onClick={() => {
              if (replaceInSheet(record)) setReplaced(true);
            }}
          >
            Replace the Sheet record
          </Button>
        </div>
      )}
      {replaced && (
        <p className="p-2 pt-0 text-sm text-muted-foreground">
          A correction was saved and is being sent.
        </p>
      )}
    </li>
  );
}

export function SavedMatches() {
  const records = useRecordsState(state => state.records);
  const needPasscode = useSenderState(state => state.needPasscode);
  const sending = useSenderState(state => state.sending);
  const [openId, setOpenId] = useState<string | null>(null);

  // Start the background sending once, when the app opens.
  useEffect(() => {
    startSender();
  }, []);

  const waiting = records.filter(r => r.status === 'waiting').length;
  const opened = records.find(r => r.recordId === openId) ?? null;
  // Newest first.
  const rows = [...records].reverse();

  return (
    <div className="flex w-full flex-col gap-2">
      <p className="w-full text-center text-sm text-muted-foreground">
        Matches saved on this phone: {records.length}
        {waiting > 0 ? `. Waiting to send: ${waiting}` : ''}
      </p>

      {needPasscode && waiting > 0 && <PasscodeBox />}

      {waiting > 0 && !needPasscode && (
        <Button
          variant="secondary"
          disabled={sending}
          onClick={() => void runQueue()}
        >
          {sending ? 'Sending...' : 'Send now'}
        </Button>
      )}

      {rows.length > 0 && (
        <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto overflow-x-hidden">
          {rows.map(r => (
            <Row
              key={r.recordId}
              record={r}
              onOpen={() => setOpenId(r.recordId)}
            />
          ))}
        </ul>
      )}

      <Dialog open={opened !== null} onOpenChange={o => !o && setOpenId(null)}>
        <DialogContent className="h-[95%]">
          {opened && (
            <>
              <DialogTitle className="text-3xl text-primary text-center font-rhr-ns tracking-wider">
                {`${opened.values.teamNumber} - M${opened.values.matchNumber}`}
              </DialogTitle>
              <div className="flex flex-col items-center gap-4 overflow-y-auto">
                <QrPicture
                  text={opened.qrText}
                  caption={recordCaption(opened)}
                  fileName={recordFileName(opened)}
                />
              </div>
              <DialogFooter>
                <Button
                  variant="ghost"
                  onClick={() => navigator.clipboard.writeText(opened.qrText)}
                >
                  <Copy className="size-4" /> Copy Data
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
