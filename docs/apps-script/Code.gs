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

// Starting position is a field tile now: the outer ring of the 6 by 6 field (columns A to F from
// the left, rows 1 to 6 from the top), for example C1. The old words are still accepted so a
// match saved on a phone before the change still sends.
var START_CHOICES = (function () {
  var list = ['Top', 'Top left', 'Bottom left', 'Bottom right', 'Top right', 'Bottom'];
  'ABCDEF'.split('').forEach(function (c, ci) {
    for (var r = 1; r <= 6; r++) {
      if (ci === 0 || ci === 5 || r === 1 || r === 6) {
        list.push(c + r);
      }
    }
  });
  return list;
})();

var FIELDS = [
  { key: 'matchNumber', heading: 'Match Number', type: 'int', min: 1, max: 999 },
  { key: 'teamNumber', heading: 'Team Number', type: 'int', min: 1, max: 99999 },
  { key: 'scouter', heading: 'Scouter Name', type: 'text', max: 30 },
  { key: 'alliance', heading: 'Alliance', type: 'choice', choices: ['Red', 'Blue'] },
  {
    key: 'startPos',
    heading: 'Starting Position',
    type: 'choice',
    choices: START_CHOICES,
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
// Practice is the last column so no older column moves. Empty means a normal match.
var EXTRA_HEADINGS = ['Received At', 'Status', 'Source', 'Practice'];

// Columns added later, after Practice (columns AG to AL), so no older column moves. They are the
// AUTO intake counts. A scout only has the three for their own alliance, so the other three are
// left blank. A record from an older app version has none and all six are blank.
var LATE_FIELDS = [
  { key: 'autoCountBlueTopGarden', heading: 'Auto Intake Blue Top Garden', type: 'optInt', min: 0, max: 50 },
  { key: 'autoCountBlueRightFlower', heading: 'Auto Intake Blue Right Flower', type: 'optInt', min: 0, max: 50 },
  { key: 'autoCountBlueBottom', heading: 'Auto Intake Blue Bottom', type: 'optInt', min: 0, max: 50 },
  { key: 'autoCountRedBottomGarden', heading: 'Auto Intake Red Bottom Garden', type: 'optInt', min: 0, max: 50 },
  { key: 'autoCountRedLeftFlower', heading: 'Auto Intake Red Left Flower', type: 'optInt', min: 0, max: 50 },
  { key: 'autoCountRedTopFlower', heading: 'Auto Intake Red Top Flower', type: 'optInt', min: 0, max: 50 },
  // "Tried to intake" ticks (columns AM to AR): yes or no for the scout's own alliance, blank for
  // the other alliance and for records from an older app.
  { key: 'autoTryBlueTopGarden', heading: 'Auto Intake Attempt Blue Top Garden', type: 'optYesNo' },
  { key: 'autoTryBlueRightFlower', heading: 'Auto Intake Attempt Blue Right Flower', type: 'optYesNo' },
  { key: 'autoTryBlueBottom', heading: 'Auto Intake Attempt Blue Bottom', type: 'optYesNo' },
  { key: 'autoTryRedBottomGarden', heading: 'Auto Intake Attempt Red Bottom Garden', type: 'optYesNo' },
  { key: 'autoTryRedLeftFlower', heading: 'Auto Intake Attempt Red Left Flower', type: 'optYesNo' },
  { key: 'autoTryRedTopFlower', heading: 'Auto Intake Attempt Red Top Flower', type: 'optYesNo' },
];

// Column positions (0 based) used for the duplicate checks.
var COL = {};
FIELDS.forEach(function (f, i) {
  COL[f.key] = i;
});
COL.receivedAt = FIELDS.length;
COL.status = FIELDS.length + 1;
COL.source = FIELDS.length + 2;
COL.practice = FIELDS.length + 3;
LATE_FIELDS.forEach(function (f, i) {
  COL[f.key] = FIELDS.length + EXTRA_HEADINGS.length + i;
});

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
  }).concat(EXTRA_HEADINGS, LATE_FIELDS.map(function (f) {
    return f.heading;
  }));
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

  // The pit scouting app has its own passcode (PIT_PASSCODE) and cannot read match data.
  if (body && (body.pit || body.pitPhoto || body.pitPath || body.pitTiles || body.action === 'pitTeams')) {
    return pitRequest_(body);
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

  // The coach page asking for one team's pit answers, or one of its pit pictures (read only).
  if (body.action === 'pitView') {
    return reply_(readPitView_(body.team));
  }
  if (body.action === 'pitPicture') {
    return reply_(readPitPicture_(body.team, body.which, body.n));
  }

  // The coach page's Defence tab asking for one team's defence matches (read only).
  if (body.action === 'defenceView') {
    return reply_(readDefence_(body.team, body.includePractice === true));
  }

  // The coach page asking for the totals of every team (read only).
  if (body.action === 'stats') {
    return reply_(readStats_(body.includePractice === true));
  }

  var checked = validate_(body.record);
  if (checked.error) {
    return reply_({ status: 'error', reason: checked.error });
  }
  var row = checked.row;
  var lateChecked = validate_(body.record, LATE_FIELDS);
  if (lateChecked.error) {
    return reply_({ status: 'error', reason: lateChecked.error });
  }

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

    // An older Raw tab has no Practice heading yet: add it (only if that cell is empty).
    var practiceHeading = sheet.getRange(1, COL.practice + 1);
    if (practiceHeading.getValue() === '') {
      practiceHeading.setValue(EXTRA_HEADINGS[COL.practice - FIELDS.length]);
    }
    var isPractice = body.record && (body.record.practice === true || body.record.practice === 'yes');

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
        (String(d[COL.practice]) === 'yes') === !!isPractice &&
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
    row.push(isPractice ? 'yes' : '');
    row = row.concat(lateChecked.row);
    // The tab needs enough columns for the late ones. Adding empty columns at the right edge
    // moves nothing and deletes nothing.
    if (sheet.getMaxColumns() < row.length) {
      sheet.insertColumnsAfter(sheet.getMaxColumns(), row.length - sheet.getMaxColumns());
    }
    // A heading cell for a late column is filled in only if it is empty, so headings typed by
    // hand are left as they are.
    var lateHeadings = sheet.getRange(1, FIELDS.length + EXTRA_HEADINGS.length + 1, 1, LATE_FIELDS.length);
    var lateValues = lateHeadings.getValues()[0];
    var changed = false;
    LATE_FIELDS.forEach(function (f, i) {
      if (lateValues[i] === '') {
        lateValues[i] = f.heading;
        changed = true;
      }
    });
    if (changed) {
      lateHeadings.setValues([lateValues]);
    }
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

// ---- Coach page: pit answers and pictures for one team (read only) ----------------
// Uses the scouts' passcode, like the coach stats. The scouter's name is never sent.
// Pictures stay in the private Drive folder. The script reads one picture at a time and
// hands it to the coach page, so nobody needs access to the folder.
var PIT_VIEW_SKIP = ['teamNumber', 'scouter', 'event', 'scoutedAt', 'appVersion', 'configVersion', 'recordId', 'comment'];

// The newest Current row for a team, as a list of cell values. Null if there is none.
function pitCurrentRow_(team) {
  var n = Number(team);
  if (!Number.isInteger(n) || n < 1 || n > 99999) {
    return { error: 'team is not valid' };
  }
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PIT_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) {
    return { row: null };
  }
  var width = PIT_FIELDS.length + PIT_EXTRA_HEADINGS.length;
  var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, width).getValues();
  var found = null;
  for (var i = 0; i < data.length; i++) {
    if (Number(data[i][PCOL.teamNumber]) === n && data[i][PCOL.status] === 'Current') {
      found = data[i];
    }
  }
  return { row: found, team: n };
}

// The Shooting Tiles cell holds "Tiles B3,C3: <link>". Returns the tile names and the link.
function pitTiles_(text) {
  var s = String(text || '');
  var url = /https:\/\/drive\.google\.com\/[^\s]+/.exec(s);
  var head = /^Tiles ([A-F1-6,]*)(?: preferred ([A-F][1-6]))?: /.exec(s);
  return {
    list: head && head[1] ? head[1].split(',') : [],
    preferred: head && head[2] ? head[2] : '',
    url: url ? url[0] : '',
  };
}

// The links in a Photos or Auto Paths cell, one per line. Paths also carry a label.
function pitLinks_(text, isPath) {
  var out = [];
  String(text || '')
    .split('\n')
    .forEach(function (line) {
      var m = /https:\/\/drive\.google\.com\/[^\s]+/.exec(line);
      if (!m) {
        return;
      }
      var label = '';
      if (isPath) {
        var head = /^Path \d+(?:: (.*?))? https:/.exec(line);
        label = head && head[1] ? head[1] : '';
      }
      out.push({ url: m[0], label: label });
    });
  return out;
}

function readPitView_(team) {
  var found = pitCurrentRow_(team);
  if (found.error) {
    return { status: 'error', reason: found.error };
  }
  if (!found.row) {
    return { status: 'ok', found: false, team: found.team };
  }
  var row = found.row;
  var answers = [];
  PIT_FIELDS.forEach(function (f) {
    if (PIT_VIEW_SKIP.indexOf(f.key) === -1) {
      answers.push({ label: f.heading, value: row[PCOL[f.key]] === '' ? '' : String(row[PCOL[f.key]]) });
    }
  });
  var photos = pitLinks_(row[PCOL.photos], false);
  var paths = pitLinks_(row[PCOL.paths], true);
  var tiles = pitTiles_(row[PCOL.tiles]);
  return {
    status: 'ok',
    found: true,
    team: found.team,
    answers: answers,
    comment: String(row[PCOL.comment] || ''),
    photos: photos.length,
    paths: paths.map(function (p) {
      return { label: p.label };
    }),
    tiles: tiles.list,
    preferredTile: tiles.preferred,
    tilesPicture: !!tiles.url,
    updatedAt: String(row[PCOL.receivedAt] || ''),
  };
}

// which: 'photo' or 'path'. n: 1 for the first one listed in that cell.
function readPitPicture_(team, which, n) {
  var found = pitCurrentRow_(team);
  if (found.error) {
    return { status: 'error', reason: found.error };
  }
  if (!found.row) {
    return { status: 'error', reason: 'no pit record for this team' };
  }
  if (which !== 'photo' && which !== 'path' && which !== 'tiles') {
    return { status: 'error', reason: 'which must be photo, path or tiles' };
  }
  var links;
  if (which === 'tiles') {
    var tl = pitTiles_(found.row[PCOL.tiles]);
    links = tl.url ? [{ url: tl.url, label: '' }] : [];
  } else {
    links = which === 'path' ? pitLinks_(found.row[PCOL.paths], true) : pitLinks_(found.row[PCOL.photos], false);
  }
  if (!Number.isInteger(n) || n < 1 || n > links.length) {
    return { status: 'error', reason: 'no such picture' };
  }
  var id = /\/d\/([A-Za-z0-9_-]+)/.exec(links[n - 1].url);
  if (!id) {
    return { status: 'error', reason: 'picture link is not usable' };
  }
  var file;
  try {
    file = DriveApp.getFileById(id[1]);
  } catch (err) {
    return { status: 'error', reason: 'the picture is not in Drive any more' };
  }
  // Only pictures this script made (team<number>_...) are ever handed out.
  if (file.getName().indexOf('team' + found.team + '_') !== 0 || file.getBlob().getContentType() !== 'image/jpeg') {
    return { status: 'error', reason: 'that file is not a pit picture' };
  }
  return { status: 'ok', data: Utilities.base64Encode(file.getBlob().getBytes()) };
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
var COMMENTS_PER_TEAM = 30;

// AUTO intake spots (the late columns AG to AR). For each team and spot the stats say in how many
// matches the spot was recorded at all (seen: the tick or the count was filled in), in how many the
// scout ticked Tried or counted more than 0 (tried), and the total count. A blank is not a 0:
// matches scouted before these columns existed are not counted in seen, so they cannot make
// an intake look worse than it was.
var INTAKE_SPOTS = [
  { key: 'blueTopGarden', count: 'autoCountBlueTopGarden', tried: 'autoTryBlueTopGarden' },
  { key: 'blueRightFlower', count: 'autoCountBlueRightFlower', tried: 'autoTryBlueRightFlower' },
  { key: 'blueBottom', count: 'autoCountBlueBottom', tried: 'autoTryBlueBottom' },
  { key: 'redBottomGarden', count: 'autoCountRedBottomGarden', tried: 'autoTryRedBottomGarden' },
  { key: 'redLeftFlower', count: 'autoCountRedLeftFlower', tried: 'autoTryRedLeftFlower' },
  { key: 'redTopFlower', count: 'autoCountRedTopFlower', tried: 'autoTryRedTopFlower' },
];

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
function aggregateStats_(rows, includePractice) {
  var teams = {};
  var highestMatch = 0;
  var matchTeams = {};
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
    // Practice matches only count when the coach asks for them.
    if (String(r[COL.practice]) === 'yes' && !includePractice) {
      continue;
    }
    if (match > highestMatch) {
      highestMatch = match;
    }
    // Which robots are scouted in each match, for the coach page's match list.
    var mt = matchTeams[match] || (matchTeams[match] = []);
    if (mt.indexOf(team) < 0) {
      mt.push(team);
    }
    var t = teams[team];
    if (!t) {
      t = teams[team] = { matches: 0, numbers: {}, ticks: {}, intake: {}, perMatch: [], comments: [] };
      INTAKE_SPOTS.forEach(function (s) {
        t.intake[s.key] = { seen: 0, tried: 0, count: 0 };
      });
      STAT_NUMBERS.forEach(function (k) {
        t.numbers[k] = { sum: 0, max: 0 };
      });
      STAT_TICKS.forEach(function (k) {
        t.ticks[k] = 0;
      });
    }
    t.matches++;
    // One entry per record, so the coach page can work out the last few matches by match number.
    var pm = { match: match, numbers: {}, ticks: {} };
    t.perMatch.push(pm);
    STAT_NUMBERS.forEach(function (k) {
      var n = Number(r[COL[k]]) || 0;
      pm.numbers[k] = n;
      t.numbers[k].sum += n;
      if (n > t.numbers[k].max) {
        t.numbers[k].max = n;
      }
    });
    STAT_TICKS.forEach(function (k) {
      pm.ticks[k] = r[COL[k]] === 'yes' ? 1 : 0;
      if (r[COL[k]] === 'yes') {
        t.ticks[k]++;
      }
    });
    INTAKE_SPOTS.forEach(function (s) {
      var tick = r[COL[s.tried]];
      var raw = r[COL[s.count]];
      var hasTick = tick === 'yes' || tick === 'no';
      var hasCount = raw !== '' && raw !== undefined && raw !== null && isFinite(Number(raw));
      if (!hasTick && !hasCount) {
        return;
      }
      var n = hasCount ? Number(raw) : 0;
      var spot = t.intake[s.key];
      spot.seen++;
      spot.count += n;
      if (tick === 'yes' || n > 0) {
        spot.tried++;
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
  return {
    rows: rows.length,
    highestMatch: highestMatch,
    latest: latest,
    teams: teams,
    matchTeams: matchTeams,
  };
}

function readStats_(includePractice) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 1 || sheet.getRange(1, 1).getValue() !== FIELDS[0].heading) {
    return { status: 'error', reason: 'sheet is not set up, run setup' };
  }
  // Also read the late columns (intake), as far as the tab has them. A tab with fewer columns
  // just has blank intake.
  var width = Math.min(
    FIELDS.length + EXTRA_HEADINGS.length + LATE_FIELDS.length,
    sheet.getMaxColumns(),
  );
  var lastRow = sheet.getLastRow();
  var rows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, width).getValues() : [];
  var result = aggregateStats_(rows, includePractice);
  result.status = 'ok';
  result.generatedAt = Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
  // Team numbers that already have a Current pit record, for the coach page's Pit scouting
  // tab. If the pit tab cannot be read, the match stats are still sent.
  try {
    result.pitScouted = pitScoutedTeams_();
  } catch (err) {
    result.pitScouted = [];
  }
  return result;
}

// The coach page's Defence tab: for one team, every match where a scout ticked Played Defence,
// the robots on the other alliance in that match, what each scored there and what each
// scores on average in its other matches. The form does not say who was defended, so every
// opponent is listed. rows: the data rows of Raw. Replaced rows are left out. No names are sent.
function defenceReport_(rows, team, includePractice) {
  team = Number(team);
  if (!Number.isInteger(team) || team < 1) {
    return { status: 'error', reason: 'bad team' };
  }
  var perMatch = {}; // match -> team -> record
  var perTeam = {}; // team -> list of records
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var m = Number(r[COL.matchNumber]);
    var t = Number(r[COL.teamNumber]);
    if (!Number.isInteger(m) || !Number.isInteger(t) || r[COL.status] === 'Replaced') {
      continue;
    }
    var isPractice = String(r[COL.practice]) === 'yes';
    if (isPractice && !includePractice) {
      continue;
    }
    // A practice match 3 and a real match 3 are different matches.
    var mk = (isPractice ? 'P' : 'Q') + m;
    if (!perMatch[mk]) {
      perMatch[mk] = {};
    }
    if (perMatch[mk][t]) {
      continue; // two scouters for one robot: keep the first
    }
    var rec = {
      match: m,
      key: mk,
      practice: isPractice,
      team: t,
      alliance: String(r[COL.alliance]),
      auto: Number(r[COL.autoSuccessful]) || 0,
      tele: Number(r[COL.teleSuccessful]) || 0,
      failedDefence: Number(r[COL.teleFailedDefence]) || 0,
      defence: r[COL.playedDefence] === 'yes',
    };
    perMatch[mk][t] = rec;
    if (!perTeam[t]) {
      perTeam[t] = [];
    }
    perTeam[t].push(rec);
  }

  var matches = [];
  var sums = { auto: 0, tele: 0, failed: 0, compared: 0, opponents: 0 };
  var own = (perTeam[team] || []).filter(function (x) {
    return x.defence;
  });
  own.sort(function (a, b) {
    return a.practice === b.practice ? a.match - b.match : a.practice ? 1 : -1;
  });
  own.forEach(function (mine) {
    var opponents = [];
    Object.keys(perMatch[mine.key]).forEach(function (k) {
      var o = perMatch[mine.key][k];
      if (o.team === team || o.alliance === mine.alliance) {
        return;
      }
      var others = perTeam[o.team].filter(function (x) {
        return x.key !== mine.key;
      });
      var item = {
        team: o.team,
        auto: o.auto,
        tele: o.tele,
        failedDefence: o.failedDefence,
        otherMatches: others.length,
        avgAuto: null,
        avgTele: null,
      };
      sums.opponents++;
      sums.failed += o.failedDefence;
      if (others.length > 0) {
        var a = 0;
        var te = 0;
        others.forEach(function (x) {
          a += x.auto;
          te += x.tele;
        });
        item.avgAuto = a / others.length;
        item.avgTele = te / others.length;
        sums.auto += o.auto - item.avgAuto;
        sums.tele += o.tele - item.avgTele;
        sums.compared++;
      }
      opponents.push(item);
    });
    opponents.sort(function (a, b) {
      return a.team - b.team;
    });
    matches.push({ match: mine.match, practice: mine.practice, alliance: mine.alliance, opponents: opponents });
  });
  return {
    status: 'ok',
    team: team,
    matches: matches,
    summary: {
      opponents: sums.opponents,
      compared: sums.compared,
      avgAutoChange: sums.compared ? sums.auto / sums.compared : null,
      avgTeleChange: sums.compared ? sums.tele / sums.compared : null,
      avgFailedDefence: sums.opponents ? sums.failed / sums.opponents : null,
    },
  };
}

function readDefence_(team, includePractice) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 1 || sheet.getRange(1, 1).getValue() !== FIELDS[0].heading) {
    return { status: 'error', reason: 'sheet is not set up, run setup' };
  }
  var width = FIELDS.length + EXTRA_HEADINGS.length;
  var lastRow = sheet.getLastRow();
  var rows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, width).getValues() : [];
  return defenceReport_(rows, team, includePractice);
}

// Checks every field. Returns {error: '...'} or {row: [...]} in column order.
// fields is the list to check against (the match FIELDS unless the pit list is given).
function validate_(record, fields) {
  fields = fields || FIELDS;
  if (!record || typeof record !== 'object') {
    return { error: 'no record' };
  }
  var row = [];
  for (var i = 0; i < fields.length; i++) {
    var f = fields[i];
    var v = record[f.key];
    if (f.type === 'int') {
      var n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
      if (!Number.isInteger(n) || n < f.min || n > f.max) {
        return { error: f.key + ' must be a whole number from ' + f.min + ' to ' + f.max };
      }
      row.push(n);
    } else if (f.type === 'optInt') {
      // A whole number, or empty (left blank in the Sheet).
      if (v === undefined || v === null || v === '') {
        row.push('');
      } else {
        var on = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
        if (!Number.isInteger(on) || on < f.min || on > f.max) {
          return { error: f.key + ' must be empty or a whole number from ' + f.min + ' to ' + f.max };
        }
        row.push(on);
      }
    } else if (f.type === 'optYesNo') {
      // yes or no, or empty (left blank in the Sheet).
      if (v === undefined || v === null || v === '') {
        row.push('');
      } else if (v === true || v === 'yes') {
        row.push('yes');
      } else if (v === false || v === 'no') {
        row.push('no');
      } else {
        return { error: f.key + ' must be empty, yes or no' };
      }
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

// ---- Pit scouting (separate app, its own passcode) --------------------------------
// The pit app writes to the "Pit Scouting" tab. It uses PIT_PASSCODE (Script properties),
// not PASSCODE, so a pit scout cannot read or send match data.
// - A team scouted again is added as a new row marked Current. The older row is kept and
//   marked Replaced. Nothing is ever deleted.
// - Photos are saved in a private Drive folder called "Pit photos". The Photos cell of the
//   record holds the links. Photos are sent separately, after the record.
var PIT_SHEET_NAME = 'Pit Scouting';
var PIT_FOLDER_NAME = 'Pit photos';
var PIT_MAX_PHOTOS = 3;
var PIT_MAX_PATHS = 5; // auto path drawings from the pit app
var PIT_MAX_PHOTO_CHARS = 900000; // base64 text, about 670 KB of picture

var PIT_FIELDS = [
  { key: 'teamNumber', heading: 'Team Number', type: 'int', min: 1, max: 99999 },
  { key: 'scouter', heading: 'Scouter Name', type: 'text', max: 30 },
  { key: 'drivetrain', heading: 'Drivetrain', type: 'choice', choices: ['Mecanum', 'Tank', 'Swerve', 'Other'] },
  { key: 'drivetrainOther', heading: 'Other Drivetrain Description', type: 'optText', max: 100 },
  { key: 'driveMotors', heading: 'Drive Motors', type: 'int', min: 0, max: 12 },
  { key: 'driveRatio', heading: 'Drive Ratio', type: 'optText', max: 20 },
  { key: 'launcher', heading: 'Launcher Type', type: 'choice', choices: ['', 'Single flywheel', 'Double flywheel', 'Other'] },
  { key: 'launcherOther', heading: 'Other Launcher Description', type: 'optText', max: 100 },
  { key: 'shooterMotors', heading: 'Shooter Motors', type: 'int', min: 0, max: 8 },
  { key: 'hooded', heading: 'Hooded Shooter', type: 'yesno' },
  { key: 'adjustableHood', heading: 'Adjustable Hood', type: 'yesno' },
  { key: 'holds', heading: 'Holds Elements', type: 'int', min: 0, max: 50 },
  { key: 'shootWhileMoving', heading: 'Shoots While Moving', type: 'yesno' },
  { key: 'intakeFlower', heading: 'Can Intake From Flower', type: 'yesno' },
  { key: 'autoLeave', heading: 'Auto Leave', type: 'yesno' },
  { key: 'autoPark', heading: 'Auto Park', type: 'yesno' },
  { key: 'autoLaunches', heading: 'Auto Launches Claimed', type: 'int', min: 0, max: 200 },
  { key: 'teleLaunches', heading: 'Teleop Launches Claimed', type: 'int', min: 0, max: 500 },
  { key: 'playsDefence', heading: 'Can Play Defence', type: 'yesno' },
  { key: 'overPossess', heading: 'Can Over-possess', type: 'yesno' },
  { key: 'autoAim', heading: 'Auto Aim Or Vision', type: 'yesno' },
  { key: 'comment', heading: 'Comment', type: 'optText', max: 200 },
  { key: 'event', heading: 'Event', type: 'text', max: 50 },
  { key: 'scoutedAt', heading: 'Scouted At', type: 'text', max: 30 },
  { key: 'appVersion', heading: 'App Version', type: 'text', max: 30 },
  { key: 'configVersion', heading: 'Config Version', type: 'text', max: 30 },
  { key: 'recordId', heading: 'Record ID', type: 'id' },
];
var PIT_EXTRA_HEADINGS = ['Photos', 'Received At', 'Status', 'Source', 'Auto Paths', 'Shooting Tiles'];

var PCOL = {};
PIT_FIELDS.forEach(function (f, i) {
  PCOL[f.key] = i;
});
PCOL.photos = PIT_FIELDS.length;
PCOL.receivedAt = PIT_FIELDS.length + 1;
PCOL.status = PIT_FIELDS.length + 2;
PCOL.source = PIT_FIELDS.length + 3;
PCOL.paths = PIT_FIELDS.length + 4;
PCOL.tiles = PIT_FIELDS.length + 5;

function pitRequest_(body) {
  var expected = PropertiesService.getScriptProperties().getProperty('PIT_PASSCODE');
  if (!expected) {
    return reply_({ status: 'error', reason: 'no pit passcode set in script properties' });
  }
  if (body.passcode !== expected) {
    return reply_({ status: 'error', reason: 'wrong passcode' });
  }
  if (body.action === 'pitTeams') {
    var teamsReply = readTeams_();
    if (teamsReply.status === 'ok') {
      // Which teams already have a current pit record, from any phone. The pit app
      // shows them in green. Only team numbers are sent, nothing else.
      teamsReply.scouted = pitScoutedTeams_();
    }
    return reply_(teamsReply);
  }
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return reply_({ status: 'retry', reason: 'busy, try again' });
  }
  try {
    if (body.pit) {
      return reply_(savePitRecord_(body.pit));
    }
    if (body.pitPath) {
      return reply_(savePitPhoto_(body.pitPath, true));
    }
    if (body.pitTiles) {
      return reply_(savePitTiles_(body.pitTiles));
    }
    return reply_(savePitPhoto_(body.pitPhoto, false));
  } catch (err) {
    // Any unexpected failure (for example no Drive permission yet) is sent back as a
    // readable message, so the pit app can show it instead of just failing.
    return reply_({ status: 'error', reason: 'script error: ' + String(err && err.message ? err.message : err).slice(0, 200) });
  } finally {
    lock.releaseLock();
  }
}

// Finds the Pit Scouting tab. Writes the headings the first time (only when the tab is
// completely empty, so it can never overwrite anything). Returns {sheet} or {error}.
function pitSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(PIT_SHEET_NAME) || ss.insertSheet(PIT_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    var headings = PIT_FIELDS.map(function (f) {
      return f.heading;
    }).concat(PIT_EXTRA_HEADINGS);
    sheet.getRange(1, 1, 1, headings.length).setValues([headings]);
    sheet.setFrozenRows(1);
  }
  if (sheet.getRange(1, 1).getValue() !== PIT_FIELDS[0].heading) {
    return { error: 'the ' + PIT_SHEET_NAME + ' tab has other headings in row 1' };
  }
  // The Auto Paths and Shooting Tiles columns were added after the others. Each heading is
  // filled in only when that one cell is empty, so nothing is ever overwritten.
  [PCOL.paths, PCOL.tiles].forEach(function (col) {
    var heading = sheet.getRange(1, col + 1);
    if (heading.getValue() === '') {
      heading.setValue(PIT_EXTRA_HEADINGS[col - PIT_FIELDS.length]);
    }
  });
  return { sheet: sheet };
}

// Team numbers that have a Current row in the Pit Scouting tab. Read only.
function pitScoutedTeams_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PIT_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) {
    return [];
  }
  var width = PIT_FIELDS.length + PIT_EXTRA_HEADINGS.length;
  var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, width).getValues();
  var seen = {};
  var out = [];
  data.forEach(function (d) {
    var n = Number(d[PCOL.teamNumber]);
    if (d[PCOL.status] === 'Current' && Number.isInteger(n) && !seen[n]) {
      seen[n] = true;
      out.push(n);
    }
  });
  return out;
}

function savePitRecord_(record) {
  var checked = validate_(record, PIT_FIELDS);
  if (checked.error) {
    return { status: 'error', reason: checked.error };
  }
  var row = checked.row;
  var found = pitSheet_();
  if (found.error) {
    return { status: 'error', reason: found.error };
  }
  var sheet = found.sheet;
  var width = PIT_FIELDS.length + PIT_EXTRA_HEADINGS.length;
  var lastRow = sheet.getLastRow();
  var data = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, width).getValues() : [];
  var toReplace = [];
  for (var i = 0; i < data.length; i++) {
    var d = data[i];
    if (String(d[PCOL.recordId]) === row[PCOL.recordId]) {
      return { status: 'ok', note: 'already saved', recordId: row[PCOL.recordId] };
    }
    if (
      Number(d[PCOL.teamNumber]) === row[PCOL.teamNumber] &&
      String(d[PCOL.event]) === row[PCOL.event] &&
      d[PCOL.status] !== 'Replaced'
    ) {
      toReplace.push(i + 2);
    }
  }
  toReplace.forEach(function (rowNumber) {
    sheet.getRange(rowNumber, PCOL.status + 1).setValue('Replaced');
  });
  row.push('');
  row.push(Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm:ss'));
  row.push('Current');
  row.push('pit app');
  row.push('');
  row.push('');
  sheet.getRange(lastRow + 1, 1, 1, row.length).setValues([row]);
  return { status: 'ok', recordId: row[PCOL.recordId] };
}

// Run this ONCE from the editor (pick authoriseDrive in the function list, press Run,
// and allow the permission screen). It lets the script save pit photos in Drive. It
// makes the private "Pit photos" folder and shares nothing.
function authoriseDrive() {
  var folder = pitFolder_();
  Logger.log('Drive is ready. Folder: ' + folder.getName());
}

function pitFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('PIT_FOLDER_ID');
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (err) {
      // The folder was deleted. Make a new one below.
    }
  }
  var folder = DriveApp.createFolder(PIT_FOLDER_NAME);
  props.setProperty('PIT_FOLDER_ID', folder.getId());
  return folder;
}

// photo: {recordId, index (1 to 3), teamNumber, data (base64 of a JPEG)}
// With isPath true it is a drawing of the robot's auto instead: the same fields plus a label
// (up to 60 characters), index 1 to 5. It is saved like a photo and linked in Auto Paths.
function savePitPhoto_(photo, isPath) {
  var maxIndex = isPath ? PIT_MAX_PATHS : PIT_MAX_PHOTOS;
  if (!photo || typeof photo !== 'object') {
    return { status: 'error', reason: 'no photo' };
  }
  var index = photo.index;
  var team = photo.teamNumber;
  if (typeof photo.recordId !== 'string' || !/^[A-Za-z0-9_-]{8,60}$/.test(photo.recordId)) {
    return { status: 'error', reason: 'recordId is not valid' };
  }
  if (!Number.isInteger(index) || index < 1 || index > maxIndex) {
    return { status: 'error', reason: 'index must be 1 to ' + maxIndex };
  }
  if (!Number.isInteger(team) || team < 1 || team > 99999) {
    return { status: 'error', reason: 'teamNumber is not valid' };
  }
  if (typeof photo.data !== 'string' || photo.data.length < 100 || photo.data.length > PIT_MAX_PHOTO_CHARS) {
    return { status: 'error', reason: 'photo is missing or too large' };
  }
  if (!/^[A-Za-z0-9+\/=]+$/.test(photo.data)) {
    return { status: 'error', reason: 'photo is not base64' };
  }
  var label = '';
  if (isPath) {
    var rawLabel = photo.label === undefined || photo.label === null ? '' : photo.label;
    if (typeof rawLabel !== 'string' || rawLabel.length > 60) {
      return { status: 'error', reason: 'label must be text of up to 60 characters' };
    }
    label = rawLabel.replace(/[\r\n\t]+/g, ' ').trim();
  }
  var bytes = Utilities.base64Decode(photo.data);
  // A JPEG starts with FF D8 (signed bytes -1 and -40). Anything else is refused.
  if (bytes.length < 100 || bytes[0] !== -1 || bytes[1] !== -40) {
    return { status: 'error', reason: 'photo is not a JPEG' };
  }
  var found = pitSheet_();
  if (found.error) {
    return { status: 'error', reason: found.error };
  }
  var sheet = found.sheet;
  var lastRow = sheet.getLastRow();
  var ids = lastRow > 1 ? sheet.getRange(2, PCOL.recordId + 1, lastRow - 1, 1).getValues() : [];
  var rowNumber = 0;
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === photo.recordId) {
      rowNumber = i + 2;
    }
  }
  if (!rowNumber) {
    return { status: 'retry', reason: 'the record is not in the sheet yet' };
  }
  var name = 'team' + team + '_' + photo.recordId.slice(0, 8) + '_' + (isPath ? 'path' : '') + index + '.jpg';
  var folder = pitFolder_();
  var existing = folder.getFilesByName(name);
  var file = existing.hasNext()
    ? existing.next()
    : folder.createFile(Utilities.newBlob(bytes, 'image/jpeg', name));
  var url = file.getUrl();
  var cell = sheet.getRange(rowNumber, (isPath ? PCOL.paths : PCOL.photos) + 1);
  var current = String(cell.getValue() || '');
  var entry = isPath ? 'Path ' + index + (label ? ': ' + label : '') + ' ' + url : url;
  if (current.indexOf(url) === -1) {
    cell.setValue(current ? current + '\n' + entry : entry);
  }
  return { status: 'ok', recordId: photo.recordId, index: index };
}


// The shooting tiles picture from the pit app: the field with the chosen tiles in yellow.
// One per record. The tile names (for example "B3,C3") are checked and written next to the link.
function savePitTiles_(t) {
  if (!t || typeof t !== 'object') {
    return { status: 'error', reason: 'no tiles' };
  }
  if (typeof t.recordId !== 'string' || !/^[A-Za-z0-9_-]{8,60}$/.test(t.recordId)) {
    return { status: 'error', reason: 'recordId is not valid' };
  }
  var team = t.teamNumber;
  if (!Number.isInteger(team) || team < 1 || team > 99999) {
    return { status: 'error', reason: 'teamNumber is not valid' };
  }
  if (typeof t.tiles !== 'string' || !/^[A-F][1-6](,[A-F][1-6]){0,35}$/.test(t.tiles)) {
    return { status: 'error', reason: 'tiles must be tile names like B3,C4' };
  }
  // The preferred tile is optional (older pit apps send none). When given it must be one of the tiles.
  var preferred = t.preferred === undefined || t.preferred === null ? '' : t.preferred;
  if (typeof preferred !== 'string' || (preferred !== '' && t.tiles.split(',').indexOf(preferred) === -1)) {
    return { status: 'error', reason: 'preferred must be one of the tiles' };
  }
  if (typeof t.data !== 'string' || t.data.length < 100 || t.data.length > PIT_MAX_PHOTO_CHARS) {
    return { status: 'error', reason: 'picture is missing or too large' };
  }
  if (!/^[A-Za-z0-9+\/=]+$/.test(t.data)) {
    return { status: 'error', reason: 'picture is not base64' };
  }
  var bytes = Utilities.base64Decode(t.data);
  if (bytes.length < 100 || bytes[0] !== -1 || bytes[1] !== -40) {
    return { status: 'error', reason: 'picture is not a JPEG' };
  }
  var found = pitSheet_();
  if (found.error) {
    return { status: 'error', reason: found.error };
  }
  var sheet = found.sheet;
  var lastRow = sheet.getLastRow();
  var ids = lastRow > 1 ? sheet.getRange(2, PCOL.recordId + 1, lastRow - 1, 1).getValues() : [];
  var rowNumber = 0;
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === t.recordId) {
      rowNumber = i + 2;
    }
  }
  if (!rowNumber) {
    return { status: 'retry', reason: 'the record is not in the sheet yet' };
  }
  var name = 'team' + team + '_' + t.recordId.slice(0, 8) + '_tiles.jpg';
  var folder = pitFolder_();
  var existing = folder.getFilesByName(name);
  var file = existing.hasNext()
    ? existing.next()
    : folder.createFile(Utilities.newBlob(bytes, 'image/jpeg', name));
  sheet.getRange(rowNumber, PCOL.tiles + 1).setValue('Tiles ' + t.tiles + (preferred ? ' preferred ' + preferred : '') + ': ' + file.getUrl());
  return { status: 'ok', recordId: t.recordId };
}
