import { useEffect, useState } from 'react';
import { loadPitPicture, loadPitView } from '../../store/pit';
import type { PitView } from '../../store/pit';
import { Button } from '../ui/button';

/** The pit answers that are about auto. Everything else stays in the Sheet. */
const AUTO_ANSWERS = ['Auto Leave', 'Auto Park', 'Auto Launches Claimed'];

type Pick = { which: 'path' | 'photo' | 'tiles'; n: number };

/**
 * Shown under a team's Auto numbers: what the team told the pit scout about its auto, the
 * auto paths the pit scout drew and the robot photos. Pictures load when tapped.
 */
export function PitAuto({ team }: { team: string }) {
  const [view, setView] = useState<PitView | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pick, setPick] = useState<Pick | null>(null);
  const [picture, setPicture] = useState('');
  const [pictureError, setPictureError] = useState('');

  const load = (force: boolean) => {
    let cancelled = false;
    setLoading(true);
    setError('');
    loadPitView(team, force)
      .then(v => {
        if (cancelled) return;
        setView(v);
        // Show the first path straight away, or the first photo if there are no paths.
        setPick(
          v.paths.length > 0
            ? { which: 'path', n: 1 }
            : v.photos > 0
              ? { which: 'photo', n: 1 }
              : null,
        );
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
    setPick(null);
    setPicture('');
    return load(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [team]);

  useEffect(() => {
    if (!view || !pick) {
      setPicture('');
      return;
    }
    let cancelled = false;
    setPicture('');
    setPictureError('');
    loadPitPicture(team, view.updatedAt, pick.which, pick.n)
      .then(url => {
        if (!cancelled) setPicture(url);
      })
      .catch((e: Error) => {
        if (!cancelled) setPictureError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [team, view, pick]);

  const answer = (label: string) =>
    view?.answers.find(a => a.label === label)?.value ?? '';

  const choose = (p: Pick) => (
    <Button
      key={`${p.which}${p.n}`}
      type="button"
      size="sm"
      variant={
        pick?.which === p.which && pick.n === p.n ? 'default' : 'outline'
      }
      className="h-8 px-2 text-xs"
      aria-pressed={pick?.which === p.which && pick.n === p.n}
      onClick={() => setPick(p)}
    >
      {p.which === 'path'
        ? `Path ${p.n}`
        : p.which === 'tiles'
          ? 'Shooting tiles'
          : `Photo ${p.n}`}
    </Button>
  );

  return (
    <div className="mt-2 rounded-lg border border-border bg-card p-2 text-left">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase text-muted-foreground">
          Pit scouting: auto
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

      {view?.found && (
        <>
          <p className="py-1 text-sm">
            {AUTO_ANSWERS.map(label => {
              const v = answer(label);
              return v ? (
                <span key={label} className="mr-3 inline-block">
                  {label.replace(' Claimed', '')}: <strong>{v}</strong>
                </span>
              ) : null;
            })}
          </p>

          {view.paths.length === 0 && view.photos === 0 && !view.tilesPicture && (
            <p className="py-1 text-sm text-muted-foreground">
              No auto paths or photos for this team.
            </p>
          )}

          {(view.paths.length > 0 || view.photos > 0 || view.tilesPicture) && (
            <div className="flex flex-wrap gap-1">
              {view.paths.map((_, i) => choose({ which: 'path', n: i + 1 }))}
              {view.tilesPicture && choose({ which: 'tiles', n: 1 })}
              {Array.from({ length: view.photos }, (_, i) =>
                choose({ which: 'photo', n: i + 1 }),
              )}
            </div>
          )}

          {pick?.which === 'path' && view.paths[pick.n - 1]?.label && (
            <p className="pt-1 text-sm font-semibold">
              {view.paths[pick.n - 1].label}
            </p>
          )}
          {pick && !picture && !pictureError && (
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
              alt={
                pick?.which === 'path'
                  ? `Auto path ${pick.n} for team ${team}`
                  : pick?.which === 'tiles'
                    ? `Shooting tiles for team ${team}`
                    : `Robot photo ${pick?.n} for team ${team}`
              }
              className="mt-1 w-full rounded-md border border-border"
            />
          )}
        </>
      )}
    </div>
  );
}
