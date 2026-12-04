import { loadPitView } from './pit';

/**
 * The coach page's Drivetrains tab (read only).
 *
 * It uses the Sheet script exactly as it is: the pit view answers (action 'pitView') of every team
 * that has a pit record. Nothing is written anywhere and the script is not changed. Each team is
 * put in a group by its drivetrain (Swerve, Mecanum, Tank, anything else) and the groups are
 * ordered by how fast the drivetrain is: the lower the ratio, the faster (1:1 is faster than
 * 19:1). Teams with no readable ratio go last.
 */

export type DriveGroup = 'Swerve' | 'Mecanum' | 'Tank' | 'Other';

export const DRIVE_GROUPS: DriveGroup[] = ['Swerve', 'Mecanum', 'Tank', 'Other'];

export interface DriveRow {
  team: number;
  group: DriveGroup;
  /** The ratio as the pit scout typed it, or empty. */
  ratioText: string;
  /** True when the Sheet had turned the typed ratio into a time and it was rebuilt from that. */
  converted: boolean;
  /** The ratio as one number for sorting (19:1 is 19, 1:1 is 1), or null if it cannot be read. */
  ratio: number | null;
  motors: number | null;
  /** What the scout wrote for an Other drivetrain. */
  other: string;
}

/**
 * Turns "19:1", "19 : 1", "19/1", "19 to 1", "1:1" or just "19" into one number: the first
 * figure divided by the second. A lower number is a faster drivetrain.
 */
export function parseRatio(text: string): number | null {
  const t = text.trim().toLowerCase();
  const pair = t.match(
    /^(\d+(?:\.\d+)?)\s*(?::|\/|to|x)\s*(\d+(?:\.\d+)?)(?![\d.]|:\d)/,
  );
  if (pair) {
    const a = Number(pair[1]);
    const b = Number(pair[2]);
    return b > 0 ? a / b : null;
  }
  const single = t.match(/^(\d+(?:\.\d+)?)$/);
  return single ? Number(single[1]) : null;
}

/**
 * Google Sheets turns a typed ratio that looks like a time (5:1, 19:1, 13:2:1) into a time of
 * day, and the Sheet script passes it on as text like "Sat Dec 30 1899 05:01:00 GMT+1000 (...)".
 * This turns that text back into hours:minutes (and seconds when there are some), adding 24
 * hours for each day after 30 Dec 1899. Any other text is returned as it is.
 */
export function fixConvertedTime(text: string): {
  text: string;
  converted: boolean;
} {
  const m = text
    .trim()
    .match(
      /^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) (Dec|Jan) (\d{1,2}) (1899|1900) (\d{2}):(\d{2}):(\d{2}) GMT/,
    );
  if (!m) return { text, converted: false };
  // 30 Dec 1899 is day 0, 31 Dec is day 1, 1 Jan 1900 is day 2, and so on.
  const day = m[3] === '1899' ? Number(m[2]) - 30 : Number(m[2]) + 1;
  const hours = Number(m[4]) + 24 * day;
  const minutes = Number(m[5]);
  const seconds = Number(m[6]);
  return {
    text:
      seconds === 0
        ? `${hours}:${minutes}`
        : `${hours}:${minutes}:${seconds}`,
    converted: true,
  };
}

function groupOf(drivetrain: string): DriveGroup {
  const d = drivetrain.trim().toLowerCase();
  if (d === 'swerve') return 'Swerve';
  if (d === 'mecanum') return 'Mecanum';
  if (d === 'tank') return 'Tank';
  return 'Other';
}

/** Fastest first. No ratio goes last, then more motors, then the lower team number. */
export function sortRows(rows: DriveRow[]): DriveRow[] {
  return [...rows].sort((a, b) => {
    if (a.ratio !== b.ratio) {
      if (a.ratio === null) return 1;
      if (b.ratio === null) return -1;
      return a.ratio - b.ratio;
    }
    const am = a.motors ?? -1;
    const bm = b.motors ?? -1;
    if (am !== bm) return bm - am;
    return a.team - b.team;
  });
}

/** Reads one team's drivetrain answers. Returns null when the team has no pit record. */
async function loadOne(team: number, force: boolean): Promise<DriveRow | null> {
  const view = await loadPitView(String(team), force);
  if (!view.found) return null;
  const answer = (label: string) =>
    view.answers.find(a => a.label === label)?.value ?? '';
  const fixed = fixConvertedTime(answer('Drive Ratio').trim());
  const ratioText = fixed.text;
  const motorsText = answer('Drive Motors').trim();
  const motors = motorsText !== '' && Number.isFinite(Number(motorsText))
    ? Number(motorsText)
    : null;
  return {
    team,
    group: groupOf(answer('Drivetrain')),
    ratioText,
    converted: fixed.converted,
    ratio: parseRatio(ratioText),
    motors,
    other: answer('Other Drivetrain Description').trim(),
  };
}

/**
 * Loads the drivetrain answers of these teams, a few at a time so the Sheet is not flooded.
 * onProgress is told how many are done after each one.
 */
export async function loadDrivetrains(
  teams: number[],
  force: boolean,
  onProgress: (done: number, total: number) => void,
): Promise<{ rows: DriveRow[]; failed: number }> {
  const rows: DriveRow[] = [];
  let failed = 0;
  let done = 0;
  let next = 0;
  const worker = async () => {
    while (next < teams.length) {
      const team = teams[next++];
      try {
        const row = await loadOne(team, force);
        if (row) rows.push(row);
      } catch {
        failed++;
      }
      done++;
      onProgress(done, teams.length);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return { rows, failed };
}
