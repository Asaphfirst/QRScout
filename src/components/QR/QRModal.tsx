import { Copy, ImageDown, QrCode } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { useEffect, useRef, useState } from 'react';
import {
  buildRecord,
  findEarlier,
  recordCaption,
  recordFileName,
  saveRecord,
  SavedRecord,
  useRecordsState,
} from '../../store/records';
import { runQueue } from '../../store/send';
import { resetFields, useQRScoutState } from '../../store/store';
import { SendStatusLine } from '../SendStatusLine';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '../ui/dialog';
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
export function QrPicture({
  text,
  caption,
  fileName,
}: {
  text: string;
  caption: string;
  fileName: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  // The finished picture: caption (match and team) above the QR code.
  const finishedRef = useRef<HTMLCanvasElement | null>(null);
  const [dataUrl, setDataUrl] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const qr = wrapRef.current?.querySelector('canvas');
    if (!qr) return;
    const headerHeight = 96;
    const finished = document.createElement('canvas');
    finished.width = qr.width;
    finished.height = qr.height + headerHeight;
    const ctx = finished.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, finished.width, finished.height);
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Shrink the text until it fits, so long numbers never get cut off.
    let size = 44;
    ctx.font = `bold ${size}px Arial, Helvetica, sans-serif`;
    while (ctx.measureText(caption).width > finished.width - 40 && size > 16) {
      size -= 2;
      ctx.font = `bold ${size}px Arial, Helvetica, sans-serif`;
    }
    ctx.fillText(caption, finished.width / 2, headerHeight / 2);
    ctx.drawImage(qr, 0, headerHeight);
    finishedRef.current = finished;
    setDataUrl(finished.toDataURL('image/png'));
  }, [text, caption]);

  async function saveToPhotos() {
    setMessage('');
    const canvas = finishedRef.current;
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
            alt={`QR code, ${caption}`}
            className="w-64 h-auto"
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

  // The form clears by itself once the Sheet confirms the match, but only if
  // it has not been touched since Commit (so the next match is never wiped).
  // formAtCommit is the form as it was at Commit. watchId is the match we are
  // waiting to hear back about. cleared says the form was cleared.
  const [watchId, setWatchId] = useState<string | null>(null);
  const [cleared, setCleared] = useState(false);
  const formAtCommit = useRef('');
  const watchedStatus = useRecordsState(
    state => state.records.find(r => r.recordId === watchId)?.status,
  );
  useEffect(() => {
    if (!watchId) return;
    if (watchedStatus === 'sent') {
      if (JSON.stringify(fieldValues) === formAtCommit.current) {
        resetFields();
        setCleared(true);
      }
      setWatchId(null);
    } else if (watchedStatus === 'ignored' || watchedStatus === 'rejected') {
      // The Sheet said no. Keep the form and the message so the scout decides.
      setWatchId(null);
    }
  }, [watchId, watchedStatus, fieldValues]);

  function clearAnyway() {
    resetFields();
    setCleared(true);
    setWatchId(null);
  }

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
    setCleared(false);
    formAtCommit.current = JSON.stringify(fieldValues);
    setWatchId(ok ? candidate.recordId : null);
    setMode(ok ? 'saved' : 'failed');
    // Saved first, then sent in the background. If there is no internet the
    // record just waits and the sender tries again later.
    if (ok) void runQueue();
  }

  function replaceEarlier() {
    save(buildRecord(fieldValues, formData.delimiter, true));
  }

  const title = record
    ? `${record.values.teamNumber} - M${record.values.matchNumber}`.toUpperCase()
    : 'ALREADY SAVED';
  const fileName = record ? recordFileName(record) : 'qr.png';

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
              <Button onClick={replaceEarlier}>
                Replace the earlier record
              </Button>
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
              <SendStatusLine recordId={record.recordId} />
              {cleared ? (
                <p className="w-full rounded-md bg-secondary p-2 text-center font-bold text-secondary-foreground">
                  Form cleared for the next match.
                </p>
              ) : (
                mode === 'saved' &&
                watchedStatus === 'waiting' && (
                  <div className="flex w-full flex-col gap-2">
                    <p className="w-full rounded-md bg-amber-400 p-2 text-center text-lg font-bold text-black">
                      NOT SENT YET. The form stays filled until the Sheet
                      confirms.
                    </p>
                    <Button variant="outline" onClick={clearAnyway}>
                      Clear anyway, it is saved on this phone and will send when
                      internet is back
                    </Button>
                  </div>
                )
              )}
              <QrPicture
                text={record.qrText}
                caption={recordCaption(record)}
                fileName={fileName}
              />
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
