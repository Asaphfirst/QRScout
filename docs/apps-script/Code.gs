// FTC scouting: receives one match record from a phone and adds it to the Raw tab.
// Milestone 1B, step 1. This is the real script (ProofTest.gs was only a trial).
//
// Rules this script follows:
// - The passcode is NOT in this file. It lives in Project Settings, Script properties, name PASSCODE.
// - It only ADDS rows. It never deletes a row. A correction adds a new row and marks the old one "Replaced".
// - Bad records are refused with a reason, and nothing is written.
// - The same record sent twice (a retry) is added once.
// - Only one record is written at a time, so two phones cannot clash.
//
// The columns below must stay in the same order as the values the app puts in its QR code,
// so that pasting a scanned QR code into the Raw tab lines up. "Received At", "Status" and
// "Source" are added by this script and come after the QR values.

var SHEET_NAME = 'Raw';
var TEAMS_SHEET_NAME = 'List of teams';
var TIME_ZONE = 'Australia/Sydney';

var FIELDS = [
  { key: 'matchNumber', heading: 'Match Number', type: 'int', min: 1, max: 999 },
  { key: 'teamNumber', heading: 'Team Number', type: 'int', min: 1, max: 99999 },
  { key: 'scouter', heading: 'Scouter Name', type: 'text', max: 30 },
  { key: 'alliance', heading: 'Alliance', type: 'choice', choices: ['Red', 'Blue'] },
  {
    key: 'startPos',
    heading: 'Starting Position',
    type: 'choice',
    choices: ['Top', 'Top left', 'Bottom left', 'Bottom right', 'Top right', 'Bottom'],
  },
  { key: 'autoSuccessful', heading: 'Auto Successful Launches', type: 'int', min: 0, max: 200 },
  { key: 'autoFailed', heading: 'Auto Failed Launches', type: 'int', min: 0, max: 200 },
  { key: 'autoLeave', heading: 'Auto Leave', type: 'yesno' },
  { key: 'autoPark', heading: 'Auto Park', type: 'yesno' },
  { key: 'autoIntakeLeft', heading: 'Auto Intake Left', type: 'yesno' },
  { key: 'autoIntakeTop', heading: 'Auto Intake Top', type: 'yesno' },
  { key: 'autoIntakeBottom', heading: 'Auto Intake Bottom', type: 'yesno' },
  { key: 'autoIntakeRight', heading: 'Auto Intake Right', type: 'yesno' },
  { key: 'teleSuccessful', heading: 'Teleop Successful Launches', type: 'int', min: 0, max: 500 },
  { key: 'teleFailed', heading: 'Teleop Failed Launches', type: 'int', min: 0, max: 500 },
  { key: 'teleFailedDefence', heading: 'Teleop Failed Due To Defence', type: 'int', min: 0, max: 500 },
  { key: 'playedDefence', heading: 'Played Defence', type: 'yesno' },
  { key: 'foulOverPossession', heading: 'Foul Over-possession', type: 'int', min: 0, max: 50 },
  { key: 'foulPinning', heading: 'Foul Pinning', type: 'int', min: 0, max: 50 },
  { key: 'foulOther', heading: 'Foul Other Major', type: 'int', min: 0, max: 50 },
  { key: 'endPark', heading: 'End Park', type: 'yesno' },
  { key: 'comment', heading: 'Comment', type: 'optText', max: 140 },
  { key: 'event', heading: 'Event', type: 'text', max: 50 },
  { key: 'scoutedAt', heading: 'Scouted At', type: 'text', max: 30 },
  { key: 'appVersion', heading: 'App Version', type: 'text', max: 30 },
  { key: 'configVersion', heading: 'Config Version', type: 'text', max: 30 },
  { key: 'recordId', heading: 'Record ID', type: 'id' },
  { key: 'correction', heading: 'Correction', type: 'yesno' },
];
var EXTRA_HEADINGS = ['Received At', 'Status', 'Source'];

// Column positions (0 based) used for the duplicate checks.
var COL = {};
FIELDS.forEach(function (f, i) {
  COL[f.key] = i;
});
COL.receivedAt = FIELDS.length;
COL.status = FIELDS.length + 1;
COL.source = FIELDS.length + 2;

// Run this once by hand (Run button, choose "setup"). It writes the column headings.
// It refuses if Raw already holds data rows, so it can never wipe anything.
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() > 1) {
    throw new Error(
      'The ' + SHEET_NAME + ' tab already has data rows. Delete the test rows first, then run setup again.',
    );
  }
  var headings = FIELDS.map(function (f) {
    return f.heading;
  }).concat(EXTRA_HEADINGS);
  sheet.getRange(1, 1, 1, headings.length).setValues([headings]);
  sheet.setFrozenRows(1);
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply_({ status: 'error', reason: 'message is not valid JSON' });
  }

  var expected = PropertiesService.getScriptProperties().getProperty('PASSCODE');
  if (!expected) {
    return reply_({ status: 'error', reason: 'no passcode set in script properties' });
  }
  if (!body || body.passcode !== expected) {
    return reply_({ status: 'error', reason: 'wrong passcode' });
  }

  // A phone asking for the list of teams (for the Team dropdown).
  if (body.action === 'teams') {
    return reply_(readTeams_());
  }

  // The coach page asking for the totals of every team (read only).
  if (body.action === 'stats') {
    return reply_(readStats_());
  }

  var checked = validate_(body.record);
  if (checked.error) {
    return reply_({ status: 'error', reason: checked.error });
  }
  var row = checked.row;

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return reply_({ status: 'retry', reason: 'busy, try again' });
  }
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet || sheet.getLastRow() < 1 || sheet.getRange(1, 1).getValue() !== FIELDS[0].heading) {
      return reply_({ status: 'error', reason: 'sheet is not set up, run setup' });
    }

    var width = FIELDS.length + EXTRA_HEADINGS.length;
    var lastRow = sheet.getLastRow();
    var data = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, width).getValues() : [];

    var oldRowNumber = 0;
    for (var i = 0; i < data.length; i++) {
      var d = data[i];
      // Same record sent again (a retry): already saved, report success, write nothing.
      if (String(d[COL.recordId]) === row[COL.recordId]) {
        return reply_({ status: 'ok', note: 'already saved', recordId: row[COL.recordId] });
      }
      // Same event, match, team and scouter, still current.
      if (
        String(d[COL.event]) === row[COL.event] &&
        Number(d[COL.matchNumber]) === row[COL.matchNumber] &&
        Number(d[COL.teamNumber]) === row[COL.teamNumber] &&
        String(d[COL.scouter]) === row[COL.scouter] &&
        d[COL.status] !== 'Replaced'
      ) {
        oldRowNumber = i + 2;
      }
    }

    var isCorrection = row[COL.correction] === 'yes';
    if (oldRowNumber && !isCorrection) {
      return reply_({
        status: 'ignored',
        reason: 'this match, team and scouter is already recorded. Send it as a correction to replace it.',
      });
    }

    if (oldRowNumber) {
      sheet.getRange(oldRowNumber, COL.status + 1).setValue('Replaced');
    }
    row.push(Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm:ss'));
    row.push('Current');
    row.push('app');
    sheet.getRange(lastRow + 1, 1, 1, row.length).setValues([row]);
    return reply_({ status: 'ok', recordId: row[COL.recordId] });
  } finally {
    lock.releaseLock();
  }
}

// Opening the address in a browser only shows that the script is running.
function doGet() {
  return reply_({ status: 'ok', note: 'scouting script is running' });
}

// Reads the "List of teams" tab: team number in column A, team name in column B.
// Read only. It never changes the tab. Rows with no valid number are skipped,
// and a number that appears twice is used once (the first one).
function readTeams_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TEAMS_SHEET_NAME);
  if (!sheet) {
    return { status: 'error', reason: 'no tab called ' + TEAMS_SHEET_NAME };
  }
  var last = sheet.getLastRow();
  var values = last > 0 ? sheet.getRange(1, 1, last, 2).getValues() : [];
  var seen = {};
  var teams = [];
  values.forEach(function (r) {
    var n = typeof r[0] === 'number' ? r[0] : Number(String(r[0]).trim());
    if (!Number.isInteger(n) || n < 1 || n > 99999 || seen[n]) {
      return;
    }
    seen[n] = true;
    teams.push({ number: n, name: String(r[1] === undefined ? '' : r[1]).trim().slice(0, 60) });
  });
  teams.sort(function (a, b) {
    return a.number - b.number;
  });
  return { status: 'ok', teams: teams };
}

// ---- Coach page: totals per team (read only) ----------------------------------
// Numbers worked out here are totals and the best single match. The coach page
// divides by the number of matches to show averages. Scouter names are never sent.
var STAT_NUMBERS = [
  'autoSuccessful',
  'autoFailed',
  'teleSuccessful',
  'teleFailed',
  'teleFailedDefence',
  'foulOverPossession',
  'foulPinning',
  'foulOther',
];
var STAT_TICKS = [
  'autoLeave',
  'autoPark',
  'autoIntakeLeft',
  'autoIntakeTop',
  'autoIntakeBottom',
  'autoIntakeRight',
  'playedDefence',
  'endPark',
];
var COMMENTS_PER_TEAM = 3;

// Cells holding a date come back as Date objects, so turn either kind into text.
function timeText_(v) {
  if (v instanceof Date) {
    return Utilities.formatDate(v, TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
  }
  return String(v === undefined || v === null ? '' : v);
}

// rows: the data rows of Raw (no heading row), oldest first. Rows are only ever
// added at the bottom, so the last row is the most recently received. A row marked
// Replaced (an old version that a correction replaced) is left out of the totals.
function aggregateStats_(rows) {
  var teams = {};
  var highestMatch = 0;
  var latest = null;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var match = Number(r[COL.matchNumber]);
    var team = Number(r[COL.teamNumber]);
    if (!Number.isInteger(match) || !Number.isInteger(team)) {
      continue;
    }
    latest = {
      match: match,
      team: team,
      receivedAt: timeText_(r[COL.receivedAt]),
      scoutedAt: String(r[COL.scoutedAt]),
    };
    if (r[COL.status] === 'Replaced') {
      continue;
    }
    if (match > highestMatch) {
      highestMatch = match;
    }
    var t = teams[team];
    if (!t) {
      t = teams[team] = { matches: 0, numbers: {}, ticks: {}, comments: [] };
      STAT_NUMBERS.forEach(function (k) {
        t.numbers[k] = { sum: 0, max: 0 };
      });
      STAT_TICKS.forEach(function (k) {
        t.ticks[k] = 0;
      });
    }
    t.matches++;
    STAT_NUMBERS.forEach(function (k) {
      var n = Number(r[COL[k]]) || 0;
      t.numbers[k].sum += n;
      if (n > t.numbers[k].max) {
        t.numbers[k].max = n;
      }
    });
    STAT_TICKS.forEach(function (k) {
      if (r[COL[k]] === 'yes') {
        t.ticks[k]++;
      }
    });
    var text = String(r[COL.comment] === undefined || r[COL.comment] === null ? '' : r[COL.comment]).trim();
    if (text) {
      t.comments.push({ match: match, text: text });
      if (t.comments.length > COMMENTS_PER_TEAM) {
        t.comments.shift();
      }
    }
  }
  return { rows: rows.length, highestMatch: highestMatch, latest: latest, teams: teams };
}

function readStats_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 1 || sheet.getRange(1, 1).getValue() !== FIELDS[0].heading) {
    return { status: 'error', reason: 'sheet is not set up, run setup' };
  }
  var width = FIELDS.length + EXTRA_HEADINGS.length;
  var lastRow = sheet.getLastRow();
  var rows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, width).getValues() : [];
  var result = aggregateStats_(rows);
  result.status = 'ok';
  result.generatedAt = Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
  return result;
}

// Checks every field. Returns {error: '...'} or {row: [...]} in column order.
function validate_(record) {
  if (!record || typeof record !== 'object') {
    return { error: 'no record' };
  }
  var row = [];
  for (var i = 0; i < FIELDS.length; i++) {
    var f = FIELDS[i];
    var v = record[f.key];
    if (f.type === 'int') {
      var n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
      if (!Number.isInteger(n) || n < f.min || n > f.max) {
        return { error: f.key + ' must be a whole number from ' + f.min + ' to ' + f.max };
      }
      row.push(n);
    } else if (f.type === 'choice') {
      if (f.choices.indexOf(v) === -1) {
        return { error: f.key + ' must be one of ' + f.choices.join(', ') };
      }
      row.push(v);
    } else if (f.type === 'id') {
      if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{8,60}$/.test(v)) {
        return { error: f.key + ' must be 8 to 60 letters, numbers, dash or underscore' };
      }
      row.push(v);
    } else if (f.type === 'yesno') {
      if (v === true || v === 'yes') {
        row.push('yes');
      } else if (v === false || v === 'no' || v === undefined || v === null || v === '') {
        row.push('no');
      } else {
        return { error: f.key + ' must be yes or no' };
      }
    } else if (f.type === 'optText') {
      // Optional text: may be empty.
      var t = v === undefined || v === null ? '' : v;
      if (typeof t !== 'string' || t.length > f.max) {
        return { error: f.key + ' must be text of up to ' + f.max + ' characters' };
      }
      row.push(/^[=+\-@]/.test(t) ? "'" + t : t);
    } else {
      // text
      if (typeof v !== 'string' || v.trim() === '' || v.length > f.max) {
        return { error: f.key + ' must be text of 1 to ' + f.max + ' characters' };
      }
      // Stops a cell being read as a formula.
      row.push(/^[=+\-@]/.test(v) ? "'" + v : v);
    }
  }
  return { row: row };
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
