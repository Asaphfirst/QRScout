import { useEffect, useMemo, useState } from 'react';
import {
  refreshStats,
  startStats,
  useCoachState,
  useStatsState,
} from '../../store/stats';
import type { CoachView } from '../../store/stats';
import { useSenderState } from '../../store/send';
import { startTeams } from '../../store/teams';
import { Button } from '../ui/button';
import { DefencePage } from './DefencePage';
import { DrivetrainPage } from './DrivetrainPage';
import { MatchesCounted } from './MatchesCounted';
import { AllianceRankingPage } from './AllianceRankingPage';
import { AlliancePicker } from './AlliancePicker';
import { MatchPicker } from './MatchPicker';
import { PitPage } from './PitPage';
import { RankingPage } from './RankingPage';
import { PredictionBar } from './PredictionBar';
import { TeamQuadrant } from './TeamQuadrant';

const VIEWS: { id: CoachView; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'shooting', label: 'Shooting positions' },
  { id: 'auto', label: 'Auto' },
  { id: 'teleop', label: 'Teleop and End game' },
  { id: 'comments', label: 'Comments' },
  { id: 'fouls', label: 'Fouls' },
  { id: 'pit', label: 'Pit scouting' },
  { id: 'drivetrain', label: 'Drivetrains' },
  { id: 'defence', label: 'Defence' },
  { id: 'ranking', label: 'Ranking' },
  { id: 'alliances', label: 'Alliances' },
];

/** A time like 2026-12-05T01:02:03.000Z shown in this computer's time. */
function localTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-AU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/** Says how up to date the numbers are, so the coach knows how far to trust them. */
function DataStatus() {
  const data = useStatsState(s => s.data);
  const loadedAt = useStatsState(s => s.loadedAt);
  const message = useStatsState(s => s.message);
  const loading = useStatsState(s => s.loading);
  const includePractice = useCoachState(s => s.includePractice);
  const [now, setNow] = useState(() => Date.now());

  // Re-check the age every 10 seconds so "old" appears without a reload.
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 10_000);
    return () => window.clearInterval(id);
  }, []);

  const ageMinutes = loadedAt
    ? Math.floor((now - new Date(loadedAt).getTime()) / 60_000)
    : null;
  const old = ageMinutes !== null && ageMinutes >= 3;

  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border px-3 py-1 text-left text-sm ${
        old || message
          ? 'border-amber-500 bg-amber-100 text-black'
          : 'border-border bg-secondary'
      }`}
      role="status"
    >
      {data ? (
        data.latest ? (
          <span>
            <strong>Latest match with data: {data.highestMatch}.</strong> Last
            record received {data.latest.receivedAt} (match{' '}
            {data.latest.match}, team {data.latest.team})
          </span>
        ) : (
          <span>
            <strong>No matches in the Sheet yet.</strong>
          </span>
        )
      ) : (
        <span>No stats loaded yet.</span>
      )}
      {data && data.latest && (
        <span>
          Records in the Sheet: {data.rows}
        </span>
      )}
      {loadedAt && (
        <span>
          Loaded at {localTime(loadedAt)}
          {ageMinutes !== null && ageMinutes >= 1
            ? ` (${ageMinutes} minute${ageMinutes === 1 ? '' : 's'} ago)`
            : ''}
        </span>
      )}
      {message && <span className="font-semibold">{message}</span>}
      <label className="ml-auto flex cursor-pointer items-center gap-2 font-semibold">
        <input
          type="checkbox"
          className="h-4 w-4"
          checked={includePractice}
          onChange={e => {
            useCoachState.setState({ includePractice: e.target.checked });
            void refreshStats(true);
          }}
        />
        Include practice matches
      </label>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={loading}
        onClick={() => void refreshStats()}
      >
        {loading ? 'Loading...' : 'Refresh now'}
      </Button>
    </div>
  );
}

/** The coach page: four teams side by side, with tabs to swap what is shown. */
export function CoachPage() {
  const view = useCoachState(s => s.view);
  const hasData = useStatsState(s => s.data !== null);
  const needPasscode = useSenderState(s => s.needPasscode);

  useEffect(() => {
    startTeams();
    startStats();
  }, []);

  // The passcode box is at the top of the page. Once it is accepted, load now.
  useEffect(() => {
    if (!needPasscode) void refreshStats();
  }, [needPasscode]);

  const tabs = useMemo(
    () =>
      VIEWS.map(v => (
        <Button
          key={v.id}
          type="button"
          variant={view === v.id ? 'default' : 'outline'}
          aria-pressed={view === v.id}
          onClick={() => useCoachState.setState({ view: v.id })}
        >
          {v.label}
        </Button>
      )),
    [view],
  );

  return (
    <div className="mx-auto flex w-full max-w-none flex-col gap-2 px-3 py-1 text-left">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-rhr text-3xl text-primary">Coach view</h1>
        <div className="flex flex-wrap gap-2">{tabs}</div>
        <Button
          type="button"
          variant="ghost"
          className="ml-auto"
          onClick={() => {
            window.location.hash = '';
          }}
        >
          Back to the scouting form
        </Button>
      </div>
      <DataStatus />
      {view !== 'pit' && view !== 'drivetrain' && view !== 'defence' && (
        <MatchesCounted />
      )}
      {view === 'all' && <MatchPicker />}
      {view === 'all' && <AlliancePicker />}
      {!hasData && (
        <p className="text-sm text-muted-foreground">
          The numbers appear here once they load. If nothing happens, check the
          passcode box at the top of the page.
        </p>
      )}
      {view === 'pit' ? (
        <PitPage />
      ) : view === 'drivetrain' ? (
        <DrivetrainPage />
      ) : view === 'defence' ? (
        <DefencePage />
      ) : view === 'alliances' ? (
        <AllianceRankingPage />
      ) : view === 'ranking' ? (
        <RankingPage />
      ) : (
        <>
          {view !== 'shooting' && view !== 'comments' && <PredictionBar />}
          {/* Reading order: top left, top right, bottom left, bottom right. Left is red, right is blue. */}
          <div
            className={`grid grid-cols-1 gap-2 md:grid-cols-2 ${
              view === 'shooting' ? 'lg:grid-cols-4' : ''
            }`}
          >
            {[0, 1, 2, 3].map(i => (
              // In the one-row Shooting layout, red (0 and 2) goes left and blue (1 and 3) right.
              <div
                key={i}
                className={
                  view === 'shooting'
                    ? ['lg:order-1', 'lg:order-3', 'lg:order-2', 'lg:order-4'][i]
                    : ''
                }
              >
                <TeamQuadrant index={i} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
