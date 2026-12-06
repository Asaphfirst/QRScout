import { useMemo } from 'react';
import {
  POINTS,
  POINTS_PER_LAUNCH,
  predict,
  TOO_CLOSE_SHARE,
} from '../../store/prediction';
import type { PickedTeam, SideEstimate } from '../../store/prediction';
import { useCoachData } from '../../store/coachData';
import { useCoachState } from '../../store/stats';

export const RED = '#B31217';
export const BLUE = '#002F67';

function Notes({ side, name }: { side: SideEstimate; name: string }) {
  const lines: string[] = [];
  if (side.noData.length > 0) {
    lines.push(
      `${name}: no data yet for team ${side.noData.join(' and ')}, so it adds nothing.`,
    );
  }
  if (side.thin.length > 0) {
    lines.push(
      `${name}: team ${side.thin.join(' and ')} has only one match of data.`,
    );
  }
  return (
    <>
      {lines.map(l => (
        <p key={l}>{l}</p>
      ))}
    </>
  );
}

/**
 * Red against blue, at the top of the coach page. Red is the left column of
 * team quadrants and blue is the right column. The maths is in
 * store/prediction.ts, and this is only the picture.
 */
export function PredictionBar() {
  const picks = useCoachState(s => s.picks);
  const { data } = useCoachData();

  const prediction = useMemo(() => {
    const pick = (i: number): PickedTeam => ({
      team: picks[i],
      stats: picks[i] ? data?.teams[picks[i]] : undefined,
    });
    // Reading order: 0 top left, 1 top right, 2 bottom left, 3 bottom right.
    return predict([pick(0), pick(2)], [pick(1), pick(3)]);
  }, [picks, data]);

  const { red, blue, verdict, redShare } = prediction;
  const redPercent = Math.round(redShare * 100);

  const headline =
    verdict === 'red'
      ? 'Red is favoured'
      : verdict === 'blue'
        ? 'Blue is favoured'
        : verdict === 'close'
          ? `Too close to call (within ${Math.round(TOO_CLOSE_SHARE * 100)}%)`
          : 'Pick at least one team with data on each side';

  const unevenSides = red.picked !== blue.picked && verdict !== 'none';

  return (
    <section
      className="rounded-xl border border-border bg-card px-3 py-2"
      aria-label="Estimate of which alliance should win"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">{headline}</h2>
        <span className="text-xs text-muted-foreground">
          Estimate only, from average points per match
        </span>
      </div>

      <div className="mt-1 flex items-center gap-3">
        <div className="w-28 text-left">
          <div className="text-xs font-semibold" style={{ color: RED }}>
            RED (left)
          </div>
          <div
            className="text-xl font-bold tabular-nums"
            style={{ color: RED }}
          >
            {red.counted > 0 ? red.points : '-'}
          </div>
        </div>

        <div
          className="flex h-7 flex-1 overflow-hidden rounded-md border border-border"
          role="img"
          aria-label={
            verdict === 'none'
              ? 'No estimate yet'
              : `Red ${red.points} points, blue ${blue.points} points`
          }
        >
          {verdict === 'none' ? (
            <div className="flex h-full w-full items-center justify-center bg-muted text-sm text-muted-foreground">
              No estimate yet
            </div>
          ) : (
            <>
              <div
                className="flex h-full items-center justify-start px-2 text-sm font-semibold text-white"
                style={{ width: `${redShare * 100}%`, backgroundColor: RED }}
              >
                {redPercent >= 12 ? `${redPercent}%` : ''}
              </div>
              <div
                className="flex h-full items-center justify-end px-2 text-sm font-semibold text-white"
                style={{
                  width: `${(1 - redShare) * 100}%`,
                  backgroundColor: BLUE,
                }}
              >
                {100 - redPercent >= 12 ? `${100 - redPercent}%` : ''}
              </div>
            </>
          )}
        </div>

        <div className="w-28 text-right">
          <div className="text-xs font-semibold" style={{ color: BLUE }}>
            BLUE (right)
          </div>
          <div
            className="text-xl font-bold tabular-nums"
            style={{ color: BLUE }}
          >
            {blue.counted > 0 ? blue.points : '-'}
          </div>
        </div>
      </div>

      <div className="mt-2 space-y-0.5 text-left text-xs text-muted-foreground">
        {unevenSides && (
          <p>
            Red has {red.picked} team{red.picked === 1 ? '' : 's'} picked and
            blue has {blue.picked}, so the totals are not like for like.
          </p>
        )}
        <Notes side={red} name="Red" />
        <Notes side={blue} name="Blue" />
      </div>

      <details className="mt-2 text-left text-xs text-muted-foreground">
        <summary className="cursor-pointer">How is this worked out?</summary>
        <p className="mt-1">
          Each team: average successful launches (Auto and Teleop together) x{' '}
          {POINTS_PER_LAUNCH} points, plus how often it left the wall x{' '}
          {POINTS.leave}, plus how often it parked in Auto x {POINTS.autoPark},
          plus how often it parked at the end x {POINTS.endPark}. An alliance
          adds up its teams.
        </p>
        <p className="mt-1">
          A HIVE TIP is worth {POINTS.hiveTip} points and{' '}
          {POINTS.launchesPerTip} successful launches tip a HIVE, so one
          successful launch counts as {POINTS_PER_LAUNCH} points. Left out:
          FLOWER and GARDEN points, defence, penalties, and how the alliances
          affect each other. Treat it as a rough guide.
        </p>
      </details>
    </section>
  );
}
