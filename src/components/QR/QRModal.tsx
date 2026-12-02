import { Copy, ImageDown, QrCode } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { useEffect, useRef, useState } from 'react';
import {
  buildRecord,
  findEarlier,
  saveRecord,
  SavedRecord,
} from '../../store/records';
import { useQRScoutState } from '../../store/store';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from '../ui/dialog';
import { PreviewText } from './PreviewText';

export interface QRModalProps {
  disabled?: boolean;
}

type Mode = 'saved' | 'failed' | 'duplicate';

const HOLD_MESSAGE =
  'Press and hold the QR picture, then choose Save to Photos (or Add to Photos).';

/**
 * Draws the QR code to a hidden canvas and shows it as a normal picture, so
 * that press and hold works on a phone. Also offers a Save to Photos button
 * that opens the phone's share sheet (a web page cannot save to Photos on
 * its own).
 */
function QrPicture({ text, fileName }: { text: string; fileName: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [dataUrl, setDataUrl] = useState('');
  const [message, setMessage] = useState('');

  const getCanvas = () => wrapRef.current?.querySelector('canvas') ?? null;

  useEffect(() => {
    setDataUrl(getCanvas()?.toDataURL('image/png') ?? '');
  }, [text]);

  async function saveToPhotos() {
    setMessage('');
    const canvas = getCanvas();
    if (!canvas) {
      setMessage(HOLD_MESSAGE);
      return;
    }
    const blob = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) {
      setMessage(HOLD_MESSAGE);
      return;
    }
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
      } catch (e) {
        // Closing the share sheet is not an error.
        if ((e as Error).name !== 'AbortError') setMessage(HOLD_MESSAGE);
      }
    } else {
      setMessage(HOLD_MESSAGE);
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div ref={wrapRef} className="bg-white p-2 rounded-md">
        <QRCodeCanvas
          value={text}
          size={512}
          includeMargin
          style={{ display: 'none' }}
        />
        {dataUrl && (
          <img
            src={dataUrl}
            alt="QR code"
            width={256}
            height={256}
            className="size-64"
          />
        )}
      </div>
      <Button variant="secondary" onClick={saveToPhotos}>
        <ImageDown className="size-4" /> Save QR to Photos
      </Button>
      {message && (
        <p className="text-sm text-center text-muted-foreground">{message}</p>
      )}
    </div>
  );
}

export function QRModal(props: QRModalProps) {
  const fieldValues = useQRScoutState(state => state.fieldValues);
  const formData = useQRScoutState(state => state.formData);

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('saved');
  const [record, setRecord] = useState<SavedRecord | null>(null);

  // Commit saves the record on the phone straight away, before the QR shows.
  // If the same match, team and scouter is already saved, it asks first.
  function onCommit() {
    const candidate = buildRecord(fieldValues, formData.delimiter, false);
    if (findEarlier(candidate)) {
      setRecord(null);
      setMode('duplicate');
    } else {
      save(candidate);
    }
    setOpen(true);
  }

  function save(candidate: SavedRecord) {
    const ok = saveRecord(candidate);
    setRecord(candidate);
    setMode(ok ? 'saved' : 'failed');
  }

  function replaceEarlier() {
    save(buildRecord(fieldValues, formData.delimiter, true));
  }

  const title = record
    ? `${record.values.teamNumber} - M${record.values.matchNumber}`.toUpperCase()
    : 'ALREADY SAVED';
  const fileName = record
    ? `qr_m${record.values.matchNumber}_team${record.values.teamNumber}_${record.values.scouter}.png`
    : 'qr.png';

  return (
    <>
      <Button disabled={props.disabled} onClick={onCommit}>
        <QrCode className="size-5" />
        Commit
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="h-[95%]">
          <DialogTitle className="text-3xl text-primary text-center font-rhr-ns tracking-wider ">
            {title}
          </DialogTitle>

          {mode === 'duplicate' && !record && (
            <div className="flex flex-col gap-4 overflow-y-auto">
              <p>
                This match, team and scouter is already saved on this phone. If
                you are fixing a mistake, replace the earlier record. If you
                pressed Commit by accident, go back.
              </p>
              <Button onClick={replaceEarlier}>Replace the earlier record</Button>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Do not save, go back
              </Button>
            </div>
          )}

          {record && (
            <div className="flex flex-col items-center gap-4 overflow-y-auto">
              {mode === 'failed' ? (
                <p className="rounded-md bg-red-600 p-3 text-center font-bold text-white">
                  NOT SAVED on this phone. Do not close this screen. Save the QR
                  to Photos or copy the data now.
                </p>
              ) : (
                <p className="rounded-md bg-green-700 p-2 text-center font-bold text-white">
                  Saved on this phone
                  {record.correction ? ' (replaces the earlier record)' : ''}
                </p>
              )}
              <QrPicture text={record.qrText} fileName={fileName} />
              <PreviewText data={record.qrText} />
            </div>
          )}

          {record && (
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => navigator.clipboard.writeText(record.qrText)}
              >
                <Copy className="size-4" /> Copy Data
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
