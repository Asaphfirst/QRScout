import { reloadWithUpdate, useUpdateState } from '../store/update';
import { Button } from './ui/button';

/** Shown when a new version of the app has been downloaded. */
export function UpdateBanner() {
  const ready = useUpdateState(state => state.ready);
  if (!ready) return null;
  return (
    <div className="mx-4 mb-2 flex flex-col items-center gap-2 rounded-md bg-amber-400 p-3 text-black">
      <p className="font-bold">A new version is ready.</p>
      <p className="text-sm">
        Your saved matches stay on this phone. Finish the match you are on,
        then tap the button.
      </p>
      <Button type="button" onClick={reloadWithUpdate}>
        Tap to reload now
      </Button>
    </div>
  );
}
