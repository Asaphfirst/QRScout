/**
 * The official qualification schedule, copied from
 * https://ftc-events.firstinspires.org/2026/AUCMP/qualifications on 2026-12-06.
 * It holds matches 1 to 33, which is what the official site had published then. The official
 * site adds matches as the event goes on, so this list needs updating when more appear.
 * The first two teams are the red alliance and the last two are blue (checked against the
 * alliance colours scouts recorded). It is bundled with the app because the official site cannot
 * be read from the app (the browser blocks it), and so it also works with no internet.
 */
export interface ScheduledMatch {
  match: number;
  red: [number, number];
  blue: [number, number];
}

export const SCHEDULE_NOTE = 'Qualification matches 1 to 33, copied 6 Dec 2026';

export const SCHEDULE: ScheduledMatch[] = [
  { match: 1, red: [35755, 11147], blue: [11148, 29550] },
  { match: 2, red: [30781, 11143], blue: [23334, 30405] },
  { match: 3, red: [19450, 11506], blue: [23636, 18359] },
  { match: 4, red: [18228, 37615], blue: [23369, 36605] },
  { match: 5, red: [26000, 29081], blue: [37063, 10517] },
  { match: 6, red: [18439, 12993], blue: [34174, 36666] },
  { match: 7, red: [21657, 18363], blue: [31784, 18360] },
  { match: 8, red: [11258, 37617], blue: [35750, 15144] },
  { match: 9, red: [15210, 24736], blue: [27262, 36450] },
  { match: 10, red: [14380, 19341], blue: [30070, 15215] },
  { match: 11, red: [11506, 36752], blue: [11146, 37615] },
  { match: 12, red: [36666, 23636], blue: [30405, 29081] },
  { match: 13, red: [37063, 11148], blue: [37617, 23369] },
  { match: 14, red: [29550, 18359], blue: [12993, 18360] },
  { match: 15, red: [23334, 15215], blue: [31784, 27262] },
  { match: 16, red: [19341, 18363], blue: [34174, 36450] },
  { match: 17, red: [15210, 11146], blue: [14380, 18439] },
  { match: 18, red: [10517, 30070], blue: [19450, 15144] },
  { match: 19, red: [11147, 26000], blue: [24736, 35750] },
  { match: 20, red: [36752, 30781], blue: [35755, 36605] },
  { match: 21, red: [11258, 21657], blue: [11143, 18228] },
  { match: 22, red: [36450, 23334], blue: [18360, 23636] },
  { match: 23, red: [15215, 15210], blue: [11506, 23369] },
  { match: 24, red: [11147, 31784], blue: [30070, 37063] },
  { match: 25, red: [19450, 12993], blue: [14380, 35755] },
  { match: 26, red: [27262, 36605], blue: [36666, 29550] },
  { match: 27, red: [15144, 34174], blue: [30781, 29081] },
  { match: 28, red: [37615, 26000], blue: [11148, 11258] },
  { match: 29, red: [18439, 30405], blue: [18363, 36752] },
  { match: 30, red: [11146, 18228], blue: [10517, 37617] },
  { match: 31, red: [18359, 35750], blue: [19341, 21657] },
  { match: 32, red: [11143, 34174], blue: [24736, 31784] },
  { match: 33, red: [23636, 14380], blue: [36605, 11147] },
];
