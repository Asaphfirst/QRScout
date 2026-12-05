/**
 * The official qualification schedule, copied from the PDF of
 * https://ftc-events.firstinspires.org/2026/AUCMP/qualifications saved on 6 Dec 2026 (09:30).
 * It holds all 63 qualification matches. Matches 1 to 26 had scores then. The start times are the
 * official ones, which are approximate and change with the flow of matches, so they are only a
 * guide. There are no playoff matches in it, because the official site had none yet.
 * The first two teams are the red alliance and the last two are blue (checked against the
 * alliance colours scouts recorded). It is bundled with the app because the official site cannot
 * be read from the app (the browser blocks it), and so it also works with no internet.
 */
export interface ScheduledMatch {
  match: number;
  /** Official start time, for example Sun 9:43 AM. Approximate. */
  time: string;
  red: [number, number];
  blue: [number, number];
}

export const SCHEDULE_NOTE =
  'Qualification matches 1 to 63 from the official schedule of 6 Dec 2026 (start times are approximate)';

export const SCHEDULE: ScheduledMatch[] = [
  { match: 1, time: 'Sat 2:05 PM', red: [35755, 11147], blue: [11148, 29550] },
  { match: 2, time: 'Sat 2:12 PM', red: [30781, 11143], blue: [23334, 30405] },
  { match: 3, time: 'Sat 2:18 PM', red: [19450, 11506], blue: [23636, 18359] },
  { match: 4, time: 'Sat 2:23 PM', red: [18228, 37615], blue: [23369, 36605] },
  { match: 5, time: 'Sat 2:30 PM', red: [26000, 29081], blue: [37063, 10517] },
  { match: 6, time: 'Sat 2:36 PM', red: [18439, 12993], blue: [34174, 36666] },
  { match: 7, time: 'Sat 2:43 PM', red: [21657, 18363], blue: [31784, 18360] },
  { match: 8, time: 'Sat 2:50 PM', red: [11258, 37617], blue: [35750, 15144] },
  { match: 9, time: 'Sat 2:59 PM', red: [15210, 24736], blue: [27262, 36450] },
  { match: 10, time: 'Sat 3:06 PM', red: [14380, 19341], blue: [30070, 15215] },
  { match: 11, time: 'Sat 3:19 PM', red: [11506, 36752], blue: [11146, 37615] },
  { match: 12, time: 'Sat 3:25 PM', red: [36666, 23636], blue: [30405, 29081] },
  { match: 13, time: 'Sat 3:30 PM', red: [37063, 11148], blue: [37617, 23369] },
  { match: 14, time: 'Sat 3:37 PM', red: [29550, 18359], blue: [12993, 18360] },
  { match: 15, time: 'Sat 3:51 PM', red: [23334, 15215], blue: [31784, 27262] },
  { match: 16, time: 'Sat 3:56 PM', red: [19341, 18363], blue: [34174, 36450] },
  { match: 17, time: 'Sat 4:03 PM', red: [15210, 11146], blue: [14380, 18439] },
  { match: 18, time: 'Sat 4:12 PM', red: [10517, 30070], blue: [19450, 15144] },
  { match: 19, time: 'Sat 4:21 PM', red: [11147, 26000], blue: [24736, 35750] },
  { match: 20, time: 'Sat 4:31 PM', red: [36752, 30781], blue: [35755, 36605] },
  { match: 21, time: 'Sat 4:39 PM', red: [11258, 21657], blue: [11143, 18228] },
  { match: 22, time: 'Sat 4:45 PM', red: [36450, 23334], blue: [18360, 23636] },
  { match: 23, time: 'Sat 4:51 PM', red: [15215, 15210], blue: [11506, 23369] },
  { match: 24, time: 'Sat 5:04 PM', red: [11147, 31784], blue: [30070, 37063] },
  { match: 25, time: 'Sat 5:12 PM', red: [19450, 12993], blue: [14380, 35755] },
  { match: 26, time: 'Sat 5:25 PM', red: [27262, 36605], blue: [36666, 29550] },
  { match: 27, time: 'Sun 8:40 AM', red: [15144, 34174], blue: [30781, 29081] },
  { match: 28, time: 'Sun 8:47 AM', red: [37615, 26000], blue: [11148, 11258] },
  { match: 29, time: 'Sun 8:54 AM', red: [18439, 30405], blue: [18363, 36752] },
  { match: 30, time: 'Sun 9:01 AM', red: [11146, 18228], blue: [10517, 37617] },
  { match: 31, time: 'Sun 9:08 AM', red: [18359, 35750], blue: [19341, 21657] },
  { match: 32, time: 'Sun 9:15 AM', red: [11143, 34174], blue: [24736, 31784] },
  { match: 33, time: 'Sun 9:22 AM', red: [23636, 14380], blue: [36605, 11147] },
  { match: 34, time: 'Sun 9:29 AM', red: [36450, 35755], blue: [29081, 15215] },
  { match: 35, time: 'Sun 9:36 AM', red: [36752, 37617], blue: [23334, 12993] },
  { match: 36, time: 'Sun 9:43 AM', red: [18359, 11148], blue: [18228, 18363] },
  { match: 37, time: 'Sun 9:50 AM', red: [35750, 18439], blue: [11143, 19450] },
  { match: 38, time: 'Sun 9:57 AM', red: [18360, 36666], blue: [11258, 15210] },
  {
    match: 39,
    time: 'Sun 10:04 AM',
    red: [15144, 37063],
    blue: [27262, 11506],
  },
  {
    match: 40,
    time: 'Sun 10:11 AM',
    red: [21657, 30070],
    blue: [24736, 11146],
  },
  {
    match: 41,
    time: 'Sun 10:18 AM',
    red: [26000, 23369],
    blue: [30781, 19341],
  },
  {
    match: 42,
    time: 'Sun 10:25 AM',
    red: [30405, 10517],
    blue: [37615, 29550],
  },
  {
    match: 43,
    time: 'Sun 10:32 AM',
    red: [18360, 11148],
    blue: [36605, 19450],
  },
  {
    match: 44,
    time: 'Sun 10:39 AM',
    red: [23636, 18228],
    blue: [12993, 15144],
  },
  {
    match: 45,
    time: 'Sun 10:46 AM',
    red: [11506, 18439],
    blue: [11147, 36450],
  },
  {
    match: 46,
    time: 'Sun 10:53 AM',
    red: [19341, 11146],
    blue: [29081, 23334],
  },
  {
    match: 47,
    time: 'Sun 11:00 AM',
    red: [23369, 18359],
    blue: [10517, 11143],
  },
  {
    match: 48,
    time: 'Sun 11:07 AM',
    red: [34174, 30070],
    blue: [26000, 30405],
  },
  {
    match: 49,
    time: 'Sun 11:14 AM',
    red: [31784, 35755],
    blue: [37617, 36666],
  },
  {
    match: 50,
    time: 'Sun 11:21 AM',
    red: [35750, 14380],
    blue: [36752, 27262],
  },
  {
    match: 51,
    time: 'Sun 11:28 AM',
    red: [37615, 37063],
    blue: [21657, 30781],
  },
  {
    match: 52,
    time: 'Sun 11:35 AM',
    red: [29550, 11258],
    blue: [15215, 24736],
  },
  {
    match: 53,
    time: 'Sun 11:42 AM',
    red: [18363, 23334],
    blue: [15210, 26000],
  },
  {
    match: 54,
    time: 'Sun 11:49 AM',
    red: [12993, 11143],
    blue: [30070, 11506],
  },
  {
    match: 55,
    time: 'Sun 11:56 AM',
    red: [29081, 18360],
    blue: [18228, 35750],
  },
  {
    match: 56,
    time: 'Sun 12:03 PM',
    red: [35755, 37615],
    blue: [18439, 19341],
  },
  {
    match: 57,
    time: 'Sun 12:10 PM',
    red: [36450, 21657],
    blue: [15144, 14380],
  },
  {
    match: 58,
    time: 'Sun 12:17 PM',
    red: [37617, 15210],
    blue: [29550, 23636],
  },
  {
    match: 59,
    time: 'Sun 12:24 PM',
    red: [23369, 27262],
    blue: [11146, 34174],
  },
  {
    match: 60,
    time: 'Sun 12:31 PM',
    red: [30405, 24736],
    blue: [37063, 19450],
  },
  {
    match: 61,
    time: 'Sun 12:38 PM',
    red: [15215, 10517],
    blue: [11148, 36752],
  },
  {
    match: 62,
    time: 'Sun 12:45 PM',
    red: [36605, 31784],
    blue: [18359, 11258],
  },
  {
    match: 63,
    time: 'Sun 12:52 PM',
    red: [36666, 30781],
    blue: [18363, 11147],
  },
];
