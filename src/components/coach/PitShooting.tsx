import { useEffect, useState } from 'react';
import { loadPitPicture, loadPitView } from '../../store/pit';
import type { PitView } from '../../store/pit';
import { Button } from '../ui/button';

/**
 * Shown in a team's box on the Shooting tab: the field with the tiles the pit scout marked
 * (yellow for where the team shoots from, orange for the one it prefers). The picture loads
 * by itself, because it is the whole point of the tab.
 */
export function PitShooting({ team }: { team: string }) {
  const [view, setView] = useState<PitView | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [picture, setPicture] = useState('');
  const [pictureError, setPictureError] = useState('');

  const load = (force: boolean) => {
    let cancelled = false;
    setLoading(true);
    setError('');
    loadPitView(team, force)
      .then(v => {
        if (!cancelled) setView(v);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  };

  useEffect(() => {
    setView(null);
    setPicture('');
    return load(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [team]);

  useEffect(() => {
    if (!view?.tilesPicture) {
      setPicture('');
      return;
    }
    let cancelled = false;
    setPicture('');
    setPictureError('');
    loadPitPicture(team, view.updatedAt, 'tiles', 1)
      .then(url => {
        if (!cancelled) setPicture(url);
      })
      .catch((e: Error) => {
        if (!cancelled) setPictureError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [team, view]);

  return (
    <div className="rounded-lg border border-border bg-card p-2 text-left">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase text-muted-foreground">
          Pit scouting: shooting positions
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-xs"
          disabled={loading}
          onClick={() => load(true)}
        >
          {loading ? 'Loading...' : 'Reload'}
        </Button>
      </div>

      {error && <p className="py-1 text-sm text-destructive">{error}</p>}
      {!error && loading && !view && (
        <p className="py-1 text-sm text-muted-foreground">
          Loading the pit scouting...
        </p>
      )}
      {view && !view.found && (
        <p className="py-1 text-sm text-muted-foreground">
          No pit record for this team yet.
        </p>
      )}
      {view?.found && !view.tilesPicture && (
        <p className="py-1 text-sm text-muted-foreground">
          No shooting positions were marked for this team.
        </p>
      )}
      {view?.found && view.tilesPicture && (
        <>
          <p className="py-1 text-sm">
            Shoots from: <strong>{view.tiles.join(', ')}</strong>
            {view.preferredTile && (
              <>
                . Prefers:{' '}
                <strong style={{ color: '#c2410c' }}>{view.preferredTile}</strong>{' '}
                (orange)
              </>
            )}
          </p>
          {!picture && !pictureError && (
            <p className="py-2 text-sm text-muted-foreground">
              Loading the picture...
            </p>
          )}
          {pictureError && (
            <p className="py-1 text-sm text-destructive">{pictureError}</p>
          )}
          {picture && (
            <img
              src={picture}
              alt={`Shooting tiles for team ${team}`}
              className="mx-auto mt-1 max-h-[calc(100vh-22rem)] w-auto max-w-full rounded-md border border-border object-contain"
            />
          )}
        </>
      )}
    </div>
  );
}
